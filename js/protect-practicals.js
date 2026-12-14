(async () => {
  const client = window.supabaseClient;
  if (!client) {
    location.replace("/login.html?error=config");
    return;
  }
  const {
    data: { session },
    error,
  } = await client.auth.getSession();
  if (error || !session) {
    location.replace(
      "/login.html?next=" +
        encodeURIComponent(location.pathname + location.search)
    );
    return;
  }
  // Session exists; the page can be viewed.
})();
