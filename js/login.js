(() => {
  "use strict";

  const client = window.supabaseClient;
  const form = document.getElementById("loginForm");
  const message = document.getElementById("message");

  if (!form || !message) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!client) {
      message.textContent = "Sign-in service is unavailable.";
      return;
    }

    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;

    message.textContent = "Signing in…";
    const { data, error } = await client.auth.signInWithPassword({ email, password });

    if (error) {
      message.textContent = error.message;
      return;
    }

    if (data.session) window.location.replace("practicals/index.html");
  });
})();
