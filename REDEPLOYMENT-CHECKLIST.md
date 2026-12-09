# PEARLSHORE ACADEMY — REDEPLOYMENT CHECKLIST

Use this checklist for every deployment or redeployment.

## A. GitHub verification

- [ ] All approved changes are committed to `main`.
- [ ] The latest commit is correct.
- [ ] `README.md` exists and is accurate.
- [ ] `login.html` exists.
- [ ] `biology-practicals.html` exists.
- [ ] `netlify.toml` exists at the repository root.
- [ ] `practicals/` contains the required portal pages.
- [ ] `js/` contains the required scripts.
- [ ] `netlify/functions/science-search.mjs` exists, if Science Search is enabled.
- [ ] `supabase/schema.sql` is present and current.
- [ ] Duplicate, obsolete, and generated files have been reviewed.
- [ ] No broken paths are referenced by the HTML files.

## B. Supabase verification

- [ ] The current Supabase project URL is configured.
- [ ] The browser publishable key is used, not a secret key.
- [ ] Required database tables exist.
- [ ] Row-Level Security policies are enabled.
- [ ] Student profiles are created correctly.
- [ ] Administrator privileges are assigned and restricted.
- [ ] Email sign-in is enabled.
- [ ] The deployed Netlify URL is allowed.
- [ ] `/practicals/reset-password.html` is an allowed redirect URL.
- [ ] Password recovery works.
- [ ] No service-role or secret key is committed.

## C. Netlify verification

- [ ] The GitHub repository is connected to the Netlify site.
- [ ] Branch is set to `main`.
- [ ] Build command is empty for this static site.
- [ ] Publish directory is `.`.
- [ ] Functions directory is `netlify/functions`.
- [ ] `OPENAI_API_KEY` is configured server-side if Science Search is enabled.
- [ ] Optional model, Supabase project, and custom-origin overrides are set only when needed.
- [ ] No secret values are stored in public repository files.
- [ ] Deployment logs contain no missing-file or function errors.
- [ ] Production deployment status is Published.

## D. Page and navigation verification

- [ ] `/` loads correctly.
- [ ] `/login.html` loads and submits sign-in successfully.
- [ ] `/biology-practicals.html` loads and checks authentication.
- [ ] `/practicals/index.html` loads for signed-in students.
- [ ] `/practicals/admin.html` rejects non-administrators.
- [ ] `/practicals/forgot-password.html` sends a recovery request.
- [ ] `/practicals/reset-password.html` updates a password.
- [ ] `/practicals/live.html` loads for signed-in users.
- [ ] `/practicals/science.html` loads and calls the Science Search function.
- [ ] Sign-out links redirect correctly.
- [ ] No navigation links return 404 responses.

## E. Functionality verification

- [ ] Student sign-in works.
- [ ] Student profile loads correctly.
- [ ] Administrator sign-in works.
- [ ] Invalid sign-in attempts are rejected.
- [ ] Signed-out users cannot access protected pages.
- [ ] Live classroom link opens correctly.
- [ ] Science Search validates sign-in and subject input.
- [ ] Science Search saves results only for the authenticated user.
- [ ] CSS and JavaScript load without errors.
- [ ] Browser console shows no unexpected application errors.

## F. Security verification

- [ ] Protected data is enforced by Supabase RLS.
- [ ] Student accounts cannot perform administrator operations.
- [ ] Administrator authorization is verified through the server or RPC.
- [ ] API keys in browser code are publishable keys only.
- [ ] OpenAI credentials exist only in server-side environment variables.
- [ ] Password recovery redirects are restricted to approved URLs.
- [ ] Authentication sessions are handled correctly.
- [ ] The repository contains no `.env` files or exported secrets.

## G. Final approval

- [ ] GitHub verification completed.
- [ ] Supabase verification completed.
- [ ] Netlify configuration verified.
- [ ] Page and navigation tests completed.
- [ ] Security checks completed.
- [ ] Deployment approved.

**Redeployment status:** __________________  
**Date:** __________________  
**Verified by:** __________________  
**Remarks:** __________________

## Deployment rule

Do not overwrite a working deployment without checking the updated files and their dependencies. Only mark redeployment complete after testing the production site.
