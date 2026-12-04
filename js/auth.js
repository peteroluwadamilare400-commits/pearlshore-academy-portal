const client = window.supabaseClient;

export async function getStudentProfile() {
  if (!client) {
    throw new Error("Supabase client is not initialized.");
  }

  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError) throw new Error(authError.message);
  if (!user) throw new Error("You must be signed in to load your profile.");

  const { data: profile, error } = await client
    .from("academy_student_profiles")
    .select("full_name, class_level")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw new Error("Could not load profile: " + error.message);

  return {
    fullName: profile?.full_name || user.user_metadata?.full_name || "",
    classLevel: profile?.class_level || null,
    profileExists: Boolean(profile)
  };
}
