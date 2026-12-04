PEARLSHORE ACADEMY

DEPLOYMENT NOTE

Project: Pearlshore Academy Intermediate Science Portal
Application Type: Full-Stack Dynamic Web Application
Frontend Hosting: Netlify
Source Code Repository: GitHub
Backend Services: Supabase
Deployment Branch: main

1. PROJECT OVERVIEW

Pearlshore Academy is a dynamic educational web application designed to provide students and administrators with secure access to science practical resources and online learning facilities.

The application integrates:

- HTML5, CSS3 and JavaScript.
- Supabase Authentication.
- Student and Administrator access roles.
- Password recovery and reset functionality.
- Protected practicals pages.
- Administrator dashboard.
- Live classroom access.

2. DEPLOYMENT STRUCTURE

The GitHub repository contains the following principal directories and files:

Root directory

- netlify.toml
- README.md
- Project configuration files.

assets/

- style.css

js/

- admin.js
- auth.js
- dashboard.js

practicals/

- admin.html
- forgot-password.html
- index.html
- live.html
- reset-password.html

Supabase configuration

- Supabase client configuration and required JavaScript imports must remain consistent with their referenced locations.

3. DEPLOYMENT PROCEDURE

1. Open the Pearlshore Academy GitHub repository.
2. Confirm that the latest approved files are committed to the main branch.
3. Open the connected Netlify project.
4. Confirm the correct GitHub repository and main branch.
5. Verify the build and publishing settings.
6. Confirm that netlify.toml is present in the repository root.
7. Trigger deployment through Netlify.
8. Wait for the deployment status to show Published.
9. Open the deployed website and test its functionality.

4. SUPABASE CONFIGURATION

Confirm the following before deployment:

- Supabase project URL is correct.
- Supabase publishable/anonymous client key is correctly configured.
- Student email authentication is enabled.
- Administrator access is properly restricted.
- Database tables and Row Level Security (RLS) policies are active.
- Authentication redirect URLs include the correct Netlify website addresses.
- Password recovery redirects to the correct reset-password.html page.

Never expose a Supabase service-role key in frontend JavaScript.

5. POST-DEPLOYMENT VERIFICATION

Test the following:

- Website homepage loads successfully.
- Student login works.
- Administrator login works.
- Invalid login attempts are rejected.
- Forgot-password functionality works.
- Password reset works.
- Protected practicals pages require authentication.
- Administrator dashboard access is restricted.
- Live classroom link opens correctly.
- CSS and JavaScript files load without errors.

6. DEPLOYMENT POLICY

All approved website modifications must first be committed to GitHub.

Netlify should deploy the latest approved version from the main branch.

Do not remove essential authentication files, Supabase configuration, redirect settings or protected-page scripts without verifying their dependencies.

Project Status: Maintainable, version-controlled and ready for controlled deployment.

Prepared for: Pearlshore Academy
