
/* Pearlshore Academy Student Dashboard */

(() => {
  "use strict";

  const client = window.supabaseClient;

  const $ = (id) => document.getElementById(id);

  const nameEl = $("studentName");
  const emailEl = $("studentEmail");
  const classEl = $("studentClass");
  const messageEl = $("dashboardMessage");
  const logoutBtn = $("logoutBtn");

  function message(text) {
    if (messageEl) messageEl.textContent = text;
  }

  async function loadDashboard() {
    if (!client) {
      message("Supabase connection unavailable.");
      return;
    }

    message("Loading student dashboard...");

    try {
      const {
        data: { user },
        error: authError
      } = await client.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        window.location.replace("login.html");
        return;
      }

      const { data: profile, error } = await client
        .from("academy_student_profiles")
        .select("full_name, class_level")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (nameEl) {
        nameEl.textContent =
          profile?.full_name ||
          user.user_metadata?.full_name ||
          "Student";
      }

      if (emailEl) {
        emailEl.textContent = user.email || "";
      }

      if (classEl) {
        classEl.textContent =
          profile?.class_level || "Class not assigned";
      }

      message(
        profile
          ? "Welcome to Pearlshore Academy."
          : "Please contact the administrator to complete your student profile."
      );

    } catch (error) {
      console.error(error);
      message("Dashboard error: " + error.message);
    }
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      const { error } = await client.auth.signOut();

      if (error) {
        message(error.message);
        return;
      }

      window.location.replace("login.html");
    });
  }

  const zoom = $("zoomClassroomBtn");

  if (zoom) {
    zoom.href = "https://zoom.us/j/4722359643";
    zoom.target = "_blank";
    zoom.rel = "noopener noreferrer";
  }

  loadDashboard();
})();
