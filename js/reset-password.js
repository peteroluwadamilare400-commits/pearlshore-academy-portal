(() => {
  "use strict";

  const client = window.supabaseClient;
  const form = document.getElementById("resetForm");
  const passwordInput = document.getElementById("password");
  const submitButton = document.getElementById("submitButton");
  const message = document.getElementById("message");
  const loginLink = document.getElementById("loginLink");

  if (!form || !passwordInput || !submitButton || !message || !loginLink) return;

  let recoverySessionVerified = false;

  function showRecoveryForm() {
    recoverySessionVerified = true;
    form.hidden = false;
    message.textContent = "Recovery link verified. Choose a new password (at least 8 characters).";
  }

  function showInvalidRecoveryLink() {
    recoverySessionVerified = false;
    form.hidden = true;
    message.textContent = "This password recovery link is invalid or expired. Request a new link and try again.";
    loginLink.hidden = false;
  }

  async function verifyRecoverySession() {
    if (!client) {
      message.textContent = "Password recovery is unavailable. Please try again later.";
      return;
    }

    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const queryParams = new URLSearchParams(window.location.search);
    const recoveryRedirect = hashParams.get("type") === "recovery" || queryParams.has("code");
    const { data, error } = await client.auth.getSession();

    if (error || (data.session && !recoveryRedirect) || !data.session) {
      showInvalidRecoveryLink();
      return;
    }

    showRecoveryForm();
  }

  if (!client) {
    message.textContent = "Password recovery is unavailable. Please try again later.";
  } else {
    client.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) showRecoveryForm();
    });
    verifyRecoverySession().catch(() => showInvalidRecoveryLink());
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!recoverySessionVerified) {
      showInvalidRecoveryLink();
      return;
    }

    const password = passwordInput.value;
    if (password.length < 8) {
      message.textContent = "Choose a password with at least 8 characters.";
      passwordInput.focus();
      return;
    }

    submitButton.disabled = true;
    message.textContent = "Updating your password…";

    try {
      const { data, error: sessionError } = await client.auth.getSession();
      if (sessionError || !data.session) {
        showInvalidRecoveryLink();
        return;
      }

      const { error } = await client.auth.updateUser({ password });
      if (error) {
        message.textContent = "Could not update your password: " + error.message;
        return;
      }

      recoverySessionVerified = false;
      form.hidden = true;
      message.textContent = "Your password has been updated. You can now sign in with your new password.";
      loginLink.hidden = false;
    } catch {
      message.textContent = "Could not update your password. Please request a new recovery link and try again.";
    } finally {
      submitButton.disabled = false;
    }
  });
})();
