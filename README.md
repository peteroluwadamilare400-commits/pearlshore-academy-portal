
# Pearlshore Academy

A static educational web application for Pearlshore Academy, built with HTML, CSS, and JavaScript. Netlify hosts the frontend and serverless functions, while Supabase provides authentication, database services, and role-based access control.

## 1. Project Overview

Pearlshore Academy provides students and administrators with access to educational resources and school management features.

### Main features

- Student registration, login, and logout.
- Email confirmation and password recovery.
- Student profiles and personalized dashboard.
- Biology practicals library.
- Intermediate Science learning resources.
- Assignments and examination features.
- Student results and submissions.
- Administrator dashboard.
- Live classroom and lesson timetable.
- Teacher announcements and student discussions.
- Learning materials and lesson recordings.
- OpenAlex academic research search.
- Student greeting and community chat.

## 2. Repository Structure

```text
pearlshore-academy-portal/
│
├── netlify.toml
├── _redirects
├── README.md
├── README-UPDATED.md
│
├── index.html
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
│   ├── set-new-password.html
│   ├── PREDEPLOY-CHECK.txt
│   │
│   ├── assets/
│   │   └── style.css
│   │
│   └── js/
│       ├── supabase.js
│       ├── auth.js
│       ├── protect-practicals.js
│       ├── login.js
│       ├── dashboard.js
│       ├── admin.js
│       ├── live.js
│       ├── forgot-password.js
│       └── admin-reset-password.js
│
├── js/
│   └── [Root-level JavaScript files, if used]
│
├── netlify/
│   └── functions/
│       └── science-search.mjs
│
└── supabase/
    ├── schema.sql
    └── [Additional migration and setup scripts]
```

**Important:** This is the intended structure. Keep only files that actually exist in your GitHub repository. Do not create empty folders or placeholder scripts just to match this example.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Page structure |
| CSS3 | Responsive interface |
| JavaScript | Frontend functionality |
| Netlify | Hosting and serverless functions |
| Supabase Auth | Student and administrator authentication |
| Supabase Database | School records and learning data |
| Supabase RLS | Database access protection |
| OpenAlex API | Academic research discovery |

## 4. Netlify Configuration

### Build settings

- Production branch: `main`
- Build command: Leave blank.
- Publish directory: `.`
- Functions directory: `netlify/functions`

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

The root website redirects visitors to `/practicals/`.

The Science Search endpoint is available at:

`/api/science-search`

Avoid conflicting duplicate redirect rules in `netlify.toml` and `_redirects`.

## 5. Supabase Configuration

Supabase provides authentication, database access, and authorization.

### Project configuration

- Supabase project URL: Configure in `js/supabase.js`.
- Browser key: Supabase publishable key.
- Authentication: Email and password.
- Student profiles: `academy_student_profiles`.
- Administrator roles: `user_roles`.

### Important database tables

The application uses or may require the following tables:

- `academy_student_profiles`
- `academy_assignments`
- `academy_assignment_submissions`
- `academy_exam_results`
- `academy_website_settings`
- `academy_live_classes`
- `academy_live_discussions`
- `academy_live_resources`
- `academy_live_announcements`
- `academy_live_quizzes`
- `academy_live_quiz_questions`
- `academy_live_quiz_attempts`
- `academy_live_attendance`
- `science_search_history`
- `user_roles`

Confirm the actual schema and migration history in Supabase before deploying.

### Security requirements

1. Use only the Supabase publishable key in browser JavaScript.
2. Never expose a service-role key or secret key.
3. Enable Row Level Security on protected tables.
4. Restrict student records to their authorized owners and classes.
5. Verify administrator permissions using trusted database functions and policies.
6. Do not rely on hidden buttons or frontend JavaScript as authorization.
7. Keep privileged database operations inside trusted server-side functions.

## 6. Authentication and Access Control

The authentication system supports:

- Student registration.
- Email confirmation.
- Student login.
- Logout.
- Password recovery.
- Password reset.
- Student profile retrieval.
- Administrator verification.
- Protected practicals access.

The Supabase client must initialize before scripts that depend on it.

Example script order:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/supabase.js"></script>
<script type="module" src="js/auth.js"></script>
```

Adjust relative paths according to the HTML file location.

### Administrator verification

The homepage and administrator page must use a consistent authorization approach.

The integrated homepage calls:

`is_current_user_admin`

The administrator page also checks:

`user_roles.role`

Verify that the database function, role table, RLS policies, and administrator provisioning process agree.

## 7. OpenAlex Research Search

The Science Search feature uses the OpenAlex Works API to discover academic research.

### Frontend

`practicals/science.html`

### Backend

`netlify/functions/science-search.mjs`

### Endpoint

`/api/science-search`

### Supported research subjects

- General Science
- Biology
- Chemistry
- Physics
- Environmental Science

### Backend responsibilities

- Validate authenticated requests.
- Validate research terms and subjects.
- Retrieve relevant OpenAlex works.
- Format publication information.
- Return research sources and abstracts where available.
- Save authenticated search history.
- Protect responses from unintended caching.

### Netlify environment variables

Configure required variables in Netlify's environment variable settings.

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key used for server-side user verification |
| `APP_ORIGIN` | Production website origin |
| `OPENALEX_API_KEY` | Optional OpenAlex API key, if used by the implementation |

Use the exact variable names expected by the deployed function. Never put private keys in public JavaScript or GitHub.

For `APP_ORIGIN`, use the website origin without a page path, for example:

`https://rococo-tartufo-369880.netlify.app`

## 8. Live Classroom

The Live Classroom connects students and administrators through the academy's live-learning database.

Its planned features include:

- Student dashboard.
- Live timetable and countdown.
- Teacher–student discussions.
- Learning materials and downloads.
- Science quizzes and revision.
- Attendance tracking.
- Teacher announcements.
- Administrator classroom management.
- Lesson recordings.
- Dark mode.

The main page is:

`practicals/live.html`

Its JavaScript is:

`practicals/js/live.js`

Confirm that all required tables, relationships, database functions, and RLS policies are deployed before enabling these features.

## 9. Deployment Instructions

1. Open the Pearlshore Academy GitHub repository.
2. Confirm that all required files are committed to `main`.
3. Open the connected Netlify site.
4. Confirm that the production branch is `main`.
5. Confirm the publish directory is `.`.
6. Confirm the functions directory is `netlify/functions`.
7. Add the required environment variables.
8. Trigger a deployment.
9. Wait for the deployment to complete.
10. Test the live website over HTTPS.

### Production website

`https://rococo-tartufo-369880.netlify.app/practicals/`

## 10. Supabase Authentication URLs

Configure the Supabase Site URL and Redirect URLs to match the deployed website.

Important routes include:

- `/practicals/`
- `/practicals/login.html`
- `/practicals/forgot-password.html`
- `/practicals/reset-password.html`
- `/practicals/admin-reset-password.html`

Add only callback URLs that are actually used by the application. Keep the production domain and callback paths consistent.

## 11. Production Testing Checklist

Before public launch, test the following:

### Student authentication

- [ ] Student registration works.
- [ ] Email confirmation works.
- [ ] Student login works.
- [ ] Logout works.
- [ ] Password recovery works.
- [ ] Password reset works.
- [ ] Student profile loads correctly.

### Learning features

- [ ] Biology practicals are accessible to authorized users.
- [ ] Assignments load correctly.
- [ ] Assignment submissions work.
- [ ] Examination features work.
- [ ] Results are restricted to authorized users.
- [ ] Science Search returns valid research results.
- [ ] Live Classroom loads correctly.

### Administrator features

- [ ] Administrator verification works.
- [ ] Unauthorized users cannot access admin operations.
- [ ] Administrator dashboard loads.
- [ ] Student and classroom management work.

### Database security

- [ ] RLS is enabled on protected tables.
- [ ] Student data isolation is verified.
- [ ] Cross-class access is restricted where required.
- [ ] Administrator policies are verified.
- [ ] No service-role key is exposed in frontend files.

### Deployment

- [ ] Netlify deployment succeeds.
- [ ] Root redirect works.
- [ ] Science Search endpoint responds.
- [ ] HTTPS works.
- [ ] Mobile layout works.
- [ ] Browser console has no critical errors.

Also review:

`practicals/PREDEPLOY-CHECK.txt`

## 12. Important Project Notes

- `practicals/index.html` is the main Academy portal.
- `practicals/login.html` provides standalone student login.
- `practicals/admin.html` provides administrator functionality.
- `practicals/science.html` provides OpenAlex research search.
- `practicals/live.html` provides the Live Classroom interface.
- `dashboard.js` is a separate helper and should only be loaded where required.
- The Supabase client must initialize before dependent scripts.
- Confirm actual file paths and script references before deployment.

## 13. Project Maintenance

For future updates:

1. Make changes in the appropriate project files.
2. Test locally where possible.
3. Review database changes before applying SQL migrations.
4. Commit changes to GitHub.
5. Allow Netlify to deploy the updated `main` branch.
6. Test the production website after deployment.

Do not overwrite working authentication, database policies, or existing application features without checking their dependencies.

---

**Pearlshore Academy**

Educational resources, practical learning, research discovery, and digital classroom management.
