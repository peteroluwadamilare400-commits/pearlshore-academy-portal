# Pearlshore Academy — consolidated Netlify package

This archive combines the existing Pearlshore Academy website package with the OpenAlex research-search update and the login-page greeting/student-community feature.

## Repository layout

- `practicals/` — website pages, including the maintained original pages and the added `science.html` (the obsolete `set-new-password.html` flow is excluded; `reset-password.html` remains the supported reset page)
- `practicals/js/` — page scripts plus shared `supabase.js`
- `practicals/assets/` — existing styles and image assets
- `netlify/functions/science-search.mjs` — server-side OpenAlex search function
- `supabase/` — existing provisioning SQL, profile-permission correction, and OpenAlex/chat setup SQL
- `netlify.toml` — static publish directory and Netlify Functions configuration

## Important setup steps

1. Keep the repository root as the Netlify base directory and publish directory `.`.
2. Netlify must deploy `netlify/functions/science-search.mjs` as a function.
3. Configure these Netlify environment variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (or existing `SUPABASE_ANON_KEY`), and optionally `OPENALEX_API_KEY`. Never put an OpenAlex API key or Supabase secret/service-role key in browser code or GitHub.
4. In Supabase SQL Editor, review and run `supabase/openalex-history-and-student-chat.sql`. It assumes `academy_student_profiles.user_id` and the existing `public.is_current_user_admin()` function. Run `supabase/fix-student-profile-permissions.sql` only if you need the included profile-policy correction and have checked the current policies first.
5. The chat is a shared student discussion area, not private messaging. Students should not post passwords, phone numbers, home addresses, or other private information. Administrators can delete community messages through the SQL policy; add a visible moderation/report workflow before opening chat widely.
6. Confirm the existing `science_search_history` table policies are compatible before applying the included SQL migration; the migration recreates the three named own-record policies.

## Login and chat

`practicals/login.html` loads `practicals/js/supabase.js` before `practicals/js/login.js`. The login script uses `academy_student_profiles.user_id` (not `id`), based on the supplied registration-provisioning SQL and dashboard code. After successful authentication it displays a greeting and loads the shared student chat. It does not redirect immediately to `index.html`.

## OpenAlex research search

Open `/practicals/science.html` after signing in. The page calls `/.netlify/functions/science-search`, and the Netlify function validates the user's Supabase access token before querying OpenAlex. Search history is saved with the user's JWT so Supabase RLS enforces ownership.

## Before production

- Verify the live Supabase schema and SQL policies before running migrations.
- Test student login, greeting, sign-out, and chat using two separate student accounts.
- Test that a student cannot read another student's profile or edit their name/class.
- Test OpenAlex search and search-history ownership.
- Test administrator access and message moderation.
- Review the nine existing HTML pages and the added science page on the deployed site. No deployment is performed by creating this ZIP.
