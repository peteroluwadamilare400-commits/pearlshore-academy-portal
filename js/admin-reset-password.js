(() => {
  "use strict";
  const SUPABASE_URL = "https://jilojjpubowilzhpvcsu.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";
  const $ = (id) => document.getElementById(id);
  const say = (text, kind = "") => {
    $("message").textContent = text;
    $("message").className = "message " + kind;
  };
  if (!window.supabase?.createClient) {
    $("waiting").textContent =
      "Supabase could not load. Check your internet connection and reload this page.";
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
  let recoveryAccepted = false;
  let finished = false;

  function showForm() {
    recoveryAccepted = true;
    $("waiting").classList.add("hidden");
    $("resetForm").classList.remove("hidden");
    say("Recovery link accepted. Enter your new password.", "success");
  }
  function showLinkError(message) {
    $("waiting").classList.add("hidden");
    $("resetForm").classList.add("hidden");
    say(message, "error");
    $("backLink").classList.remove("hidden");
  }

  client.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY" && session) showForm();
  });

  // Supabase JS detects and exchanges the recovery token/code in the URL.
  client.auth
    .getSession()
    .then(({ data, error }) => {
      if (error) {
        showLinkError(
          "Could not validate the recovery link: " +
            error.message +
            ". Request a new recovery email and open its newest link."
        );
        return;
      }
      if (data.session) {
        showForm();
        return;
      }
      // Allow the PASSWORD_RECOVERY event a moment to arrive before declaring the link invalid.
      setTimeout(() => {
        if (!recoveryAccepted) {
          showLinkError(
            "No active password-recovery session was found. The link may have expired, already been used, or failed to return a recovery token. Request a fresh email and open the newest link."
          );
        }
      }, 1200);
    })
    .catch((error) => showLinkError("Recovery check failed: " + error.message));

  $("resetForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!recoveryAccepted || finished) return;
    const password = $("newPassword").value;
    const confirm = $("confirmPassword").value;
    if (password.length < 8) {
      say("Use at least 8 characters for the new password.", "error");
      return;
    }
    if (password !== confirm) {
      say("The two passwords do not match.", "error");
      return;
    }

    const button = $("saveButton");
    button.disabled = true;
    button.textContent = "Saving…";
    try {
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;
      finished = true;
      $("resetForm").classList.add("hidden");
      say(
        "Your password has been updated successfully. Return to the administrator login page and sign in with your new password.",
        "success"
      );
      $("backLink").classList.remove("hidden");
      await client.auth.signOut();
    } catch (error) {
      say(
        "Could not update the password: " +
          error.message +
          ". If the recovery link has expired, request a new one.",
        "error"
      );
      button.disabled = false;
      button.textContent = "Save new password";
    }
  });
})();
