
/* =========================================================
   PEARLSHORE ACADEMY
   PRACTICALS PAGE PROTECTION
   File: js/protect-practicals.js
   ========================================================= */

(() => {
  "use strict";

  // -------------------------------------------------------
  // 1. BLOCK COMMON DEVELOPER SHORTCUTS
  // -------------------------------------------------------

  const isAppleDevice =
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform || "");

  function blockDeveloperShortcuts(event) {
    const key = (event.key || "").toLowerCase();

    const primary = isAppleDevice
      ? event.metaKey
      : event.ctrlKey;

    const primaryAndShift = primary && event.shiftKey;

    const blocked =
      key === "f12" ||
      (primaryAndShift &&
        ["i", "j", "c"].includes(key)) ||
      (primary && ["u", "s"].includes(key));

    if (!blocked) return;

    event.preventDefault();
    event.stopPropagation();

    if (typeof event.stopImmediatePropagation === "function") {
      event.stopImmediatePropagation();
    }
  }

  document.addEventListener(
    "keydown",
    blockDeveloperShortcuts,
    true
  );


  // -------------------------------------------------------
  // 2. CONFIGURATION
  // -------------------------------------------------------

  const LOGIN_URL = "/practicals/login.html";

  const HOME_URL = "/practicals/";

  const PUBLIC_PRACTICALS_PATHS = [
    "/practicals/login.html",
    "/practicals/forgot-password.html",
    "/practicals/reset-password.html"
  ];

  const CURRENT_PATH =
    window.location.pathname.replace(/\/+$/, "") ||
    "/";


  // -------------------------------------------------------
  // 3. IDENTIFY PROTECTED PRACTICALS PAGES
  // -------------------------------------------------------

  function isPublicPage() {
    return PUBLIC_PRACTICALS_PATHS.includes(CURRENT_PATH);
  }

  if (isPublicPage()) {
    return;
  }


  // -------------------------------------------------------
  // 4. WAIT FOR SUPABASE CLIENT
  // -------------------------------------------------------

  function getClient() {
    return window.supabaseClient || null;
  }


  // -------------------------------------------------------
  // 5. REDIRECT UNAUTHENTICATED USERS
  // -------------------------------------------------------

  function redirectToLogin() {
    const returnTo =
      window.location.pathname +
      window.location.search;

    const destination =
      LOGIN_URL +
      "?redirect=" +
      encodeURIComponent(returnTo);

    window.location.replace(destination);
  }


  // -------------------------------------------------------
  // 6. VERIFY AUTHENTICATED SESSION
  // -------------------------------------------------------

  async function verifySession() {
    const client = getClient();

    if (!client) {
      console.error(
        "Pearlshore Academy: Supabase client not initialized."
      );

      document.body.style.display = "none";

      return;
    }

    try {
      const {
        data: { user },
        error
      } = await client.auth.getUser();

      if (error || !user) {
        redirectToLogin();
        return;
      }

      document.documentElement.dataset.authenticated = "true";

      document.dispatchEvent(
        new CustomEvent("pearlshore:authenticated", {
          detail: { user }
        })
      );

    } catch (error) {
      console.error(
        "Authentication verification failed:",
        error.message
      );

      redirectToLogin();
    }
  }


  // -------------------------------------------------------
  // 7. MONITOR AUTHENTICATION CHANGES
  // -------------------------------------------------------

  function monitorAuthentication() {
    const client = getClient();

    if (!client) return;

    client.auth.onAuthStateChange((event) => {
      if (
        event === "SIGNED_OUT" ||
        event === "USER_DELETED"
      ) {
        redirectToLogin();
      }
    });
  }


  // -------------------------------------------------------
  // 8. INITIALIZE PROTECTION
  // -------------------------------------------------------

  async function initializeProtection() {
    await verifySession();

    if (
      document.documentElement.dataset.authenticated === "true"
    ) {
      monitorAuthentication();
    }
  }

  initializeProtection();

})();

/* =========================================================
   END OF PEARLSHORE ACADEMY PAGE PROTECTION
   ========================================================= */
