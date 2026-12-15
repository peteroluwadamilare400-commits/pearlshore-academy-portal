
/* Pearlshore Academy - Forgot Password */
(() => {
  "use strict";

  const client = window.supabaseClient;
  const form = document.getElementById("resetForm");
  const emailInput = document.getElementById("email");
  const btn = document.getElementById("resetBtn");
  const msg = document.getElementById("message");

  const say = (text, kind = "") => {
    if (!msg) return;
    msg.textContent = text;
    msg.className = kind;
  };

  if (!client || !form || !emailInput || !btn || !msg) {
    say("Password reset service is unavailable. Reload the page.", "error");
    if (btn) btn.disabled = true;
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();

    if (!email) {
      say("Enter your Academy email address.", "error");
      return;
    }

    btn.disabled = true;
    btn.textContent = "Sending...";

    try {
      const redirectTo =
        `${window.location.origin}/practicals/reset-password.html`;

      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo
      });

      if (error) throw error;

      say(
        "If an account exists for this email, a password reset link will be sent. Check your inbox.",
        "success"
      );

    } catch (error) {
      say(
        error.message || "Unable to send reset link. Please try again.",
        "error"
      );
    } finally {
      btn.disabled = false;
      btn.textContent = "Send reset link";
    }
  });
})();
