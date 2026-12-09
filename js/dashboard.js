(() => {
  "use strict";

  const client = window.supabaseClient;
  const $ = (id) => document.getElementById(id);
  const nameEl = $("studentName");
  const emailEl = $("studentEmail");
  const classEl = $("studentClass");
  const messageEl = $("dashboardMessage");
  const contentEl = $("dashboardContent");
  const logoutBtn = $("logoutBtn");

  function message(text) {
    if (messageEl) messageEl.textContent = text;
  }

  async function loadDashboard() {
    if (!client) {
      message("Supabase connection unavailable. Refresh the page or check your internet connection.");
      return;
    }

    message("Verifying your sign-in…");

    try {
      const { data: { user }, error: authError } = await client.auth.getUser();
      if (authError) throw authError;

      if (!user) {
        window.location.replace("../login.html");
        return;
      }

      if (contentEl) contentEl.hidden = false;
      message("Loading your student profile…");

      const { data: profile, error } = await client
        .from("academy_student_profiles")
        .select("full_name, class_level")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (nameEl) nameEl.textContent = profile?.full_name || user.user_metadata?.full_name || "Student";
      if (emailEl) emailEl.textContent = user.email || "";
      if (classEl) classEl.textContent = profile?.class_level || "Class not assigned";

      message(profile
        ? "Welcome to Pearlshore Academy."
        : "Please contact the administrator to complete your student profile.");
    } catch (error) {
      console.error(error);
      message("Dashboard error: " + (error.message || "Unable to load the dashboard."));
    }
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      if (!client) {
        message("Supabase connection unavailable.");
        return;
      }
      const { error } = await client.auth.signOut();
      if (error) {
        message(error.message);
        return;
      }
      window.location.replace("../login.html");
    });
  }

  loadDashboard();
})();
