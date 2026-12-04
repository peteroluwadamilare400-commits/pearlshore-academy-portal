# Supabase Setup for Pearlshore Academy

The website is currently pointing to the Supabase project:

- Project URL: `https://jilojjpubowilzhpvcsu.supabase.co`
- Browser key: publishable key only

## 1. Apply the database schema

1. Open the Supabase project dashboard.
2. Open **SQL Editor**.
3. Create a new query.
4. Paste and run the complete contents of `supabase/schema.sql`.

This creates:

- `user_roles`
- `academy_student_profiles`
- `academy_assignments`
- `academy_exam_results`
- `academy_assignment_submissions`
- the `is_academy_admin()` RPC
- row-level security policies
- a trigger that creates a student role/profile for each new auth user

## 2. Assign the administrator

After the script runs, assign the first administrator with SQL in the Supabase SQL editor:

```sql
update public.user_roles
set role = 'admin', updated_at = timezone('utc', now())
where user_id = (
  select id
  from auth.users
  where email = 'peteroluwadamilare400@gmail.com'
  limit 1
);
```

If no row is updated, first confirm that the account has signed up and exists in **Authentication → Users**.

## 3. Configure authentication redirect URLs

In **Authentication → URL Configuration**, add:

- The deployed Netlify site URL
- `https://YOUR-SITE.netlify.app/practicals/reset-password.html`
- Any custom domain plus `/practicals/reset-password.html`, if used

For local testing, a localhost URL may also be allowed for development only.

## 4. Verify

1. Sign in as an administrator.
2. Open `/practicals/admin.html`.
3. Confirm `is_academy_admin()` returns `true`.
4. Insert or publish a test assignment.
5. Sign in as a student and confirm the dashboard loads the profile and assignments.
6. Submit a test assignment and confirm the administrator can review it.
7. Submit a test quiz and confirm its result appears in the results table.

## Security

- Never place a Supabase `service_role` or secret key in this repository or browser code.
- Keep all write restrictions in Supabase RLS policies or server-side functions.
- Review new or modified RLS policies before production use.
