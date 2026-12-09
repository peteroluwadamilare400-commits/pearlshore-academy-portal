(() => {
  "use strict";

  const client = window.supabaseClient;

  window.PearlshoreProtectedPage = {
    async requireSession(options = {}) {
      const authMessage = document.getElementById(options.authMessageId || "authMessage");
      const protectedContent = document.getElementById(options.protectedContentId || "pageContent");
      const accountStatus = document.getElementById(options.accountStatusId || "accountStatus");

      if (!client) {
        if (authMessage) authMessage.hidden = false;
        if (protectedContent) protectedContent.hidden = true;
        if (accountStatus) accountStatus.textContent = "Sign-in service is unavailable.";
        return false;
      }

      const { data, error } = await client.auth.getSession();
      if (error || !data.session) {
        if (authMessage) authMessage.hidden = false;
        if (protectedContent) protectedContent.hidden = true;
        if (accountStatus) accountStatus.textContent = "Sign-in required. Go to Login to continue.";
        return false;
      }

      if (authMessage) authMessage.hidden = true;
      if (protectedContent) protectedContent.hidden = false;
      if (accountStatus) accountStatus.textContent = `Signed in as ${data.session.user.email || "Pearlshore Academy user"}.`;
      return true;
    },

    bindSignOut(buttonId, loginUrl = "/login.html") {
      const button = document.getElementById(buttonId);
      if (!button) return;

      button.addEventListener("click", async () => {
        if (client) await client.auth.signOut();
        window.location.replace(loginUrl);
      });
    }
  };

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  if (document.getElementById("authMessage") && document.getElementById("pageContent")) {
    const updatePage = () => window.PearlshoreProtectedPage.requireSession();
    updatePage();
    if (client) client.auth.onAuthStateChange(updatePage);
    window.PearlshoreProtectedPage.bindSignOut("signOutBtn");
  }
})();
