-- RLS + behavior test suite for supabase/schema.sql.
-- Run on a STAGING or local database only. Everything is inside BEGIN/ROLLBACK, so nothing persists.
-- Needs the Supabase roles anon/authenticated and auth.users/auth.uid(), which Supabase provides.
begin;
\set ON_ERROR_STOP on
create schema if not exists testkit;
create or replace function testkit.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not ok then raise exception 'FAILED: %', msg; end if;
  raise notice 'PASS: %', msg;
end $$;
-- Submit with a fresh client IP each call so the rate limit does not interfere.
create or replace function testkit.submit(ip text, n text, a int, e text, em text, ph text, w text default '')
returns json language plpgsql as $$
begin
  perform set_config('request.headers', format('{"x-forwarded-for":"%s"}', ip), true);
  return public.submit_registration(n, a, e, em, ph, w);
end $$;
grant usage on schema testkit to anon, authenticated;
grant execute on function testkit.assert(boolean, text) to anon, authenticated;
grant execute on function testkit.submit(text, text, int, text, text, text, text) to anon, authenticated;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@x.com'),
  ('00000000-0000-0000-0000-00000000000b', 'user@x.com');
insert into public.admin_users (user_id) values ('00000000-0000-0000-0000-00000000000a');

do $t$
declare
  A uuid := '00000000-0000-0000-0000-00000000000a';
  U uuid := '00000000-0000-0000-0000-00000000000b';
  n int; r json; denied boolean; st text; rid uuid;
begin
  -- ===== ANONYMOUS VISITOR =====
  set role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', false);

  denied := false;
  begin insert into public.registrations (full_name,age,education,email,phone) values ('Direct Insert',20,'CS','d@x.com','0791111111');
  exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'anon cannot INSERT into registrations directly');

  denied := false;
  begin perform 1 from public.registrations; exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'anon cannot SELECT registrations');

  denied := false;
  begin update public.registrations set status = 'confirmed'; exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'anon cannot UPDATE registrations');

  denied := false;
  begin delete from public.registrations; exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'anon cannot DELETE registrations');

  denied := false;
  begin perform 1 from public.admin_users; exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'anon cannot read admin_users');

  denied := false;
  begin perform 1 from public.registration_attempts; exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'anon cannot read registration_attempts');

  r := testkit.submit('10.0.0.1', 'أحمد محمد', 22, 'طالب هندسة', 'Ahmad@Example.com', '+962 78 233 3118');
  perform testkit.assert(r->>'ok' = 'true', 'anon can submit a valid registration (Arabic name, +962 phone, mixed-case email)');

  r := testkit.submit('10.0.0.2', 'Sara Ali', 21, 'Design', 'sara@example.com', '00962782333118');
  perform testkit.assert(r->>'error' = 'duplicate', 'duplicate PHONE in another format (00962) is rejected');

  r := testkit.submit('10.0.0.3', 'Sara Ali', 21, 'Design', 'AHMAD@example.com', '0799999999');
  perform testkit.assert(r->>'error' = 'duplicate', 'duplicate EMAIL with different case is rejected');

  r := testkit.submit('10.0.0.4', 'Ali', 5, '', 'bad-email', '12345');
  perform testkit.assert(r->>'error' = 'validation'
      and r->'fields'->>'full_name' = 'invalid' and r->'fields'->>'age' = 'invalid'
      and r->'fields'->>'education' = 'required' and r->'fields'->>'email' = 'invalid'
      and r->'fields'->>'phone' = 'invalid',
      'invalid input returns per-field validation errors');

  r := testkit.submit('10.0.0.5', 'Bot Person', 22, 'x', 'bot@example.com', '0791234500', 'http://spam');
  perform testkit.assert(r->>'error' = 'spam', 'honeypot filled -> rejected');

  r := testkit.submit('10.0.0.6', 'Lina Omar', 22, 'Design', 'lina@example.com', '0791234567');
  perform testkit.assert(r->>'ok' = 'true' and r->>'status' = 'pending', 'new registration starts as pending');

  -- rate limit: 5 attempts allowed per 10 minutes, the 6th is blocked
  for i in 1..5 loop
    r := testkit.submit('2.2.2.2', '', 0, '', '', '');
  end loop;
  r := testkit.submit('2.2.2.2', '', 0, '', '', '');
  perform testkit.assert(r->>'error' = 'rate_limited', 'rate limit blocks the 6th attempt from the same client');

  perform testkit.assert(public.is_admin() = false, 'is_admin() is false for anon');
  reset role;

  -- ===== NORMAL AUTHENTICATED USER (not an admin) =====
  set role authenticated;
  perform set_config('request.jwt.claims', format('{"sub":"%s","role":"authenticated"}', U), false);
  perform testkit.assert(public.is_admin() = false, 'is_admin() is false for a logged-in non-admin');

  select count(*) into n from public.registrations;
  perform testkit.assert(n = 0, 'non-admin SELECT returns zero registrations (RLS hides rows)');

  update public.registrations set status = 'confirmed';
  get diagnostics n = row_count;
  perform testkit.assert(n = 0, 'non-admin UPDATE affects zero rows');

  delete from public.registrations;
  get diagnostics n = row_count;
  perform testkit.assert(n = 0, 'non-admin DELETE affects zero rows');

  denied := false;
  begin update public.registrations set full_name = 'Hacked Name'; exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'non-admin cannot change non-status columns');

  denied := false;
  begin insert into public.registrations (full_name,age,education,email,phone) values ('Direct Insert',20,'CS','e@x.com','0791111112');
  exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'authenticated non-admin cannot INSERT directly');

  denied := false;
  begin perform 1 from public.admin_users; exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'authenticated non-admin cannot read admin_users');
  reset role;

  -- ===== ADMIN =====
  set role authenticated;
  perform set_config('request.jwt.claims', format('{"sub":"%s","role":"authenticated"}', A), false);
  perform testkit.assert(public.is_admin() = true, 'is_admin() is true for a user in admin_users');

  select count(*) into n from public.registrations;
  perform testkit.assert(n = 2, 'admin can read all registrations (expected 2)');

  select id into rid from public.registrations where email = 'lina@example.com';
  update public.registrations set status = 'confirmed' where id = rid;
  get diagnostics n = row_count;
  perform testkit.assert(n = 1, 'admin can change status');

  denied := false;
  begin update public.registrations set status = 'paid' where id = rid; exception when check_violation then denied := true; end;
  perform testkit.assert(denied, 'status outside pending/confirmed/rejected is rejected');

  denied := false;
  begin update public.registrations set phone = '0700000000' where id = rid; exception when insufficient_privilege then denied := true; end;
  perform testkit.assert(denied, 'admin cannot edit non-status columns through the API');

  delete from public.registrations where id = rid;
  get diagnostics n = row_count;
  perform testkit.assert(n = 1, 'admin can delete a registration');
  reset role;

  -- ===== DATABASE CONSTRAINTS (superuser, bypasses RLS but not CHECK) =====
  denied := false;
  begin insert into public.registrations (full_name,age,education,email,phone) values ('Bad Phone',20,'CS','z@x.com','0612345678');
  exception when check_violation then denied := true; end;
  perform testkit.assert(denied, 'CHECK constraint rejects a non-Jordanian mobile phone');

  denied := false;
  begin insert into public.registrations (full_name,age,education,email,phone) values ('Mixed Case',20,'CS','Mixed@x.com','0791234599');
  exception when check_violation then denied := true; end;
  perform testkit.assert(denied, 'CHECK constraint requires lowercase email');

  denied := false;
  begin insert into public.registrations (full_name,age,education,email,phone) values ('Single',20,'CS','s@x.com','0791234598');
  exception when check_violation then denied := true; end;
  perform testkit.assert(denied, 'CHECK constraint requires a first and last name');

  select phone into st from public.registrations where email = 'ahmad@example.com';
  perform testkit.assert(st = '0782333118', 'stored phone is normalized to 07XXXXXXXX');
end $t$;
rollback;
