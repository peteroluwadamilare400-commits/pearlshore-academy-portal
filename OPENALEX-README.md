# Pearlshore Academy Portal

A full-stack educational portal for Pearlshore Academy students and administrators. It provides Supabase sign-in, student and administrator pages, password recovery, science practical resources, a live classroom page, and **OpenAlex scholarly research search**.

## Technology

- HTML5, CSS3, and browser JavaScript
- Supabase Authentication and PostgreSQL with Row Level Security (RLS)
- Netlify static hosting and serverless Functions
- OpenAlex Works API for scholarly research discovery (not an AI answer-generation service)

## Science Search

The page `practicals/science.html` sends a signed-in student's subject and search term to:

`/.netlify/functions/science-search`

The Netlify Function:
1. Validates the Supabase access token against the Supabase Auth user endpoint.
2. Validates the subject and search term.
3. Searches OpenAlex `/works`.
4. Returns `answer`, `sources`, `total`, and `historySaved`.
5. Saves search history using the student's own JWT so Supabase RLS enforces ownership.

Each source includes a title, year, authors, URL, DOI when available, citation count, open-access flag, and abstract when OpenAlex supplies one. OpenAlex results are research references; the summary is a count/description, not AI-generated teaching content.

## Netlify environment variables

Configure these in Netlify Site configuration → Environment variables:

- `SUPABASE_URL` — `https://jilojjpubowilzhpvcsu.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` — the Supabase publishable key (or use `SUPABASE_ANON_KEY` if that is the variable already configured)
- `OPENALEX_API_KEY` — optional OpenAlex API key, stored server-side only
- `APP_ORIGIN` — optional comma-separated list of additional allowed site origins

Netlify also supplies `URL` and `DEPLOY_PRIME_URL` for deployed-origin checks. Do not put `OPENALEX_API_KEY` or a Supabase secret/service-role key in HTML, browser JavaScript, or GitHub.

OpenAlex permits basic API use without a key; a free API key increases the usage budget. See the official [OpenAlex authentication guide](https://help.openalex.org/api/authentication/).

## Supabase database

Run `supabase/schema.sql` for a fresh database setup. For an existing project, run `supabase/fix-student-profile-permissions.sql` in the Supabase SQL Editor. This removes student profile insert/update policies and permits those operations only to administrators. Keep the existing student-own-profile SELECT policy.

New student profiles should be created by the existing trusted Auth signup trigger. Students should not be able to change their own name or class through direct table requests.

## Netlify deployment

`netlify.toml` sets the publish directory to `.` and the functions directory to `netlify/functions`. It also rewrites `/api/science-search` to the function. The production branch is `main`.

After deploying, test:
- Student sign-in and sign-out
- `/practicals/science.html`
- A valid OpenAlex search and source links
- Search-history insertion for the signed-in user
- Rejection of an expired/invalid access token
- Student profile SELECT works, while student INSERT/UPDATE is denied
- Administrator profile updates still work

## Security

- Supabase RLS is the authorization boundary for database records.
- The function validates the bearer token; it never trusts a `user_id` supplied by the browser.
- Do not rely on hidden pages, disabled buttons, or developer-tools blocking for security.
- Never expose a Supabase service-role key or OpenAlex API key to the browser.
