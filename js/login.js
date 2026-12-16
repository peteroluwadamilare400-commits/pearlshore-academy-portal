
/*
====================================================
 PEARLSHORE ACADEMY
 STUDENT LOGIN SYSTEM
====================================================
*/

(() => {
  "use strict";

  const SITE_URL =
    "https://pearlshore-academy-portal.netlify.app/practicals/";

  const LOGIN_URL = SITE_URL + "login.html";
  const DASHBOARD_URL = SITE_URL + "index.html";
  const RESET_URL = SITE_URL + "reset-password.html";

  // Supabase client
  const client = window.supabaseClient;

  if (!client) {
    console.error("Supabase client is not initialized.");
    return;
  }

  // Page elements
  const loginForm = document.getElementById("loginForm");
  const submitBtn = document.getElementById("submitBtn");
  const message = document.getElementById("message");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  const mainCard = document.querySelector(".card");

  // Display messages
  function showMessage(text, type = "error") {
    if (!message) return;

    message.textContent = text;
    message.style.display = "block";
    message.style.color =
      type === "success" ? "#15803d" : "#dc2626";
  }

  // Personalised greeting
  function updateGreeting() {
    if (!mainCard) return;

    const hour = new Date().getHours();

    let greeting = "Welcome to Pearlshore Academy";

    if (hour >= 5 && hour < 12) {
      greeting = "Good morning!";
    } else if (hour >= 12 && hour < 17) {
      greeting = "Good afternoon!";
    } else if (hour >= 17 && hour < 22) {
      greeting = "Good evening!";
    }

    let greetingElement =
      document.getElementById("studentGreeting");

    if (!greetingElement) {
      greetingElement = document.createElement("h2");
      greetingElement.id = "studentGreeting";

      mainCard.prepend(greetingElement);
    }

    greetingElement.textContent = greeting;
  }

  updateGreeting();

  // Check existing session
  async function checkSession() {
    const { data, error } = await client.auth.getSession();

    if (error) {
      console.error("Session check failed:", error.message);
      return;
    }

    if (data.session) {
      window.location.replace(DASHBOARD_URL);
    }
  }

  checkSession();

  // Student login
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const email = emailInput?.value.trim();
      const password = passwordInput?.value;

      if (!email || !password) {
        showMessage("Please enter your email and password.");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Signing in...";
      }

      if (message) {
        message.style.display = "none";
      }

      try {
        const { data, error } =
          await client.auth.signInWithPassword({
            email,
            password
          });

        if (error) throw error;

        if (!data.session) {
          throw new Error("Login session could not be established.");
        }

        showMessage(
          "Login successful. Welcome to Pearlshore Academy!",
          "success"
        );

        window.location.replace(DASHBOARD_URL);

      } catch (error) {
        showMessage(
          error.message || "Unable to sign in. Please try again."
        );

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Sign In";
        }
      }
    });
  }

  // Password recovery link
  const forgotPasswordLink =
    document.getElementById("forgotPasswordLink");

  if (forgotPasswordLink) {
    forgotPasswordLink.href =
      SITE_URL + "forgot-password.html";
  }

  console.info("Pearlshore Academy login initialized.");

})();
