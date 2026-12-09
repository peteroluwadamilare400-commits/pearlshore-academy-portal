# PEARLSHORE ACADEMY — DEPLOYMENT NOTE

**Project:** Pearlshore Academy Intermediate Science Portal  
**Application type:** Static educational web application with Supabase and Netlify Functions  
**Frontend hosting:** Netlify  
**Source repository:** `peteroluwadamilare400-commits/pearlshore-academy-portal`  
**Deployment branch:** `main`  
**Updated:** 2026-12-09

## 1. Project overview

Pearlshore Academy provides student and administrator access, password recovery, science practical resources, a live classroom page, and AI-assisted science search.

The application uses:

- HTML5, CSS, and browser JavaScript
- Supabase Authentication and PostgreSQL with Row-Level Security
- Netlify static hosting and serverless Functions
- The OpenAI Responses API for Science Search

## 2. Repository structure

The repository should include:

- `index.html` — public landing page
- `login.html` — student and administrator sign-in
- `biology-practicals.html` — protected science-practicals entry page
- `practicals/` — dashboard, administrator, password, live-classroom, and science-search pages
- `js/` — Supabase and page-specific JavaScript
- `assets/` — reusable styling assets
- `netlify/functions/science-search.mjs` — Science Search serverless function
- `supabase/schema.sql` — database, roles, triggers, and RLS policies
- `netlify.toml` — Netlify publish and redirect settings
- `README.md` and setup documentation

Do not deploy a repository containing secrets or private keys.

## 3. Netlify configuration

Configure the Netlify site as follows:

- **Repository:** `peteroluwadamilare400-commits/pearlshore-academy-portal`
- **Branch:** `main`
- **Base directory:** leave empty unless the project is moved into a subdirectory
- **Build command:** leave empty
- **Publish directory:** `.`
- **Functions directory:** `netlify/functions`

`netlify.toml` should publish the repository root and expose the Science Search function.

## 4. Supabase setup

Before deployment:

1. Apply `supabase/schema.sql` in the Supabase SQL Editor.
2. Verify required tables and RLS policies exist.
3. Confirm administrator role assignments.
4. Configure the authentication redirect URLs.
5. Add the deployed Netlify URL and `/practicals/reset-password.html` to Supabase URL settings.

The browser may use only the publishable/anonymous Supabase key. Never place a Supabase `service_role` or secret key in repository or browser code.

## 5. Netlify environment variables

Science Search requires only one Netlify environment variable:

- `OPENAI_API_KEY` — secret OpenAI API key, available only to the server-side function.

The function defaults to model `gpt-4.1-mini` and to the public Supabase project URL/publishable key already used by `js/supabase.js`. Optional overrides are `OPENAI_MODEL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, or `SUPABASE_ANON_KEY`. Never use a Supabase service-role/secret key for this function.

Netlify provides `URL` and `DEPLOY_PRIME_URL` for allowed-origin checks. Set `APP_ORIGIN` only when Science Search must accept an additional custom domain or origin.

Do not add the OpenAI key or Supabase secret key to HTML or JavaScript served to the browser.

## 6. Pre-deployment verification

- All approved changes are committed to `main`.
- Required HTML, JavaScript, CSS, Supabase, and Netlify files exist.
- There are no missing login or protected-page links.
- `netlify.toml` has the correct publish and functions directories.
- No secrets or credentials are committed.
- Supabase database policies are active and administrator access is restricted.
- Authentication, password recovery, and the live-classroom links are configured.

## 7. Deployment procedure

1. Push the approved changes to `main`.
2. Open the connected Netlify site.
3. Confirm that GitHub, `main`, and the publish settings are correct.
4. Deploy or trigger a deploy.
5. Review the deployment log for missing files or function errors.
6. Open the published site and test the complete student and administrator flows.

## 8. Post-deployment verification

Test:

- `/` and `/login.html`
- `/biology-practicals.html`
- `/practicals/index.html`
- `/practicals/admin.html`
- Forgot-password and reset-password flows
- `/practicals/live.html`
- `/practicals/science.html` and Science Search
- Sign-out behavior and protected-page access
- Browser console and network requests

Deployment is complete only after the principal pages load and authentication restrictions work correctly.

## 9. Security policy

- Use RLS and server-side verification for protected data.
- Do not rely on hidden pages or browser JavaScript to enforce authorization.
- Never expose a Supabase service-role key.
- Review changed RLS policies before production deployment.
- Keep the Netlify Function environment variables private.

## 10. Deployment status

**Status:** Pending verification  
**Deploy branch:** `main`  
**Verified by:** __________________  
**Date:** __________________  
**Remarks:** __________________
