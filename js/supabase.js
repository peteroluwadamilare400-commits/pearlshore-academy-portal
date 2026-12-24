
/*
====================================================
 PEARLSHORE ACADEMY
 SHARED SUPABASE CLIENT
====================================================
*/

(() => {
  "use strict";

  const SUPABASE_URL =
    "https://jilojjpubowilzhpvcsu.supabase.co";

  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";

  if (!window.supabase?.createClient) {
    console.error(
      "Supabase library failed to load. Check the CDN script."
    );
    return;
  }

  if (window.supabaseClient) {
    return;
  }

  window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: "pkce"
      }
    }
  );

  console.log("Pearlshore Supabase initialized.");
})();
