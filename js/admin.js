(() => {
  "use strict";

  const client = window.supabaseClient;
  const status = document.getElementById("status");
  const logout = document.getElementById("logout");

  if (!status) return;

  async function initialize() {
    if (!client) {
      status.textContent = "Supabase connection unavailable. Refresh the page or check your internet connection.";
      return;
    }

    const { data: { session }, error: sessionError } = await client.auth.getSession();
    if (sessionError) {
      status.textContent = "Could not verify this session: " + sessionError.message;
      return;
    }

    if (!session) {
      window.location.replace("../login.html");
      return;
    }

    const { data, error } = await client.rpc("is_current_user_admin");
    if (error) {
      status.textContent = "Could not verify administrator access: " + error.message;
      return;
    }

    if (data !== true) {
      status.textContent = "Access denied. This account is not an administrator.";
      return;
    }

    status.textContent = "Administrator access verified for " + (session.user.email || "the current account") + ".";

    if (logout) {
      logout.addEventListener("click", async () => {
        const { error: signOutError } = await client.auth.signOut();
        if (signOutError) {
          status.textContent = "Could not sign out: " + signOutError.message;
          return;
        }
        window.location.replace("../login.html");
      });
    }
  }

  initialize().catch((error) => {
    console.error(error);
    status.textContent = "Administrator verification failed.";
  });
})();
