
# Pearlshore Academy — Consolidated Netlify Package

**Project:** Pearlshore Academy  
**Platform:** Netlify + Supabase + OpenAlex  
**Frontend:** HTML5, CSS3 and JavaScript  
**Backend:** Netlify Functions and Supabase  
**Deployment branch:** `main`

---

## 1. Project Overview

Pearlshore Academy is a web-based educational platform designed to provide students and administrators with access to academic resources, practical lessons, research discovery, and digital classroom services.

This consolidated package combines the existing Academy website with two major updates:

1. OpenAlex academic research search.
2. Student greeting and shared student-community chat on the standalone login page.

The package preserves the existing website structure and Supabase integration while introducing the new features.

## 2. Repository Structure

```text
pearlshore-academy-portal/
│
├── netlify.toml
├── README.md
├── README-UPDATED.md
│
├── practicals/
│   ├── index.html
│   ├── login.html
│   ├── admin.html
│   ├── admin-reset-password.html
│   ├── biology-practicals.html
│   ├── live.html
│   ├── science.html
│   ├── forgot-password.html
│   ├── reset-password.html
│   │
│   ├── assets/
│   │   ├── style.css
│   │   └── [Existing image assets]
│   │
│   └── js/
│       ├── supabase.js
│       ├── login.js
│       ├── auth.js
│       ├── admin.js
│       ├── dashboard.js
│       ├── protect-practicals.js
│       ├── live.js
│       ├── forgot-password.js
│       └── admin-reset-password.js
│
├── netlify/
│   └── functions/
│       └── science-search.mjs
│
└── supabase/
    ├── [Existing provisioning SQL]
    ├── fix-student-profile-permissions.sql
    └── openalex-history-and-student-chat.sql
```

**Repository note:** This is the intended consolidated structure. Verify actual filenames and folders before deployment. Do not create duplicate files simply to match this example.

The obsolete `set-new-password.html` flow is excluded. The supported password-reset page is `practicals/reset-password.html`.

## 3. Netlify Configuration

### Build settings

| Setting | Value |
|---|---|
| Base directory | Repository root |
| Build command | Leave blank |
| Publish directory | `.` |
| Functions directory | `netlify/functions` |
| Production branch | `main` |

### netlify.toml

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

The application homepage is available at:

`/practicals/`

The research-search endpoint is available at:

`/api/science-search`

Avoid conflicting redirect rules in `_redirects` and `netlify.toml`.

## 4. Supabase Configuration

Supabase provides authentication, database access, student profiles, and authorization.

### Required environment variables

Configure these variables in Netlify:

| Variable | Requirement |
|---|---|
| `SUPABASE_URL` | Required |
| `SUPABASE_PUBLISHABLE_KEY` | Required, or use the existing `SUPABASE_ANON_KEY` if supported by the function |
| `OPENALEX_API_KEY` | Optional |

Use the exact variable names expected by the deployed JavaScript function.

Never expose:
- Supabase service-role keys.
- Supabase secret keys.
- Private OpenAlex API keys.

Only the Supabase publishable key belongs in browser-side configuration.

### Important Supabase tables

The application may use the following tables:

- `academy_student_profiles`
- `user_roles`
- `science_search_history`
- `academy_assignments`
- `academy_assignment_submissions`
- `academy_exam_results`
- `academy_website_settings`
- `academy_live_classes`

Confirm that the tables and columns exist in the actual Supabase project.

## 5. Login Greeting and Student Community Chat

### Files

- Frontend: `practicals/login.html`
- JavaScript: `practicals/js/login.js`
- Supabase client: `practicals/js/supabase.js`

The login page supports student authentication, a personalized greeting, and a shared student-community discussion area.

### Student profile integration

The login script uses:

`academy_student_profiles.user_id`

It does not assume that the profile table uses `id` as the authentication relationship column.

The script retrieves the authenticated student's profile and uses the available name to display a greeting.

### Script loading order

The Supabase client must load before the login script.

Example:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/supabase.js"></script>
<script src="js/login.js"></script>
```

Because both files are in `practicals/js/`, the relative paths above assume the HTML file is in `practicals/`.

### Chat functionality

The student chat is a shared discussion area.

It is not private messaging.

Students should never post:
- Passwords.
- Phone numbers.
- Home addresses.
- Private account information.
- Sensitive personal details.

Before opening the chat widely, implement visible moderation and reporting controls.

Administrator message deletion must be enforced by Supabase policies, not merely by hiding or displaying frontend controls.

## 6. OpenAlex Academic Research Search

### Files

- Frontend: `practicals/science.html`
- Backend: `netlify/functions/science-search.mjs`

### Endpoint

`/api/science-search`

The research-search feature connects students to academic works indexed by OpenAlex.

### Supported subjects

- General Science
- Biology
- Chemistry
- Physics
- Environmental Science

### Search workflow

1. Student signs in to Pearlshore Academy.
2. Student opens the Science Research Search page.
3. Student enters a research topic.
4. The frontend sends an authenticated request to the Netlify Function.
5. The function validates the Supabase access token.
6. The function searches OpenAlex.
7. Research results are returned to the frontend.
8. Search history is saved using the authenticated user's identity.

### Security

The function must:
- Validate the user's Supabase access token.
- Validate search input.
- Restrict request methods.
- Avoid exposing private API keys.
- Use the authenticated user's identity when saving history.
- Return safe JSON responses.
- Avoid caching private search responses.

Search history ownership must be enforced by Supabase RLS.

## 7. Supabase SQL Migrations

The consolidated package includes SQL scripts for student profile permissions and the research/chat features.

### Migration 1: OpenAlex history and student chat

File:

`supabase/openalex-history-and-student-chat.sql`

Before running this migration, verify that:

- `academy_student_profiles.user_id` exists.
- `public.is_current_user_admin()` exists.
- The required student profile relationships are correct.
- The existing `science_search_history` table has the expected columns.
- Existing RLS policies have been reviewed.

The migration recreates three named own-record policies for search history. Check for policy-name conflicts and confirm that the resulting policies preserve the intended ownership restrictions.

### Migration 2: Student profile permissions

File:

`supabase/fix-student-profile-permissions.sql`

Run this migration only when the included profile-policy correction is required.

Before executing:
1. Review existing profile policies.
2. Confirm the table structure.
3. Check administrator permissions.
4. Confirm students cannot change protected profile fields.
5. Test the resulting permissions with separate student accounts.

Do not blindly run SQL migrations over an existing production database.

## 8. Authentication and Password Recovery

Supported authentication pages include:

- `/practicals/login.html`
- `/practicals/forgot-password.html`
- `/practicals/reset-password.html`
- `/practicals/admin-reset-password.html`

The obsolete `set-new-password.html` flow is excluded.

Configure the Supabase Site URL and Redirect URLs to match the deployed Netlify domain and the actual callback paths.

Test email confirmation and password recovery over HTTPS.

## 9. Existing Academy Features

The consolidated package retains the existing Academy pages and their connected functionality.

| Page | Purpose |
|---|---|
| `index.html` | Main Academy portal |
| `login.html` | Student authentication and community chat |
| `admin.html` | Administrator dashboard |
| `biology-practicals.html` | Biology practical resources |
| `live.html` | Live classroom |
| `science.html` | OpenAlex research search |
| `forgot-password.html` | Password recovery |
| `reset-password.html` | Password reset |
| `admin-reset-password.html` | Administrator password recovery |

Verify that all original page scripts, stylesheets, images, and Supabase integrations are preserved.

## 10. Production Security Requirements

Before production:

1. Keep Supabase secret and service-role keys out of browser code.
2. Enable RLS on protected tables.
3. Verify student record ownership.
4. Restrict access to administrator functions.
5. Protect student profile name and class fields.
6. Validate all server-side requests.
7. Review chat moderation policies.
8. Confirm that search history cannot be accessed by other students.
9. Check that no private credentials are committed to GitHub.

Remember: frontend restrictions are not a substitute for database authorization.

## 11. Production Testing Checklist

### Login and chat

- [ ] Student login works.
- [ ] Student greeting displays correctly.
- [ ] Student profile is retrieved using `user_id`.
- [ ] Shared chat loads.
- [ ] Student messages are saved.
- [ ] Students cannot delete other students' messages unless explicitly authorized.
- [ ] Administrators can moderate messages.
- [ ] Sign-out works correctly.

### OpenAlex search

- [ ] Science Search page loads.
- [ ] Authenticated requests reach the Netlify Function.
- [ ] Invalid requests are rejected.
- [ ] OpenAlex results are displayed.
- [ ] Search history is saved.
- [ ] Students cannot access another student's history.
- [ ] Private API keys remain server-side.

### Supabase security

- [ ] Student profile RLS works.
- [ ] Students cannot modify protected name/class fields.
- [ ] Administrator authorization works.
- [ ] Existing search-history policies are compatible.
- [ ] Community-chat policies are tested.

### Netlify

- [ ] Production branch is `main`.
- [ ] Publish directory is `.`.
- [ ] Functions directory is correct.
- [ ] Required environment variables are configured.
- [ ] Deployment succeeds.
- [ ] Root redirect works.
- [ ] Research-search endpoint responds.
- [ ] HTTPS works.

## 12. Deployment Procedure

1. Upload or commit the consolidated package to the GitHub repository.
2. Confirm the repository structure.
3. Confirm that `netlify.toml` is at the root.
4. Confirm that `science-search.mjs` is inside `netlify/functions/`.
5. Configure Netlify environment variables.
6. Review the Supabase SQL migrations.
7. Apply only the required migrations.
8. Commit the final changes to `main`.
9. Allow Netlify to deploy.
10. Test all features on the production website.

### Production website

`https://rococo-tartufo-369880.netlify.app/practicals/`

---

## 13. Important Deployment Notice

Creating or updating this README does not deploy the website or execute Supabase migrations.

The actual production deployment must be completed through GitHub and Netlify.

Always test authentication, database permissions, student isolation, community moderation, and research search before making the portal publicly available.

---

**Pearlshore Academy**

*Practical learning. Academic research. Digital education.*
