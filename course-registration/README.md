# AI Coding Course: Paid Registration Website

Arabic-first (RTL) landing page and registration for a **paid** programming course.
Stack: React + Vite + JavaScript + Tailwind CSS v4 + Framer Motion + Lucide, with **Supabase**
(PostgreSQL, Auth, Row Level Security). Hosting: Vercel.

The site collects registration requests only. It does not take payments or card details.
Students are told that they will be contacted about payment and confirmation.

---

## How it works

**Student registration**
1. The form validates input in the browser for instant feedback.
2. The browser calls the database function `public.submit_registration()` through the Supabase client.
3. The function re-validates, normalizes the phone number, rate-limits by client, rejects duplicates by
   email or phone, and inserts one row with status `pending`.
4. The site shows the success screen **only** when the database returns `ok: true` with the saved ID.

**Admin dashboard (`/admin`)**
- Log in with Supabase Auth (email and password).
- A logged-in user is not automatically an admin. Admins are the rows in `public.admin_users`.
- Every read, status change and delete runs as the logged-in user, and RLS decides what is allowed.

---

## Security model (enforced in the database)

| Role | Insert | Read | Change status | Delete |
|---|---|---|---|---|
| Anonymous visitor | Only via `submit_registration()` | No | No | No |
| Logged-in non-admin | No | No (RLS returns no rows) | No | No |
| Admin (in `admin_users`) | No (only via the function) | Yes | Yes (`status` column only) | Yes |

- Table privileges are revoked from `anon` and `authenticated`, then granted back narrowly. RLS is enabled
  on every table.
- `admin_users` and `registration_attempts` have no client-facing policies at all.
- The frontend only uses the **anon / publishable** key. No service-role key or secret is in the code.
- Hiding the admin page is not security. The database policies are what protect the data.

---

## Setup (step by step)

### 1. Create the Supabase project
1. Go to supabase.com → **New project**. Save the database password somewhere safe.
2. Wait for it to provision.

### 2. Create the database tables and security rules
1. Open **SQL Editor → New query**.
2. Paste the full contents of `supabase/schema.sql` and click **Run**.
   It is safe to run again.

### 3. Turn off public sign-ups
Admins are created by you, not by visitors.
1. **Authentication → Providers → Email**: turn **off** "Allow new users to sign up".
   (If it stays on, anyone could create an account, but still could not read data, because admin status is
   required. Turning it off keeps the admin list clean.)

### 4. Create your admin account
1. **Authentication → Users → Add user → Create new user**. Enter the admin email and a strong password.
2. In **SQL Editor**, run (replace the email):
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'admin@example.com'
   on conflict (user_id) do nothing;
   ```

### 5. Get the API keys
**Project Settings → API**: copy the **Project URL** and the **anon / publishable** key.
Never copy the `service_role` key into this project.

### 6. Configure the environment
Locally, copy the template and fill in the values:
```bash
cp .env.example .env.local
```
```
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
VITE_COURSE_PRICE=            # e.g. "120 د.أ"; empty shows "السعر يُعلن قريباً"
```

### 7. Run locally
```bash
npm install
npm run dev        # http://localhost:5173  ·  admin: http://localhost:5173/admin
npm test           # unit tests for validation and CSV
npm run build      # production build into dist/
npm run preview    # serve the production build locally
```

### 8. Deploy to Vercel
1. Push the repository to GitHub, then **Add New → Project** in Vercel and import it.
2. Framework: **Vite**. Build command `npm run build`. Output `dist`. (`vercel.json` sets these.)
3. Add the environment variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and optionally `VITE_COURSE_PRICE`.
4. Deploy. Vite bakes `VITE_*` values into the build, so redeploy after changing them.

### 9. Add the production domain to Supabase
**Authentication → URL Configuration**: set the Site URL to your Vercel domain. This matters if you later
enable password reset emails.

---

## Testing

| What | How | Status |
|---|---|---|
| Database rules (anon, normal user, admin, constraints, duplicates, rate limit) | `supabase/tests/rls_test.sql` | 31/31 pass on a local PostgreSQL 16 |
| Validation and CSV logic | `npm test` | 7/7 pass |
| Production build | `npm run build` | passes |
| Browser smoke test (desktop + mobile, RTL, validation, no-backend state) | headless Chrome | passes |

To run the database suite on a **staging** Supabase project, paste `supabase/tests/rls_test.sql` into the SQL
Editor. It runs in a transaction and rolls back, so no data is kept. Do not run it on production.

Still to verify on your live project: a real registration from the deployed site, the admin login with your
account, and status changes and deletes from the dashboard. These need your Supabase credentials.

---

## Changing the price

The price is not set in the code. Set `VITE_COURSE_PRICE` (see step 6). The text is built in
`src/config/course.js`. Empty means the site shows "السعر يُعلن قريباً" ("the price will be announced soon").

---

## Project structure

```
supabase/
  schema.sql            Tables, constraints, RLS, submit_registration(), is_admin()
  tests/rls_test.sql    Security and behavior tests (run on staging only)
src/
  services/
    supabase.js         Client setup (anon key only)
    registrationApi.js  Public submission via submit_registration()
    adminApi.js         Admin login, list, counts, status change, delete, export
    errors.js           Shared error type
  pages/                HomePage, AdminPage (lazy-loaded)
  components/           Landing sections, RegistrationForm, SuccessScreen, Footer, …
  components/admin/     AdminLogin, StatsCards, RegistrationsTable, RegistrationDetails,
                        ConfirmDialog, Pagination
  config/               course.js (price), statuses.js, site.js (brand and contact)
  utils/                validation.js, csv.js
tests/validation.test.js
```

---

## Known limits

- **Rate limiting is best-effort.** It keys on the first `x-forwarded-for` address that Supabase passes
  through. It stops casual abuse and scripted floods, but a determined attacker can rotate addresses.
  For stronger protection, add Cloudflare or Vercel firewall rules in front of the site.
- **Duplicate rule.** One registration per email and one per phone. Two students sharing a phone number
  would be blocked. Change the unique index in `schema.sql` if you need that.
- **Search** uses `ilike` on name, email and phone. That is fine for thousands of rows. For much larger
  data, add the `pg_trgm` extension and a trigram index.
- **Admin session** is stored by the Supabase client in the browser, so sign out on shared computers.
- **Instructor avatar** is a monogram. Replace it in `src/components/Instructor.jsx`.
