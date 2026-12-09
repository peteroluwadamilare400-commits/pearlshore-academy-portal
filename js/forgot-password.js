(() => {
  "use strict";

  const client = window.supabaseClient;
  const forgotForm = document.getElementById("forgotForm");
  const message = document.getElementById("message");

  if (!forgotForm || !message) return;

  forgotForm.addEventListener("submit", async (event) => {
    event.preventEvent?.();
    event.preventDefault();

    const email = document.getElementById("email")?.value.trim();

    if (!client) {
      message.textContent = "Password recovery is unavailable.";
      return;
    }

    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: new URL("reset-password.html", window.location.href).href
    });

    message.textContent = error
      ? "Could not send recovery email: " + error.message
      : "If this account exists, a recovery email has been sent.";
  });
})();
