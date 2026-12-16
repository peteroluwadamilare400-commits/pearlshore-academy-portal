
/* ============================================================
   PEARLSHORE ACADEMY
   SHARED SUPABASE CLIENT
   File: js/supabase.js
   ============================================================ */

(() => {
  "use strict";

  // ----------------------------------------------------------
  // 1. SUPABASE PROJECT CONFIGURATION
  // ----------------------------------------------------------

  const SUPABASE_URL =
    "https://jilojjpubowilzhpvcsu.supabase.co";

  // Browser-safe publishable key.
  // NEVER put a service_role or secret key here.

  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";


  // ----------------------------------------------------------
  // 2. CHECK EXISTING CLIENT
  // ----------------------------------------------------------

  if (window.supabaseClient) {
    console.info(
      "Pearlshore Academy: Supabase client already initialized."
    );
    return;
  }


  // ----------------------------------------------------------
  // 3. CHECK SUPABASE LIBRARY
  // ----------------------------------------------------------

  if (
    !window.supabase ||
    typeof window.supabase.createClient !== "function"
  ) {
    console.error(
      "Pearlshore Academy: Supabase JavaScript library failed to load."
    );
    return;
  }


  // ----------------------------------------------------------
  // 4. INITIALIZE SUPABASE CLIENT
  // ----------------------------------------------------------

  try {

    const client = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: "pkce"
        },

        global: {
          headers: {
            "X-Client-Info": "pearlshore-academy-web"
          }
        }
      }
    );


    // --------------------------------------------------------
    // 5. EXPOSE SHARED CLIENT
    // --------------------------------------------------------

    window.supabaseClient = client;


    // --------------------------------------------------------
    // 6. INITIALIZATION STATUS
    // --------------------------------------------------------

    window.dispatchEvent(
      new CustomEvent("pearlshore:supabase-ready", {
        detail: {
          initialized: true
        }
      })
    );

    console.info(
      "Pearlshore Academy: Supabase initialized successfully."
    );

  } catch (error) {

    console.error(
      "Pearlshore Academy: Supabase initialization failed:",
      error.message
    );

  }

})();

/* ============================================================
   END OF PEARLSHORE ACADEMY SUPABASE CONFIGURATION
   ============================================================ */
