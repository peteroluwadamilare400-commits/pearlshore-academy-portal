# Pearlshore Academy — Netlify + Supabase Web Application

This is the consolidated static frontend for Pearlshore Academy. Netlify serves the HTML/CSS/JavaScript pages; Supabase provides authentication and protected database operations.

## Repository layout

- `netlify.toml`, `_redirects` — Netlify configuration at repository root.
- `practicals/index.html` — latest Academy homepage, student registration/login, learning hub, student workspace, assignment/exam features, and admin tools available from the portal.
- `practicals/biology-practicals.html` — protected Biology practical library.
- `practicals/login.html` — standalone student login.
- `practicals/admin.html` — administrator dashboard.
- `practicals/admin-reset-password.html` — administrator password recovery.
- `practicals/forgot-password.html`, `reset-password.html`, `set-new-password.html` — password recovery flow.
- `practicals/live.html` — live classroom page.
- `practicals/assets/style.css` — shared stylesheet for account pages.
- `practicals/js/` — page-specific JavaScript.
- `supabase/` — reviewed database setup scripts and notes.

## Netlify settings

- Build command: leave blank.
- Publish directory: `.` (repository root).
- Root URL redirects to `/practicals/`.

## Security

The browser uses the Supabase publishable key only. Never put a `service_role` or secret key in public files. Enforce access with Supabase RLS policies and trusted database functions; hiding a button is not authorization.

## Before production

1. Confirm the Netlify production branch is `main` and publish directory is `.`.
2. Add the final Netlify domain and exact password callback URLs to Supabase Authentication URL configuration.
3. Confirm required tables, functions, triggers, and RLS policies exist in Supabase.
4. Test student registration, email confirmation, login/logout, password recovery, admin verification, and practicals access on HTTPS.
5. Review `practicals/PREDEPLOY-CHECK.txt`.

The homepage was refreshed from the latest saved `index.html` on 2 December 2026. Verify its connected Supabase schema and policies before production use.

## Integration note

The latest homepage calls the Supabase RPC `is_current_user_admin`. The separately supplied administrator page checks the authenticated user's `user_roles.role` value. Before production, confirm the matching database function exists and that its name is consistent with the RLS policies and provisioning trigger. The standalone `js/dashboard.js` is retained as a separate helper but is not loaded by the integrated homepage; it expects `window.supabaseClient` to be initialized first.

## Consolidated update (December 2026)

See `README-UPDATED.md` for the merged OpenAlex research-search feature, student greeting/community chat, Netlify Functions setup, and Supabase migration instructions. The added research page is `/practicals/science.html`.
