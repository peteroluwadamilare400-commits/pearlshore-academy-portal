// Browser-safe Supabase configuration for the Pearlshore Academy portal.
// Never store service_role or secret keys in browser code.
window.SUPABASE_URL = "https://jilojjpubowilzhpvcsu.supabase.co";
window.SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";

if (!window.supabase || typeof window.supabase.createClient !== "function") {
  console.error("Supabase library failed to load.");
  window.supabaseClient = null;
} else {
  window.supabaseClient = window.supabase.createClient(
    window.SUPABASE_URL,
    window.SUPABASE_PUBLISHABLE_KEY
  );
}
