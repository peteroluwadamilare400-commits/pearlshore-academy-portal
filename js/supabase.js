/* Shared Supabase client for pages that use window.supabaseClient. */
(() => {
  "use strict";
  const URL = "https://jilojjpubowilzhpvcsu.supabase.co";
  const PUBLISHABLE_KEY = "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";
  if (!window.supabase?.createClient) {
    console.error("Supabase JavaScript library did not load.");
    return;
  }
  if (!window.supabaseClient) {
    window.supabaseClient = window.supabase.createClient(URL, PUBLISHABLE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  }
})();
