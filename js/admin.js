(async () => {
  const c = window.supabaseClient,
    status = document.getElementById("status");
  const {
    data: { session },
  } = await c.auth.getSession();
  if (!session) {
    location.replace("/login.html");
    return;
  }
  const { data, isAdminError } = await c.rpc("is_current_user_admin");
  if (isAdminError || data !== true) {
    status.textContent = "Access denied. This account is not an administrator.";
    return;
  }
  status.textContent =
    "Administrator access verified for " + session.user.email + ".";
  document.getElementById("logout").onclick = async () => {
    await c.auth.signOut();
    location.replace("/login.html");
  };
})();
