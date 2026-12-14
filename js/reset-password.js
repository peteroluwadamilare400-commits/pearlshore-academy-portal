(() => {
  "use strict";

  const SUPABASE_URL = "https://jilojjpubowilzhpvcsu.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";

  const form = document.getElementById("passwordForm");
  const passwordInput = document.getElementById("password");
  const confirmInput = document.getElementById("confirmPassword");
  const saveBtn = document.getElementById("saveBtn");
  const message = document.getElementById("message");
  const loginLink = document.getElementById("loginLink");

  const say = (text, kind = "") => {
    message.textContent = text;
    message.className = kind;
  };

  if (!window.supabase?.createClient) {
    say(
      "The sign-in service could not load. Check your internet connection and reload this page.",
      "error"
    );
    return;
  }

  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    }
  );

  let recoveryReady = false;

  const enablePasswordForm = () => {
    if (recoveryReady) return;
    recoveryReady = true;
    form.hidden = false;
    say(
      "Your reset link is verified. You can now choose a new password.",
      "success"
    );
  };

  // Supabase emits PASSWORD_RECOVERY after processing a valid recovery link.
  client.auth.onAuthStateChange((event, session) => {
    if (
      (event === "PASSWORD_RECOVERY" ||
        event === "SIGNED_IN" ||
        event === "INITIAL_SESSION") &&
      session
    ) {
      enablePasswordForm();
    }
  });

  // Also check the session in case it was established before this listener ran.
  client.auth
    .getSession()
    .then(({ data, error }) => {
      if (error) {
        say("Could not verify the reset link: " + error.message, "error");
        return;
      }
      if (data?.session) {
        enablePasswordForm();
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const detail =
        params.get("error_description") || hash.get("error_description");
      say(
        detail
          ? "This reset link could not be used: " + detail.replace(/\+/g, " ")
          : "No valid password-reset session was found. Open the newest reset link from your email, or request a new one.",
        "error"
      );
    })
    .catch((err) => {
      say(
        "Could not verify the reset link: " +
          (err?.message || "Please request a new link."),
        "error"
      );
    });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!recoveryReady) {
      say(
        "Please open a valid password-reset link from your email first.",
        "error"
      );
      return;
    }

    const password = passwordInput.value;
    const confirmation = confirmInput.value;

    if (password.length < 6) {
      say("Your password must contain at least 6 characters.", "error");
      passwordInput.focus();
      return;
    }
    if (password !== confirmation) {
      say("The passwords do not match. Please check both fields.", "error");
      confirmInput.focus();
      return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving…";

    try {
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;

      form.hidden = true;
      say(
        "Your password has been changed successfully. You can now return to login with your new password.",
        "success"
      );
      loginLink.hidden = false;
      passwordInput.value = "";
      confirmInput.value = "";
    } catch (err) {
      say(
        "Could not update your password: " +
          (err?.message || "Please try again with a fresh reset link."),
        "error"
      );
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Save new password";
    }
  });
})();
