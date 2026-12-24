
/*
====================================================
 PEARLSHORE ACADEMY
 STUDENT LOGIN
====================================================
*/

(() => {
  "use strict";

  const supabaseClient = window.supabaseClient;

  if (!supabaseClient) {
    console.error("Supabase client is not initialized.");
    return;
  }

  document.addEventListener("DOMContentLoaded", () => {

    const loginForm =
      document.getElementById("loginForm");

    const emailInput =
      document.getElementById("email");

    const passwordInput =
      document.getElementById("password");

    const message =
      document.getElementById("loginMessage");

    const loginButton =
      document.getElementById("loginButton");

    function showMessage(text, type = "error") {
      if (!message) {
        alert(text);
        return;
      }

      message.textContent = text;
      message.style.color =
        type === "success" ? "green" : "red";
    }

    if (!loginForm || !emailInput || !passwordInput) {
      console.error("Login form elements are missing.");
      return;
    }

    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;

      if (!email || !password) {
        showMessage("Enter your email and password.");
        return;
      }

      if (loginButton) {
        loginButton.disabled = true;
        loginButton.textContent = "Signing in...";
      }

      showMessage("");

      try {
        const { data, error } =
          await supabaseClient.auth.signInWithPassword({
            email,
            password
          });

        if (error) {
          console.error("Login error:", error.message);

          if (
            error.message.toLowerCase().includes("invalid login")
          ) {
            showMessage(
              "Invalid email or password. Check your details or reset your password."
            );
          } else {
            showMessage(error.message);
          }

          return;
        }

        if (!data.user) {
          showMessage("Login could not be completed.");
          return;
        }

        // Confirm that the signed-in user has a student profile.
        const { data: profile, error: profileError } =
          await supabaseClient
            .from("academy_student_profiles")
            .select("user_id, full_name, class_level")
            .eq("user_id", data.user.id)
            .maybeSingle();

        if (profileError) {
          console.error("Profile check failed:", profileError);
          showMessage(
            "Login succeeded, but the student profile could not be loaded. Contact the school administrator."
          );
          return;
        }

        if (!profile) {
          showMessage(
            "Your student profile was not found. Contact the school administrator."
          );
          return;
        }

        // Verify the existing role without changing it.
        const { data: roleRecord, error: roleError } =
          await supabaseClient
            .from("user_roles")
            .select("role")
            .eq("user_id", data.user.id)
            .maybeSingle();

        if (roleError) {
          console.error("Role check failed:", roleError);
          showMessage(
            "Your account role could not be verified. Contact the administrator."
          );
          return;
        }

        if (!roleRecord || roleRecord.role !== "student") {
          showMessage(
            "This account does not have student access."
          );
          return;
        }

        showMessage("Login successful. Opening dashboard...", "success");

        window.location.replace("index.html");

      } catch (error) {
        console.error("Unexpected login error:", error);
        showMessage(
          "An unexpected error occurred. Please try again."
        );
      } finally {
        if (loginButton) {
          loginButton.disabled = false;
          loginButton.textContent = "Login";
        }
      }
    });
  });
})();
