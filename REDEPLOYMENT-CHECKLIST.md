PEARLSHORE ACADEMY

REDEPLOYMENT CHECKLIST

Purpose: To ensure safe and successful redeployment whenever the website is updated.

A. GITHUB VERIFICATION

- [ ] Confirm all updated files are in the main branch.
- [ ] Confirm the latest commits are saved.
- [ ] Verify that README.md is present at the root.
- [ ] Verify that netlify.toml is present at the root.
- [ ] Confirm the practicals directory is intact.
- [ ] Confirm all JavaScript files are present.
- [ ] Confirm assets/style.css is available.
- [ ] Check that there are no duplicate or obsolete files.
- [ ] Verify all JavaScript import paths.

B. SUPABASE VERIFICATION

- [ ] Confirm Supabase project URL.
- [ ] Confirm the correct public client key.
- [ ] Verify email authentication.
- [ ] Verify student account access.
- [ ] Verify administrator authorization.
- [ ] Confirm database and RLS policies.
- [ ] Check authentication redirect URLs.
- [ ] Confirm password recovery configuration.
- [ ] Verify reset-password.html is maintained at /practicals/reset-password.html.

C. NETLIFY VERIFICATION

- [ ] Confirm GitHub repository connection.
- [ ] Confirm main branch is selected.
- [ ] Verify publishing directory and build settings.
- [ ] Verify netlify.toml configuration.
- [ ] Check deployment logs for errors.
- [ ] Trigger a new deployment.
- [ ] Confirm deployment status is Published.

D. WEBSITE FUNCTIONALITY TEST

- [ ] Homepage loads successfully.
- [ ] Student login works.
- [ ] Administrator login works.
- [ ] Logout works correctly.
- [ ] Forgot-password page loads.
- [ ] Password reset works.
- [ ] Protected practicals pages reject unauthenticated access.
- [ ] Administrator dashboard is protected.
- [ ] Live classroom button works.
- [ ] Website styling displays correctly.
- [ ] No broken JavaScript or CSS references.
- [ ] No unexpected browser console errors.

E. SECURITY VERIFICATION

- [ ] No Supabase service-role key exposed.
- [ ] Administrator privileges are enforced server-side through database policies.
- [ ] Student accounts cannot access administrator functions.
- [ ] Protected data is secured by RLS.
- [ ] Authentication sessions are handled correctly.
- [ ] Password recovery redirects are restricted to approved URLs.

F. FINAL DEPLOYMENT APPROVAL

- [ ] GitHub verification completed.
- [ ] Supabase verification completed.
- [ ] Netlify deployment completed.
- [ ] Website functionality tested.
- [ ] Security checks completed.
- [ ] Final deployment approved.

REDEPLOYMENT STATUS: __________________

DATE: __________________

VERIFIED BY: __________________

REMARKS: __________________

---

IMPORTANT

Never overwrite a working deployment without first checking the updated files and their dependencies.

Always verify the new deployment before considering the redeployment complete.

PEARLSHORE ACADEMY — INTERMEDIATE SCIENCE PORTAL
