-- =====================================================================
-- Paid course registrations: tables, security (RLS) and public submission
--
-- Run once: Supabase Dashboard → SQL Editor → New query → paste → Run.
-- Re-running is safe (IF NOT EXISTS / CREATE OR REPLACE / DROP POLICY IF EXISTS).
--
-- Security model
--   * registrations: NO direct access for anon. Rows are created ONLY through
--     public.submit_registration(). Reads, status changes and deletes are
--     limited to admins by RLS (public.is_admin()).
--   * admin_users: lists who is an admin. Nobody can read it from the client.
--   * registration_attempts: rate-limit bookkeeping, not readable by clients.
-- =====================================================================

-- ---------- Tables ----------

create table if not exists public.registrations (
  id          uuid        primary key default gen_random_uuid(),
  full_name   text        not null,
  age         smallint    not null,
  education   text        not null,
  email       text        not null,
  phone       text        not null,
  status      text        not null default 'pending',
  created_at  timestamptz not null default now(),

  constraint registrations_full_name_check check (
    char_length(full_name) between 3 and 80
    and full_name = btrim(full_name)
    and full_name ~ '^[[:alpha:][:space:].''-]+$'
    and full_name ~ '[^[:space:]]+[[:space:]]+[^[:space:]]+'
  ),
  constraint registrations_age_check check (age between 12 and 100),
  constraint registrations_education_check check (char_length(education) between 2 and 100),
  constraint registrations_email_check check (
    char_length(email) <= 120
    and email = lower(email)
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
  ),
  constraint registrations_phone_check check (phone ~ '^07[789][0-9]{7}$'),
  constraint registrations_status_check check (status in ('pending', 'confirmed', 'rejected'))
);

-- One registration per email and per phone number.
create unique index if not exists registrations_email_uniq on public.registrations (email);
create unique index if not exists registrations_phone_uniq on public.registrations (phone);
create index if not exists registrations_created_at_idx on public.registrations (created_at desc);
create index if not exists registrations_status_idx on public.registrations (status);

create table if not exists public.admin_users (
  user_id     uuid        primary key references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now()
);

create table if not exists public.registration_attempts (
  id           bigserial   primary key,
  client_hash  text        not null,
  created_at   timestamptz not null default now()
);
create index if not exists registration_attempts_client_idx
  on public.registration_attempts (client_hash, created_at desc);
create index if not exists registration_attempts_created_idx
  on public.registration_attempts (created_at);

-- ---------- Authorization helper ----------

-- True when the current logged-in user is listed in admin_users.
-- SECURITY DEFINER lets the policies check the list even though clients cannot read it.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users au where au.user_id = auth.uid()
  );
$$;

-- ---------- Public submission ----------

-- Validates, normalizes, rate-limits and stores one registration.
-- Returns JSON; the client shows success only when "ok" is true.
create or replace function public.submit_registration(
  p_full_name text,
  p_age       integer,
  p_education text,
  p_email     text,
  p_phone     text,
  p_website   text default ''   -- honeypot field: real users never fill it
)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name     text    := regexp_replace(btrim(coalesce(p_full_name, '')), '[[:space:]]+', ' ', 'g');
  v_edu      text    := regexp_replace(btrim(coalesce(p_education, '')), '[[:space:]]+', ' ', 'g');
  v_email    text    := lower(btrim(coalesce(p_email, '')));
  v_phone    text    := regexp_replace(coalesce(p_phone, ''), '[[:space:]()-]', '', 'g');
  v_ip       text;
  v_hash     text;
  v_recent   integer;
  v_errors   jsonb   := '{}'::jsonb;
  v_id       uuid;
begin
  -- 1) Rate limit: at most 5 attempts per client per 10 minutes.
  --    The client IP comes from the proxy header that Supabase/PostgREST exposes.
  v_ip := split_part(coalesce(
            nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for',
            'unknown'), ',', 1);
  v_hash := md5(btrim(v_ip));

  delete from public.registration_attempts where created_at < now() - interval '1 day';
  insert into public.registration_attempts (client_hash) values (v_hash);
  select count(*) into v_recent
    from public.registration_attempts
   where client_hash = v_hash and created_at > now() - interval '10 minutes';
  if v_recent > 5 then
    return json_build_object(
      'ok', false,
      'error', 'rate_limited',
      'message', 'Too many attempts. Please wait a few minutes and try again.'
    );
  end if;

  -- 2) Honeypot.
  if btrim(coalesce(p_website, '')) <> '' then
    return json_build_object('ok', false, 'error', 'spam', 'message', 'Request rejected.');
  end if;

  -- 3) Jordanian phone normalization: +962 / 00962 / 962 prefixes → 07XXXXXXXX.
  v_phone := regexp_replace(v_phone, '^(\+|00)?962', '');
  if v_phone ~ '^0?7[789][0-9]{7}$' then
    v_phone := '0' || regexp_replace(v_phone, '^0', '');
  end if;

  -- 4) Field validation (mirrors the CHECK constraints for friendly messages).
  if v_name = '' then
    v_errors := v_errors || jsonb_build_object('full_name', 'required');
  elsif not (char_length(v_name) between 3 and 80
             and v_name ~ '^[[:alpha:][:space:].''-]+$'
             and v_name ~ '[^[:space:]]+[[:space:]]+[^[:space:]]+') then
    v_errors := v_errors || jsonb_build_object('full_name', 'invalid');
  end if;

  if p_age is null then
    v_errors := v_errors || jsonb_build_object('age', 'required');
  elsif p_age not between 12 and 100 then
    v_errors := v_errors || jsonb_build_object('age', 'invalid');
  end if;

  if v_edu = '' then
    v_errors := v_errors || jsonb_build_object('education', 'required');
  elsif char_length(v_edu) not between 2 and 100 then
    v_errors := v_errors || jsonb_build_object('education', 'invalid');
  end if;

  if v_email = '' then
    v_errors := v_errors || jsonb_build_object('email', 'required');
  elsif not (char_length(v_email) <= 120
             and v_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$') then
    v_errors := v_errors || jsonb_build_object('email', 'invalid');
  end if;

  if v_phone = '' then
    v_errors := v_errors || jsonb_build_object('phone', 'required');
  elsif v_phone !~ '^07[789][0-9]{7}$' then
    v_errors := v_errors || jsonb_build_object('phone', 'invalid');
  end if;

  if v_errors <> '{}'::jsonb then
    return json_build_object('ok', false, 'error', 'validation', 'fields', v_errors);
  end if;

  -- 5) Store. Unique indexes on email and phone block duplicates, even under concurrency.
  begin
    insert into public.registrations (full_name, age, education, email, phone)
    values (v_name, p_age, v_edu, v_email, v_phone)
    returning id into v_id;
  exception when unique_violation then
    return json_build_object(
      'ok', false,
      'error', 'duplicate',
      'message', 'This email or phone number is already registered.'
    );
  end;

  return json_build_object('ok', true, 'id', v_id, 'status', 'pending');
end;
$$;

-- ---------- Privileges ----------

-- Start from zero: Supabase grants broad table access to anon/authenticated by default.
revoke all on public.registrations        from anon, authenticated;
revoke all on public.admin_users          from anon, authenticated;
revoke all on public.registration_attempts from anon, authenticated;

-- Only admins (through RLS below) may read, delete, or change the status column.
grant select, delete on public.registrations to authenticated;
grant update (status) on public.registrations to authenticated;

revoke all on function public.submit_registration(text, integer, text, text, text, text) from public;
grant execute on function public.submit_registration(text, integer, text, text, text, text) to anon, authenticated;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Row Level Security ----------

alter table public.registrations         enable row level security;
alter table public.admin_users           enable row level security;
alter table public.registration_attempts enable row level security;
-- admin_users and registration_attempts intentionally have NO policies:
-- clients can never read or write them directly.

drop policy if exists "admins can read registrations"   on public.registrations;
drop policy if exists "admins can update registrations" on public.registrations;
drop policy if exists "admins can delete registrations" on public.registrations;

create policy "admins can read registrations"
  on public.registrations for select to authenticated
  using (public.is_admin());

create policy "admins can update registrations"
  on public.registrations for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admins can delete registrations"
  on public.registrations for delete to authenticated
  using (public.is_admin());

-- No insert policy on purpose: anonymous writes go through submit_registration() only.

-- =====================================================================
-- Making someone an admin (run manually, AFTER creating the user):
--   1. Supabase Dashboard → Authentication → Users → "Add user" (email + password).
--      Turn OFF public sign-ups under Authentication → Providers → Email, so only
--      users you create can log in.
--   2. Run in SQL Editor (replace the email):
--
--      insert into public.admin_users (user_id)
--      select id from auth.users where email = 'admin@example.com'
--      on conflict (user_id) do nothing;
--
-- Remove an admin:  delete from public.admin_users where user_id = '<uuid>';
-- =====================================================================
