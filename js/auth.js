
// ============================================================
// PEARLSHORE ACADEMY
// AUTHENTICATION & STUDENT PROFILE MANAGEMENT
// File: js/auth.js
// ============================================================

const client = window.supabaseClient;

// ============================================================
// 1. CHECK SUPABASE INITIALIZATION
// ============================================================

function getSupabaseClient() {
  if (!client) {
    throw new Error(
      "Supabase client is not initialized. Check js/supabase.js."
    );
  }

  return client;
}


// ============================================================
// 2. GET CURRENT AUTHENTICATED USER
// ============================================================

export async function getCurrentUser() {
  const supabase = getSupabaseClient();

  const { data: { user }, error } =
    await supabase.auth.getUser();

  if (error) {
    throw new Error(error.message);
  }

  return user || null;
}


// ============================================================
// 3. GET STUDENT PROFILE
// ============================================================

export async function getStudentProfile() {
  const supabase = getSupabaseClient();

  const user = await getCurrentUser();

  if (!user) {
    throw new Error(
      "You must be signed in to load your profile."
    );
  }

  const { data: profile, error } = await supabase
    .from("academy_student_profiles")
    .select("full_name, class_level")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(
      "Could not load profile: " + error.message
    );
  }

  return {
    id: user.id,
    email: user.email || "",
    fullName:
      profile?.full_name ||
      user.user_metadata?.full_name ||
      "",
    classLevel: profile?.class_level || null,
    profileExists: Boolean(profile)
  };
}


// ============================================================
// 4. CHECK AUTHENTICATION SESSION
// ============================================================

export async function checkSession() {
  const supabase = getSupabaseClient();

  const { data: { session }, error } =
    await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  return session || null;
}


// ============================================================
// 5. REQUIRE AUTHENTICATED USER
// ============================================================

export async function requireAuth(
  redirectTo = "/practicals/login.html"
) {
  const user = await getCurrentUser();

  if (!user) {
    window.location.replace(redirectTo);
    return null;
  }

  return user;
}


// ============================================================
// 6. CHECK ACADEMY ADMIN ROLE
// ============================================================

export async function isAcademyAdmin() {
  const supabase = getSupabaseClient();

  const user = await getCurrentUser();

  if (!user) return false;

  const { data, error } = await supabase.rpc(
    "is_academy_admin"
  );

  if (error) {
    console.error("Admin verification failed:", error.message);
    return false;
  }

  return data === true;
}


// ============================================================
// 7. REQUIRE ADMIN ACCESS
// ============================================================

export async function requireAdmin(
  redirectTo = "/practicals/login.html"
) {
  const user = await requireAuth(redirectTo);

  if (!user) return null;

  const admin = await isAcademyAdmin();

  if (!admin) {
    window.location.replace("/practicals/");
    return null;
  }

  return user;
}


// ============================================================
// 8. STUDENT PROFILE VALIDATION
// ============================================================

export async function requireStudent(
  redirectTo = "/practicals/login.html"
) {
  const user = await requireAuth(redirectTo);

  if (!user) return null;

  const profile = await getStudentProfile();

  if (!profile.profileExists) {
    throw new Error(
      "Your student profile has not been created. Contact the academy administrator."
    );
  }

  if (!profile.classLevel) {
    throw new Error(
      "Your class information is missing. Contact the academy administrator."
    );
  }

  return profile;
}


// ============================================================
// 9. SIGN IN
// ============================================================

export async function signIn(email, password) {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}


// ============================================================
// 10. SIGN OUT
// ============================================================

export async function signOut(
  redirectTo = "/practicals/login.html"
) {
  const supabase = getSupabaseClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }

  window.location.replace(redirectTo);
}


// ============================================================
// 11. PASSWORD RESET REQUEST
// ============================================================

export async function requestPasswordReset(email) {
  const supabase = getSupabaseClient();

  const redirectTo =
    window.location.origin +
    "/practicals/reset-password.html";

  const { data, error } = await supabase.auth.resetPasswordForEmail(
    email.trim(),
    { redirectTo }
  );

  if (error) {
    throw new Error(error.message);
  }

  return data;
}


// ============================================================
// 12. AUTHENTICATION STATE LISTENER
// ============================================================

export function onAuthStateChange(callback) {
  const supabase = getSupabaseClient();

  return supabase.auth.onAuthStateChange(
    (event, session) => {
      if (typeof callback === "function") {
        callback(event, session);
      }
    }
  );
}


// ============================================================
// 13. AUTOMATIC SESSION EXPIRY HANDLING
// ============================================================

export async function protectPage() {
  try {
    const user = await requireAuth();

    return Boolean(user);
  } catch (error) {
    console.error("Page protection error:", error.message);
    return false;
  }
}


// ============================================================
// END OF PEARLSHORE ACADEMY AUTH MODULE
// ============================================================
