
# PEARLSHORE ACADEMY — OPENALEX DEPLOYMENT NOTE

**Application:** Pearlshore Academy Educational Portal  
**Repository:** `peteroluwadamilare400-commits/pearlshore-academy-portal`  
**Production branch:** `main`  
**Hosting:** Netlify  
**Database and authentication:** Supabase  
**Research provider:** OpenAlex Works API  
**Deployment status:** Pending post-deployment verification

---

## 1. Application Overview

Pearlshore Academy is an educational portal providing students and administrators with access to learning resources, practical lessons, authentication, and academic research discovery.

The OpenAlex integration enables authenticated students to search scholarly publications through the Science Research Search page.

**Research page:**

`/practicals/science.html`

**Netlify Function:**

`netlify/functions/science-search.mjs`

**Function endpoint:**

`/.netlify/functions/science-search`

**Alternative endpoint:**

`/api/science-search`

OpenAlex provides scholarly research references. It is not an AI answer-generation service.

---

## 2. Netlify Build Settings

Configure the connected Netlify site as follows:

| Setting | Required value |
|---|---|
| Base directory | Blank |
| Build command | Blank |
| Publish directory | `.` |
| Functions directory | `netlify/functions` |
| Production branch | `main` |

The repository root must contain:

- `netlify.toml`
- `practicals/`
- `netlify/functions/`
- `supabase/`

Do not set `practicals/` as the publish directory. The application depends on the repository root being published.

## 3. Netlify Configuration

The root-level `netlify.toml` should contain:

```toml
[build]
  publish = "."
  functions = "netlify/functions"

[functions]
  node_bundler = "esbuild"

[[redirects]]
  from = "/"
  to = "/practicals/"
  status = 301

[[redirects]]
  from = "/api/science-search"
  to = "/.netlify/functions/science-search"
  status = 200

[[headers]]
  for = "/api/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Cache-Control = "no-store"
```

The root website redirects visitors to `/practicals/`.

Avoid conflicting redirect definitions between `netlify.toml` and `_redirects`.

## 4. Environment Variables

Open:

**Netlify → Site configuration → Environment variables**

Configure the following:

| Variable | Required | Purpose |
|---|---|---|
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Yes | Server-side authentication verification and RLS-scoped requests |
| `OPENALEX_API_KEY` | No | Optional OpenAlex API key |
| `APP_ORIGIN` | No | Additional allowed website origins |

### Supabase project URL

```text
https://jilojjpubowilzhpvcsu.supabase.co
```

### Alternative Supabase key

`SUPABASE_ANON_KEY` may be used instead of `SUPABASE_PUBLISHABLE_KEY` if that is the variable name already supported by the deployed function.

Use the exact environment variable names expected by `science-search.mjs`.

### APP_ORIGIN example

```text
https://rococo-tartufo-369880.netlify.app
```

Additional allowed origins can be comma-separated if the function supports that format.

Netlify also supplies:

- `URL`
- `DEPLOY_PRIME_URL`

These can be used by the function for deployed-origin validation.

### Important API key security

- Keep `OPENALEX_API_KEY` server-side.
- Never place API keys in browser JavaScript.
- Never commit private credentials to GitHub.
- Never expose a Supabase service-role or secret key.

Do not configure `OPENAI_API_KEY` or `OPENAI_MODEL` for this OpenAlex-only implementation.

OpenAlex basic API access is available without a key. An optional API key can provide a higher usage budget.

Official authentication documentation:

https://help.openalex.org/api/authentication/

---

## 5. Supabase Database Configuration

Supabase handles authentication, student profiles, PostgreSQL records, and Row Level Security.

### Fresh database setup

For a fresh database:

1. Review `supabase/schema.sql`.
2. Run the reviewed schema in the Supabase SQL Editor.
3. Run `supabase/fix-student-profile-permissions.sql`.
4. Verify the resulting policies and administrator permissions.

### Existing database setup

For an existing database:

1. Review the current student profile table.
2. Inspect existing RLS policies.
3. Run `supabase/fix-student-profile-permissions.sql`.
4. Verify student and administrator access.

Do not blindly rerun the complete schema against an existing production database.

### Student profile security

The relevant table is:

`academy_student_profiles`

The authentication relationship is:

`academy_student_profiles.user_id`

Expected permissions:

| Operation | Student | Authorized administrator |
|---|---|---|
| Read own profile | Allowed | Allowed |
| Read another student's profile | Denied unless explicitly authorized | According to policy |
| Insert profile | Denied | Allowed if required |
| Update protected profile fields | Denied | Allowed |
| Change own registered class | Denied | Allowed |

New student profiles should be created through the existing trusted Auth signup trigger.

The migration must preserve the student-own-profile SELECT policy while removing unauthorized student INSERT and UPDATE permissions.

---

## 6. OpenAlex Research Search Workflow

The research feature uses:

`https://api.openalex.org/works`

The expected workflow is:

1. Student signs in to Pearlshore Academy.
2. Student opens `practicals/science.html`.
3. Student selects a subject and enters a research term.
4. The frontend sends an authenticated request.
5. Netlify validates the Supabase access token.
6. Netlify validates the search input.
7. Netlify queries OpenAlex.
8. Research results are formatted and returned.
9. Search history is saved using the authenticated student's JWT.

### Response fields

The function returns:

- `answer`
- `sources`
- `total`
- `historySaved`

The `answer` field is a results description or count, not an AI-generated explanation.

Each available research source can include:

- Publication title.
- Publication year.
- Authors.
- Publication URL.
- DOI.
- Citation count.
- Open-access status.
- Abstract, when available.

Not every OpenAlex record contains all these fields.

---

## 7. Search History Security

The search-history table is:

`science_search_history`

The Netlify Function must use the verified student's identity when inserting history records.

The browser must never be trusted to supply the record owner's identity.

Supabase RLS must ensure:

- Students can insert their own search records.
- Students can read only their own records.
- Students cannot access another student's search history.
- Database authorization remains effective even when requests are made outside the website interface.

The expected ownership condition is:

```sql
auth.uid() = user_id
```

Verify the actual table structure and existing policies before applying any additional migration.

---

## 8. Release and Deployment Procedure

Follow these steps before publishing an update.

### Step 1 — GitHub verification

Confirm that the production branch is `main`.

Verify that these files exist:

```text
netlify.toml
practicals/science.html
netlify/functions/science-search.mjs
supabase/schema.sql
supabase/fix-student-profile-permissions.sql
```

### Step 2 — Netlify verification

Confirm:

- Base directory is blank.
- Build command is blank.
- Publish directory is `.`.
- Functions directory is `netlify/functions`.
- Required environment variables are saved.

### Step 3 — Supabase verification

Review the existing database policies.

Apply the appropriate SQL migration.

Do not remove existing working authentication, provisioning triggers, or RLS policies without checking their dependencies.

### Step 4 — Deploy

Commit the reviewed changes to GitHub.

Allow Netlify to deploy the production branch.

### Step 5 — Review deployment logs

Check for:

- Function bundling errors.
- Missing environment variables.
- JavaScript syntax errors.
- Runtime exceptions.
- Incorrect function paths.

### Step 6 — Production testing

Open the deployed Academy portal and test the features below.

---

## 9. Post-Deployment Verification Checklist

### Netlify

- [ ] Production branch is `main`.
- [ ] Publish directory is `.`.
- [ ] Functions directory is correct.
- [ ] Function is deployed successfully.
- [ ] Environment variables are saved.
- [ ] No function bundling errors.
- [ ] Root redirect works.
- [ ] HTTPS works.

### Student authentication

- [ ] Student sign-in works.
- [ ] Student sign-out works.
- [ ] Authenticated student can access the research page.
- [ ] Unauthenticated access is handled correctly.

### OpenAlex search

- [ ] Science Search page loads.
- [ ] Valid research terms are accepted.
- [ ] Invalid terms are rejected.
- [ ] OpenAlex results are returned.
- [ ] Source links open correctly.
- [ ] Missing abstracts are handled gracefully.
- [ ] Search history is saved.

### Authentication validation

- [ ] Valid Supabase access token is accepted.
- [ ] Invalid access token is rejected.
- [ ] Expired access token is rejected.
- [ ] Browser-supplied user IDs are not trusted.

### Student profile permissions

- [ ] Student profile SELECT works for the owner.
- [ ] Student profile INSERT is denied.
- [ ] Student profile UPDATE is denied.
- [ ] Students cannot change their registered name or class.
- [ ] Administrator profile management still works.

### Search-history ownership

- [ ] Authenticated student can save their own search.
- [ ] Student can read only their own history.
- [ ] Cross-student history access is denied.

---

## 10. Troubleshooting

| Problem | Recommended check |
|---|---|
| Science page returns 404 | Check `practicals/science.html` |
| Function returns 404 | Check the Netlify Functions directory |
| Function returns 401 | Verify the Supabase access token |
| Function returns 403 | Inspect authorization and RLS policies |
| Missing environment variable | Check Netlify environment variable names |
| Search returns no results | Review search term and OpenAlex response |
| History is not saved | Check table columns, grants, and RLS |
| Student profile update fails | Verify administrator permissions |
| Function deployment fails | Review Netlify build and runtime logs |

After changing environment variables, trigger a new deployment so the updated function configuration is used.

---

## 11. Production URLs

**Academy portal**

https://rococo-tartufo-369880.netlify.app/practicals/

**Science Research Search**

https://rococo-tartufo-369880.netlify.app/practicals/science.html

**Netlify Function**

https://rococo-tartufo-369880.netlify.app/.netlify/functions/science-search

---

## 12. Deployment Status

**Current status: PENDING POST-DEPLOY VERIFICATION**

The application should not be marked production-verified until:

1. Netlify successfully deploys the reviewed commit.
2. The Science Search function responds correctly.
3. Student authentication and token validation work.
4. Search history is saved with correct ownership.
5. Student profile INSERT and UPDATE restrictions are confirmed.
6. Administrator profile management remains functional.

Creating this deployment note does not deploy the application or execute database migrations.

---

**PEARLSHORE ACADEMY**

*Practical Learning. Scholarly Research. Digital Education.*
