# PEARLSHORE ACADEMY — DEPLOYMENT NOTE

**Application:** Pearlshore Academy educational portal  
**Repository:** `peteroluwadamilare400-commits/pearlshore-academy-portal`  
**Production branch:** `main`  
**Hosting:** Netlify  
**Database/authentication:** Supabase  
**Research provider:** OpenAlex

## Netlify build settings

- Base directory: blank
- Build command: blank
- Publish directory: `.`
- Functions directory: `netlify/functions`

The serverless endpoint is `/.netlify/functions/science-search`. The `/api/science-search` rewrite is also configured in `netlify.toml`.

## Environment variables

Set these in Netlify:

| Variable | Required | Purpose |
|---|---|---|
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Yes | Server-side Auth verification and RLS-scoped history insert |
| `OPENALEX_API_KEY` | No | Optional OpenAlex API key; server-side only |
| `APP_ORIGIN` | No | Additional allowed origin(s), comma-separated |

`SUPABASE_ANON_KEY` may be used instead of `SUPABASE_PUBLISHABLE_KEY` if that is the existing variable name. Netlify's `URL` and `DEPLOY_PRIME_URL` are also accepted for origin checks.

Do not configure `OPENAI_API_KEY` or `OPENAI_MODEL` for this OpenAlex-only implementation. Do not expose any API key in browser code or commit it to GitHub.

## Supabase actions

For an existing database, run `supabase/fix-student-profile-permissions.sql` in the Supabase SQL Editor. Confirm that students can read their own profile but cannot insert or update profile records. Confirm an administrator can still update profiles.

For a fresh database, apply `supabase/schema.sql` and then run `supabase/fix-student-profile-permissions.sql`. For an existing database, run the migration directly. This makes the checked-in schema's initial profile policies safe after the migration is applied.

## Release verification

1. Confirm the function exists at `netlify/functions/science-search.mjs`.
2. Confirm Netlify environment variables are saved.
3. Deploy the reviewed commit.
4. Check Netlify deploy logs for function bundling/runtime errors.
5. Sign in as a student and run a search at `/practicals/science.html`.
6. Confirm research source links open and search history is saved.
7. Confirm an invalid/expired token is rejected.
8. Confirm student profile INSERT/UPDATE is denied by RLS.
9. Confirm administrator profile management still works.

**Deployment status:** Pending post-deploy verification.
