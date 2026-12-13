# Pearlshore Academy OpenAlex patch — application order

This patch changes the Science Search provider to OpenAlex research search only.

## Files in this patch

- `netlify/functions/science-search.mjs` — create this missing Netlify Function.
- `practicals/science.html` — replace the existing page with the OpenAlex-labelled frontend.
- `supabase/fix-student-profile-permissions.sql` — run this migration in the live Supabase SQL Editor.
- `README.md` — replace repository README.
- `DEPLOYMENT NOTE.md` — replace deployment note.

## Apply in this order

1. In GitHub, create the folder `netlify/functions` if it does not exist, then add `science-search.mjs`.
2. Replace `practicals/science.html`.
3. Run `supabase/fix-student-profile-permissions.sql` in Supabase SQL Editor. Do not skip this live database step. For a fresh project, run `supabase/schema.sql` first, then this migration.
4. Replace `README.md` and `DEPLOYMENT NOTE.md`.
5. Confirm Netlify environment variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (or `SUPABASE_ANON_KEY`), and optionally `OPENALEX_API_KEY`. Do not paste keys into repository files.
6. Commit changes to a review branch, then merge after reviewing the diff.
7. Trigger a Netlify deploy and test the checklist in README.

## Important

- The function expects the existing `science_search_history` table with columns `user_id`, `subject`, `query`, `answer`, and `sources`.
- The function authenticates the Supabase bearer token before searching and saves history with that same user token.
- The SQL migration retains the existing student SELECT policy, but removes student INSERT/UPDATE profile policies and replaces them with administrator-only policies.
- If the live database has a profile-protection trigger already, keep it. This migration does not drop triggers.
- The `OPENALEX_API_KEY` is optional for low-volume testing. If an earlier key was exposed in a screenshot or public repository, rotate it in OpenAlex before saving the replacement in Netlify.
- This patch does not modify `netlify.toml`; the inspected current file already has the correct functions directory and route rewrite.
