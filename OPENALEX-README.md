
# Pearlshore Academy — OpenAlex Research Search

**Project:** Pearlshore Academy Portal  
**Feature:** OpenAlex Scholarly Research Search  
**Frontend:** HTML5, CSS3 and JavaScript  
**Backend:** Netlify Functions  
**Database and Authentication:** Supabase  
**Research API:** OpenAlex Works API  
**Deployment:** Netlify  
**Production Branch:** `main`

---

## 1. Overview

Pearlshore Academy is an educational portal for students and administrators.

The OpenAlex Research Search feature allows authenticated students to discover scholarly publications and academic research relevant to their subjects.

The integration uses the OpenAlex Works API.

**Important:** OpenAlex is a scholarly research discovery service, not an AI answer-generation service. It returns research publications and bibliographic information. It does not automatically generate original teaching explanations or AI-written answers.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Webpage structure |
| CSS3 | Responsive interface |
| JavaScript | Frontend functionality |
| Supabase Auth | Student authentication |
| Supabase PostgreSQL | Database |
| Supabase RLS | Database authorization |
| Netlify | Static website hosting |
| Netlify Functions | Server-side research requests |
| OpenAlex | Scholarly research discovery |

## 3. Repository Structure

```text
pearlshore-academy-portal/
│
├── netlify.toml
├── README.md
├── README-UPDATED.md
├── OPENALEX-README.md
│
├── practicals/
│   ├── index.html
│   ├── login.html
│   ├── science.html
│   ├── admin.html
│   ├── biology-practicals.html
│   ├── live.html
│   ├── forgot-password.html
│   ├── reset-password.html
│   ├── admin-reset-password.html
│   │
│   ├── assets/
│   │   └── style.css
│   │
│   └── js/
│       ├── supabase.js
│       ├── auth.js
│       ├── login.js
│       ├── admin.js
│       ├── dashboard.js
│       ├── live.js
│       └── protect-practicals.js
│
├── netlify/
│   └── functions/
│       └── science-search.mjs
│
└── supabase/
    ├── schema.sql
    └── fix-student-profile-permissions.sql
```

This is the intended structure. Confirm actual repository paths before deployment.

## 4. Science Search Frontend

**File:** `practicals/science.html`

The Science Search page provides the student interface.

It allows an authenticated student to:

1. Select a research subject.
2. Enter a research topic.
3. Submit a search.
4. View scholarly research results.
5. Open publication links.
6. Review available abstracts and publication details.

### Supported subjects

- General Science
- Biology
- Chemistry
- Physics
- Environmental Science

The frontend sends authenticated requests to the Netlify Function.

## 5. Netlify Function

**File:** `netlify/functions/science-search.mjs`

### Endpoint

`/.netlify/functions/science-search`

The function is responsible for server-side validation and communication with OpenAlex.

### Request workflow

1. Receive a student's research request.
2. Validate the HTTP request method.
3. Verify the Supabase bearer access token.
4. Validate the subject and research term.
5. Query the OpenAlex Works API.
6. Format the returned research publications.
7. Save the search history using the authenticated user's JWT.
8. Return the response to the frontend.

### Response structure

The function returns:

- `answer`
- `sources`
- `total`
- `historySaved`

The `answer` field is a research-results description or count, not an AI-generated academic explanation.

### Research source fields

Each available source can include:

| Field | Description |
|---|---|
| `title` | Publication title |
| `year` | Publication year |
| `authors` | Publication authors |
| `url` | Publication landing page |
| `doi` | Digital Object Identifier |
| `citedBy` | Citation count |
| `openAccess` | Open-access availability |
| `abstract` | Abstract when available |

Some OpenAlex records may not contain every field.

## 6. OpenAlex API Integration

The backend queries:

`https://api.openalex.org/works`

The search uses OpenAlex's scholarly works collection.

Official documentation:

- API documentation: https://docs.openalex.org/
- Authentication guide: https://help.openalex.org/api/authentication/

### API key

OpenAlex supports basic API use without a key. A free API key can provide a higher usage budget.

If configured, the API key must remain on the server.

Never place it in:
- `science.html`
- Browser JavaScript
- Public GitHub files
- HTML metadata
- Client-side configuration

## 7. Netlify Environment Variables

Open Netlify:

**Site configuration → Environment variables**

Configure the following:

| Variable | Value or purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `SUPABASE_ANON_KEY` | Alternative if supported by the function |
| `OPENALEX_API_KEY` | Optional OpenAlex API key |
| `APP_ORIGIN` | Optional allowed website origins |

Production Supabase URL:

`https://jilojjpubowilzhpvcsu.supabase.co`

Use the actual variable names referenced by the deployed function. If both Supabase key variables are supported, the function should use the configured publishable key or fallback key consistently.

Netlify also supplies:

- `URL`
- `DEPLOY_PRIME_URL`

These can be used for deployed-origin checks.

### APP_ORIGIN example

`https://rococo-tartufo-369880.netlify.app`

Use the origin only, without `/practicals/`.

## 8. Supabase Database Setup

Supabase provides authentication, PostgreSQL storage, and access control.

### Fresh database setup

File:

`supabase/schema.sql`

Use this for a fresh database only after reviewing its contents and dependencies.

### Existing database setup

File:

`supabase/fix-student-profile-permissions.sql`

This migration corrects student profile permissions.

Its intended behavior is:

- Preserve student-own-profile SELECT access.
- Remove student INSERT permission.
- Remove student UPDATE permission.
- Allow authorized administrators to insert or update profiles.
- Preserve trusted profile creation through the existing Auth signup trigger.

Review the existing policies before executing the migration.

### Student profile table

The application uses:

`academy_student_profiles`

Authentication relationship:

`academy_student_profiles.user_id`

New student profiles should be created by the trusted signup provisioning trigger.

Students must not be able to modify protected profile information such as their registered name or class through direct database requests.

## 9. Search History and Row Level Security

The research-search feature uses:

`science_search_history`

Search history must belong to the authenticated student.

The Netlify Function uses the verified user's JWT when inserting history records.

The browser must not be trusted to supply the identity of the record owner.

### Required security behavior

- Authenticated students can insert their own search history.
- Students can read only their own search history.
- Students cannot read another student's search history.
- Students cannot modify records belonging to other users.
- Database policies enforce ownership using `auth.uid()`.

Example ownership condition:

```sql
auth.uid() = user_id
```

Confirm the actual table columns and policies before applying SQL.

## 10. Netlify Configuration

The repository root must contain `netlify.toml`.

### Required settings

| Setting | Value |
|---|---|
| Base directory | Repository root |
| Build command | Blank |
| Publish directory | `.` |
| Functions directory | `netlify/functions` |
| Production branch | `main` |

### Example netlify.toml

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

The function can be accessed through:

`/api/science-search`

The frontend may use the direct function endpoint:

`/.netlify/functions/science-search`

Ensure the frontend and deployment configuration use the same endpoint.

## 11. Security Requirements

Security is enforced by Supabase and the server-side function.

### Authentication

The function must validate the Supabase bearer token against the Supabase Auth user endpoint.

It must reject:
- Missing tokens.
- Invalid tokens.
- Expired tokens.
- Unauthenticated requests.

### Database authorization

Supabase RLS must protect:
- Student profiles.
- Search history.
- Assignment submissions.
- Examination records.
- Administrator-managed data.

### API protection

- Never expose private API keys.
- Never trust browser-supplied user IDs.
- Validate request methods and input.
- Apply sensible request-size limits.
- Use request timeouts.
- Consider server-side rate limiting.
- Return safe error messages.
- Do not cache authenticated research responses.

CORS restrictions and frontend page protection do not replace authentication or RLS.

## 12. Deployment Instructions

1. Open the Pearlshore Academy GitHub repository.
2. Confirm that `science.html` exists.
3. Confirm that `science-search.mjs` exists.
4. Confirm that `netlify.toml` is at the repository root.
5. Confirm the Netlify publish directory is `.`.
6. Configure the required environment variables.
7. Review and apply the appropriate Supabase SQL migrations.
8. Commit the changes to the `main` branch.
9. Allow Netlify to deploy.
10. Test the production endpoint.

### Production website

`https://rococo-tartufo-369880.netlify.app/practicals/`

### Research Search page

`https://rococo-tartufo-369880.netlify.app/practicals/science.html`

## 13. Production Testing Checklist

### Frontend

- [ ] Science Search page loads.
- [ ] Student login is required.
- [ ] Subject selection works.
- [ ] Search input validation works.
- [ ] Research results display correctly.
- [ ] Publication links open correctly.
- [ ] Missing abstracts are handled gracefully.

### Netlify Function

- [ ] Function deploys successfully.
- [ ] Valid authenticated requests work.
- [ ] Invalid access tokens are rejected.
- [ ] Expired access tokens are rejected.
- [ ] Invalid request methods are rejected.
- [ ] OpenAlex responses are handled correctly.
- [ ] Errors do not expose private credentials.

### Supabase

- [ ] Student profile SELECT works.
- [ ] Student profile INSERT is denied.
- [ ] Student profile UPDATE is denied.
- [ ] Administrator profile updates work.
- [ ] Search-history insertion works.
- [ ] Search-history ownership is enforced.
- [ ] Cross-student access is denied.

### Deployment

- [ ] Production branch is `main`.
- [ ] Publish directory is `.`.
- [ ] Functions directory is correct.
- [ ] Environment variables are configured.
- [ ] HTTPS works.
- [ ] No private keys are exposed.

## 14. Troubleshooting

| Problem | What to check |
|---|---|
| 404 on Science Search | Confirm `science.html` path |
| Function returns 404 | Check `netlify/functions/science-search.mjs` |
| 401 Unauthorized | Check the Supabase access token |
| 403 Forbidden | Review Supabase RLS policies |
| Search history not saved | Check table columns, grants and RLS |
| OpenAlex returns no results | Review the search term and API response |
| Environment variable missing | Check Netlify variable names and deployment |
| Profile update denied | Verify administrator role and database policies |

After changing Netlify environment variables, trigger a new deployment so the function receives the updated configuration.

## 15. Important Production Notes

- OpenAlex provides scholarly research discovery, not AI-generated teaching answers.
- Search results depend on the records available through OpenAlex.
- Not every publication contains an abstract or open-access full text.
- A citation count is not a guarantee of research quality.
- Review database migrations before running them against an existing production database.
- Test with separate student and administrator accounts.
- Do not assume that a successful deployment means all database policies are correct.

---

**Pearlshore Academy**

*Practical learning. Scholarly research. Digital education.*
