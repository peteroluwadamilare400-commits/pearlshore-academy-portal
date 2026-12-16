
/*
====================================================
 PEARLSHORE ACADEMY
 SUPABASE CLIENT CONFIGURATION
====================================================
*/

(() => {
  "use strict";

  // Supabase project configuration
  const SUPABASE_URL =
    "https://jilojjpubowilzhpvcsu.supabase.co";

  // Insert your actual Supabase Publishable Key
  const SUPABASE_PUBLISHABLE_KEY =
    "YOUR_SUPABASE_PUBLISHABLE_KEY";

  // Official Pearlshore Academy site URL
  const SITE_URL =
    "https://pearlshore-academy-portal.netlify.app/practicals/";

  // Prevent duplicate initialization
  if (window.supabaseClient) {
    console.info("Supabase client already initialized.");
    return;
  }

  // Check Supabase CDN
  if (!window.supabase || !window.supabase.createClient) {
    console.error(
      "Supabase library missing. Load Supabase CDN first."
    );
    return;
  }

  // Validate configuration
  if (
    !SUPABASE_PUBLISHABLE_KEY ||
    SUPABASE_PUBLISHABLE_KEY === "YOUR_SUPABASE_PUBLISHABLE_KEY"
  ) {
    console.error("Supabase Publishable Key is missing.");
    return;
  }

  try {
    // Initialize Supabase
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

    // Global website configuration
    window.PEARLSHORE_SITE_URL = SITE_URL;

    console.info(
      "Pearlshore Academy Supabase initialized successfully."
    );

  } catch (error) {
    console.error(
      "Supabase initialization failed:",
      error.message
    );
  }
})();
