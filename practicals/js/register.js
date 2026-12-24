
"use strict";

(() => {
  const client = window.supabaseClient;

  if (!client) {
    console.error("Supabase client is not initialized.");
    return;
  }

  const form = document.getElementById("registerForm");
  const message = document.getElementById("message");
  const button = document.getElementById("registerButton");

  const allowedClasses = [
    "JSS1", "JSS2", "JSS3",
    "SSS1", "SSS2", "SSS3"
  ];

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "#b42318" : "#176b3a";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullName =
      document.getElementById("fullName").value.trim();

    const email =
      document.getElementById("registerEmail").value.trim().toLowerCase();

    const password =
      document.getElementById("registerPassword").value;

    const confirmPassword =
      document.getElementById("confirmPassword").value;

    const classLevel =
      document.getElementById("registerClass").value;

    if (fullName.length < 2) {
      showMessage("Please enter your full name.", true);
      return;
    }

    if (!allowedClasses.includes(classLevel)) {
      showMessage("Please select a valid class.", true);
      return;
    }

    if (password.length < 8) {
      showMessage("Password must contain at least 8 characters.", true);
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Passwords do not match.", true);
      return;
    }

    button.disabled = true;
    button.textContent = "Creating account...";

    try {
      const loginURL = new URL(
        "login.html",
        window.location.href
      ).href;

      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: loginURL,
          data: {
            full_name: fullName,
            class_level: classLevel
          }
        }
      });

      if (error) throw error;

      if (data.user?.identities?.length === 0) {
        showMessage(
          "This email may already be registered. Please sign in or use another email.",
          true
        );
        return;
      }

      if (data.session) {
        showMessage("Account created successfully. Redirecting...");

        window.location.replace("index.html");
        return;
      }

      showMessage(
        "Registration successful! Check your email and confirm your account. Then return to the login page to sign in."
      );

      form.reset();

    } catch (error) {
      console.error("Registration error:", error);

      showMessage(
        error.message || "Registration failed. Please try again.",
        true
      );

    } finally {
      button.disabled = false;
      button.textContent = "Create Student Account";
    }
  });
})();
