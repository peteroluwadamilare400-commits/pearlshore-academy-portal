# Pearlshore Academy Portal

A static educational portal for Pearlshore Academy students and administrators. It provides account sign-in, student and administrator pages, password recovery, science practical resources, a live science classroom, and an AI-assisted Science Search feature.

## Technology

- HTML5, CSS3, and browser JavaScript
- Supabase Authentication and Postgres with Row Level Security (RLS)
- Netlify static hosting and serverless Functions
- OpenAI Responses API with web search for Science Search

## Repository structure

```text
.
├── assets/
│   └── style.css
├── js/
│   ├── admin.js
│   ├── auth.js
│   ├── dashboard.js
│   ├── forgot-password.js
│   ├── login.js
│   ├── protect-practicals.js
│   ├── protected-page.js
│   ├── reset-password.js
│   └── supabase.js
├── netlify/
│   └── functions/
│       └── science-search.mjs
├── practicals/
│   ├── admin.html
│   ├── forgot-password.html
│   ├── index.html
│   ├── live.html
│   ├── reset-password.html
│   └── science.html
├── supabase/
│   └── schema.sql
├── index.html
├── login.html
├── biology-practicals.html
├── netlify.toml
├── DEPLOYMENT NOTE.md
├── REDEPLOYMENT-CHECKLIST.md
└── SUPABASE-SETUP.md
```

The root-level `admin.html`, `live.html`, `forgot-password.html`, and `reset-password.html` are compatibility redirects to their corresponding pages under `/practicals/`.

## Pages and functionality

- `index.html` — fallback landing page (Netlify's `/` route redirects to `/login.html` as configured in `netlify.toml`).
- `login.html` — student and administrator sign-in, with links to password recovery and the administrator page. It loads the shared `js/login.js` module.
- `practicals/index.html` — student dashboard and profile information.
- `practicals/admin.html` — administrator page; `js/admin.js` checks the signed-in user's administrator role through the `is_academy_admin()` Supabase RPC.
- `practicals/forgot-password.html` and `practicals/reset-password.html` — Supabase password recovery and reset flow, using `js/forgot-password.js` and `js/reset-password.js`.
- `biology-practicals.html` — authenticated science-practicals entry page.
- `practicals/live.html` — authenticated live science classroom page, using the shared `js/protected-page.js` module.
- `practicals/science.html` — authenticated AI-assisted science search interface. It sends the question and subject to the Netlify Function and displays the returned answer and source links.

## Science Search function

`netlify/functions/science-search.mjs` verifies the user's Supabase access token, validates the requested subject and question, calls the OpenAI Responses API with web search, and stores the result in the `science_search_history` table using the user's token (so Supabase RLS applies).

Configure these environment variables in Netlify for the function:

- `OPENAI_API_KEY` — server-side OpenAI API key.
- `OPENAI_MODEL` — model identifier available to your OpenAI account.
- `SUPABASE_URL` — Supabase project URL.
- `SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key; alternatively, the function accepts `SUPABASE_ANON_KEY`.
- `APP_ORIGIN` — optional allowed site origin. Netlify's `URL` and `DEPLOY_PRIME_URL` are also considered when configured.

Do not put the OpenAI API key or any Supabase secret/service-role key in browser code or commit them to the repository. The browser Supabase configuration is in `js/supabase.js` and must use only a publishable/anonymous key.

The function is available at `/.netlify/functions/science-search`. `netlify.toml` also rewrites `/api/science-search` to this function.

## Supabase setup

Apply `supabase/schema.sql` in the Supabase SQL Editor to create the portal's tables, role helper, RLS policies, and account setup trigger. See [`SUPABASE-SETUP.md`](SUPABASE-SETUP.md) for administrator setup, authentication redirect URLs, and verification steps. Ensure that the schema and RLS policies required for Science Search history are installed before using that feature.

## Deploy with Netlify

This is a static site; there is no frontend build command. `netlify.toml` sets:

- **Publish directory:** `.`
- **Functions directory:** `netlify/functions`
- **Root route:** `/` redirects to `/login.html` with a `302` status
- **Production branch:** `main` (select this when connecting the repository in Netlify)

Connect the GitHub repository to Netlify and deploy. Add the Science Search environment variables above in the Netlify site settings if that feature is enabled. After publishing, verify sign-in, password recovery, student dashboard access, administrator access, and Science Search.

## Local preview

Because the project has no package manifest or build step, serve the repository root with a local static server, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Netlify Functions and the Science Search API require Netlify's runtime and configured environment variables; test those on a Netlify deploy or with the Netlify CLI if you need to exercise the serverless features locally.
