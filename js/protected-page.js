(() => {
  "use strict";

  const client = window.supabaseClient;

  window.PearlshoreProtectedPage = {
    async requireSession(options = {}) {
      const authMessage = document.getElementById(options.authMessageId || "authMessage");
      const protectedContent = document.getElementById(options.protectedContentId || "pageContent");
      const accountStatus = document.getElementById(options.accountStatusId);
      const loginUrl = options.loginUrl || "/login.html";

      if (!client) {
        if (authMessage) authMessage.hidden = false;
        if (protectedContent) protectedContent.hidden = true;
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
      if (accountStatus) accountStatus.textContent = data.session.user.email || "Signed in";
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
})();
