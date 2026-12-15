
document.addEventListener("DOMContentLoaded", () => {
  const supabase = window.supabaseClient;

  const form = document.getElementById("adminResetPasswordForm");
  const passwordInput = document.getElementById("newPassword");
  const confirmInput = document.getElementById("confirmPassword");
  const message = document.getElementById("message");
  const submitButton = form?.querySelector('button[type="submit"]');

  if (!supabase) {
    console.error("Supabase client not initialized.");
    return;
  }

  if (!form || !passwordInput || !confirmInput || !message) {
    console.error("Admin password reset form elements are missing.");
    return;
  }

  function showMessage(text, color = "red") {
    message.textContent = text;
    message.style.color = color;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = passwordInput.value;
    const confirmPassword = confirmInput.value;

    if (password.length < 8) {
      showMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Passwords do not match.");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Updating Password...";
    showMessage("");

    try {
      // Confirm that a valid password recovery session exists.
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error(
          "Your password reset session is invalid or expired. Request a new reset link."
        );
      }

      // Verify the user's admin role in the database.
      const { data: isAdmin, error: roleError } =
        await supabase.rpc("is_current_user_admin");

      if (roleError) throw roleError;

      if (isAdmin !== true) {
        throw new Error("Administrator access is required.");
      }

      // Update authenticated user's password.
      const { error: updateError } =
        await supabase.auth.updateUser({
          password: password
        });

      if (updateError) throw updateError;

      showMessage(
        "Administrator password updated successfully. Redirecting to login...",
        "green"
      );

      form.reset();

      setTimeout(() => {
        window.location.replace("login.html");
      }, 2000);

    } catch (error) {
      console.error("Admin password reset error:", error);

      showMessage(
        error.message || "Unable to update password. Please try again."
      );

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Update Password";
    }
  });
});
