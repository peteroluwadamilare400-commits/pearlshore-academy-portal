(() => {
  "use strict";
  const SUPABASE_URL = "https://jilojjpubowilzhpvcsu.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";
  const msg = document.getElementById("message");
  const btn = document.getElementById("resetBtn");
  const say = (text, kind = "") => {
    msg.textContent = text;
    msg.className = kind;
  };
  if (!window.supabase?.createClient) {
    say(
      "The sign-in service could not load. Check your internet connection and reload this page.",
      "error"
    );
    btn.disabled = true;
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
  document.getElementById("resetForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    if (!email) {
      say("Enter your Academy email address.", "error");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Sending...";
    try {
      // Send the email link to the separate page that accepts the new password.
      // Keep the path relative so this also works when hosted in a subfolder.
      const redirectTo =
        location.protocol === "file:"
          ? undefined
          : new URL("reset-password.html", window.location.href).href;
      const { error } = await client.auth.resetPasswordForEmail(
        email,
        redirectTo ? { redirectTo } : undefined
      );
      if (error) throw error;
      say(
        "Password reset link sent. Check your inbox for the newest email from Pearlshore Academy.",
        "success"
      );
    } catch (err) {
      say(
        "Could not send reset link: " + (err?.message || "Please try again."),
        "error"
      );
    } finally {
      btn.disabled = false;
      btn.textContent = "Send reset link";
    }
  });
})();
