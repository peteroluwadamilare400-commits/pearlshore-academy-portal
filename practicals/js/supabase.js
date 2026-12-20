
/*
====================================================
 PEARLSHORE ACADEMY
 SUPABASE CLIENT CONFIGURATION
====================================================
*/

(() => {
  "use strict";

  // Supabase project URL
  const SUPABASE_URL =
    "https://jilojjpubowilzhpvcsu.supabase.co";

  // INSERT YOUR REAL SUPABASE PUBLISHABLE KEY HERE
  const SUPABASE_PUBLISHABLE_KEY =
    sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N;

  // Official Pearlshore Academy website
  const SITE_URL =
    "https://pearlshore-academy-portal.netlify.app/practicals/";

  // Prevent duplicate initialization
  if (window.supabaseClient) {
    console.info("Supabase already initialized.");
    return;
  }

  // Check Supabase CDN
  if (
    !window.supabase ||
    typeof window.supabase.createClient !== "function"
  ) {
    console.error(
      "ERROR: Supabase CDN is not loaded."
    );
    return;
  }

  // Validate configuration
  if (
    !SUPABASE_PUBLISHABLE_KEY ||
    SUPABASE_PUBLISHABLE_KEY ===
      sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N
  ) {
    console.error(
      "ERROR: Supabase Publishable Key is missing."
    );
    return;
  }

  try {

    // Initialize Supabase client
    window.supabaseClient =
      window.supabase.createClient(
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

    // Global website configuration
    window.PEARLSHORE_SITE_URL = https://pearlshore-academy-portal-2027.netlify.app/practicals/;

    console.info(
      "Pearlshore Academy Supabase initialized successfully."
    );

  } catch (error) {

    console.error(
      "Supabase initialization failed:",
      error
    );

  }

})();
