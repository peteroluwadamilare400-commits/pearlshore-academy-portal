const client = window.supabaseClient;
const messageEl = document.getElementById("message");
const showMessage = (message, isError = true) => {
  if (!messageEl) return;
  messageEl.textContent = message;
  messageEl.style.color = isError ? "#b42318" : "#067647";
};

function safeNextPath() {
  const requested = new URLSearchParams(location.search).get("next");
  return requested && requested.startsWith("/") && !requested.startsWith("//")
    ? requested : "/practicals/";
}

document.getElementById("loginForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  showMessage("Signing in…", false);
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return showMessage(error.message);
  location.replace(safeNextPath());
});

document.getElementById("signupForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  if (password.length < 8) return showMessage("Use a password with at least 8 characters.");
  showMessage("Creating your student account…", false);
  const { data, error } = await client.auth.signUp({
    email, password,
    options: { emailRedirectTo: location.origin + "/login.html" }
  });
  if (error) return showMessage(error.message);
  showMessage(
    data.session ? "Account created. You can now sign in." :
    "Registration received. Check your email to confirm your account.",
    false
  );
});

document.getElementById("resetForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.getElementById("email").value.trim();
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: location.origin + "/update-password.html"
  });
  showMessage(error ? error.message : "If the account exists, a reset link has been sent.", !error);
});

document.getElementById("updatePasswordForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.getElementById("password").value;
  if (password.length < 8) return showMessage("Use a password with at least 8 characters.");
  const { error } = await client.auth.updateUser({ password });
  if (error) return showMessage(error.message);
  showMessage("Password updated. You can now sign in.", false);
  setTimeout(() => location.replace("/login.html"), 1200);
});
