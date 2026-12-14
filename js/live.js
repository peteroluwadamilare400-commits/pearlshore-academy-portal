const SUPABASE_URL = "https://jilojjpubowilzhpvcsu.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";
const authMessage = document.getElementById("authMessage");
const pageContent = document.getElementById("pageContent");
const accountStatus = document.getElementById("accountStatus");
document.getElementById("year").textContent = new Date().getFullYear();

if (!window.supabase) {
  authMessage.style.display = "block";
  authMessage.innerHTML =
    "<strong>Connection unavailable</strong><p>The Supabase library could not load. Check your internet connection and refresh.</p>";
} else {
  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );
  async function checkSession() {
    const { data, error } = await client.auth.getSession();
    if (error || !data.session) {
      authMessage.style.display = "block";
      pageContent.style.display = "none";
      return;
    }
    pageContent.style.display = "block";
    authMessage.style.display = "none";
    const user = data.session.user;
    let label = "Signed in";
    const { data: roleRow, error: roleError } = await client
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!roleError && roleRow?.role) label += " • " + roleRow.role;
    accountStatus.textContent =
      label + " as " + (user.email || "Pearlshore Academy user");
  }
  document.getElementById("signOutBtn").addEventListener("click", async () => {
    const { error } = await client.auth.signOut();
    if (error) {
      accountStatus.textContent = "Unable to sign out. Please try again.";
      return;
    }
    window.location.href = "/practicals/login.html";
  });
  checkSession();
  client.auth.onAuthStateChange(() => checkSession());
}
