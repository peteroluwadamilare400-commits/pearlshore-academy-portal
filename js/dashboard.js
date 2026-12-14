/* Pearlshore Academy - Student Dashboard
 *
 * Required page elements:
 *   #studentName, #studentEmail, #studentClass, #dashboardMessage, #logoutBtn
 *
 * Load js/supabase.js first, then this file:
 *   <script src="js/dashboard.js" defer></script>
 *
 * This script expects js/supabase.js to create window.supabaseClient.
 * It only displays profile details; students cannot edit their name or class here.
 */

(() => {
  "use strict";

  const client = window.supabaseClient;

  const byId = (id) => document.getElementById(id);

  const nameEl = byId("studentName");
  const emailEl = byId("studentEmail");
  const classEl = byId("studentClass");
  const messageEl = byId("dashboardMessage");
  const logoutBtn = byId("logoutBtn");

  function showMessage(message, isError = false) {
    if (!messageEl) return;
    messageEl.textContent = message;
    messageEl.setAttribute("role", "status");
    messageEl.setAttribute("aria-live", "polite");
    messageEl.dataset.state = isError ? "error" : "info";
  }

  function displayValue(element, value, fallback = "Not available") {
    if (element) element.textContent = value || fallback;
  }

  function redirectToLogin() {
    window.location.replace("login.html");
  }

  async function loadStudentDashboard() {
    if (!client || !client.auth) {
      showMessage(
        "Supabase is not ready. Check that js/supabase.js loads before js/dashboard.js.",
        true
      );
      return;
    }

    showMessage("Loading your student dashboard…");

    try {
      const {
        data: { user },
        error: authError
      } = await client.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        redirectToLogin();
        return;
      }

      // The authenticated email comes from Supabase Auth.
      displayValue(emailEl, user.email);

      // Student profile details are read from the protected profile table.
      const { data: profile, error: profileError } = await client
        .from("academy_student_profiles")
        .select("full_name, class_level")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileError) {
        throw new Error("Could not load your student profile: " + profileError.message);
      }

      const fullName =
        profile?.full_name ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        "Student";

      displayValue(nameEl, fullName);
      displayValue(classEl, profile?.class_level, "Class not assigned");

      if (!profile) {
        showMessage(
          "You are signed in, but your student profile has not been created yet. Please contact the school administrator."
        );
      } else {
        showMessage("Welcome to Pearlshore Academy.");
      }
    } catch (error) {
      console.error("Pearlshore dashboard error:", error);
      showMessage(error.message || "Unable to load your dashboard. Please refresh and try again.", true);
    }
  }

  async function signOut() {
    if (!client) {
      redirectToLogin();
      return;
    }

    if (logoutBtn) logoutBtn.disabled = true;
    showMessage("Signing you out…");

    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      redirectToLogin();
    } catch (error) {
      console.error("Pearlshore sign-out error:", error);
      showMessage(error.message || "Sign out failed. Please try again.", true);
      if (logoutBtn) logoutBtn.disabled = false;
    }
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", signOut);
  }

  // The Zoom link is also supplied as an href in the dashboard HTML.
  // This fallback assigns it if the matching link element is present.
  const zoomLink = byId("zoomClassroomBtn");
  if (zoomLink) {
    zoomLink.href = "https://zoom.us/j/4722359643";
    zoomLink.target = "_blank";
    zoomLink.rel = "noopener noreferrer";
  }

  loadStudentDashboard();
})();
