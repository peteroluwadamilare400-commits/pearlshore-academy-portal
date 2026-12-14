(() => {
  "use strict";
  const SUPABASE_URL = "https://jilojjpubowilzhpvcsu.supabase.co";
  // Browser-safe publishable key for the same project. Never use service_role/secret keys here.
  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";
  const ADMIN_EMAIL = "peteroluwadamilare400@gmail.com";
  const $ = (id) => document.getElementById(id);
  const say = (id, text, kind = "") => {
    $(id).textContent = text;
    $(id).className = "message " + kind;
  };
  // Supabase can return recovery sessions through either an implicit-flow hash
  // (type=recovery) or a PKCE ?code=... callback.
  const recoveryMode = () => {
    const params = new URLSearchParams(location.search);
    return (
      location.hash.includes("type=recovery") ||
      params.get("type") === "recovery" ||
      params.has("code")
    );
  };
  if (!window.supabase?.createClient) {
    say(
      "loginMessage",
      "Supabase JavaScript library failed to load. Check internet access and reload.",
      "error"
    );
    return;
  }
  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    }
  );
  let user = null,
    exams = [],
    assignments = [];
  $("email").value = ADMIN_EMAIL;
  $("environmentMessage").textContent =
    "Project: " +
    new URL(SUPABASE_URL).host +
    " · Page: " +
    location.origin +
    (location.protocol === "file:"
      ? " · Local file mode: use a hosted HTTPS page for final browser testing."
      : "");
  function setRecoveryUI(on) {
    $("recoveryNotice").classList.toggle("hidden", !on);
    $("currentPasswordGroup").classList.toggle("hidden", on);
    $("password").required = !on;
    $("newPasswordGroup").classList.toggle("hidden", !on);
    $("newPassword").required = on;
    $("confirmPassword").required = on;
    $("loginBtn").classList.toggle("hidden", on);
    $("resetBtn").classList.toggle("hidden", on);
    $("savePasswordBtn").classList.toggle("hidden", !on);
    $("loginTitle").textContent = on
      ? "Set a new password"
      : "Administrator sign in";
  }
  let inRecovery = recoveryMode();
  setRecoveryUI(inRecovery);
  function addCell(tr, value) {
    const td = document.createElement("td");
    td.textContent = value == null ? "" : String(value);
    tr.appendChild(td);
    return td;
  }
  function date(v) {
    return v ? new Date(v).toLocaleString() : "—";
  }
  async function verifyAdmin() {
    const {
      data: { user: u },
      error: userErr,
    } = await client.auth.getUser();
    if (userErr) throw userErr;
    if (!u) throw new Error("No authenticated user was returned.");
    if ((u.email || "").toLowerCase() !== ADMIN_EMAIL)
      throw new Error(
        "Signed in with " +
          (u.email || "an unexpected account") +
          ". Sign out and use the registered administrator email."
      );
    // Check the actual user_roles row. RLS must permit an authenticated admin to read their own role,
    // or replace this check with a correctly deployed SECURITY DEFINER RPC.
    const { data: roleRows, error: roleError } = await client
      .from("user_roles")
      .select("role")
      .eq("user_id", u.id)
      .limit(1);
    if (roleError)
      throw new Error(
        "Password accepted, but administrator role verification could not read public.user_roles: " +
          roleError.message +
          ". Check the table's SELECT RLS policy or use a secure is_academy_admin() RPC."
      );
    if (!roleRows?.some((x) => x.role === "admin"))
      throw new Error(
        "Password accepted, but this signed-in user does not have the admin role in public.user_roles."
      );
    user = u;
    return true;
  }
  async function load() {
    say("dataMessage", "Loading dashboard data…");
    const [a, b] = await Promise.all([
      client
        .from("academy_exam_results")
        .select("*")
        .order("created_at", { ascending: false }),
      client
        .from("academy_assignment_submissions")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    if (a.error) throw new Error("Exam results: " + a.error.message);
    if (b.error) throw new Error("Assignment submissions: " + b.error.message);
    exams = a.data || [];
    assignments = b.data || [];
    $("examCount").textContent = exams.length;
    $("assignmentCount").textContent = assignments.length;
    $("reviewedCount").textContent = assignments.filter(
      (x) => x.status === "reviewed"
    ).length;
    const er = $("examRows");
    er.replaceChildren();
    if (!exams.length) {
      const tr = er.insertRow();
      const td = tr.insertCell();
      td.colSpan = 5;
      td.textContent = "No exam results yet.";
      returnAfterExam();
    } else
      exams.forEach((x) => {
        const tr = er.insertRow();
        addCell(tr, x.exam_title || x.title);
        addCell(tr, x.user_id);
        addCell(tr, (x.score ?? "") + " / " + (x.total_questions ?? ""));
        addCell(
          tr,
          x.percentage == null ? "" : Number(x.percentage).toFixed(2) + "%"
        );
        addCell(tr, date(x.created_at));
      });
    function returnAfterExam() {}
    const ar = $("assignmentRows");
    ar.replaceChildren();
    if (!assignments.length) {
      const tr = ar.insertRow();
      const td = tr.insertCell();
      td.colSpan = 5;
      td.textContent = "No assignment submissions yet.";
    }
    assignments.forEach((x) => {
      const tr = ar.insertRow();
      addCell(tr, (x.subject || "") + " — " + (x.title || ""));
      addCell(tr, x.user_id);
      addCell(tr, x.answer);
      addCell(tr, date(x.created_at));
      const td = tr.insertCell(),
        feedback = document.createElement("textarea"),
        status = document.createElement("select"),
        save = document.createElement("button");
      feedback.value = x.teacher_feedback || "";
      feedback.placeholder = "Teacher feedback";
      ["submitted", "reviewed", "returned"].forEach((v) => {
        const o = document.createElement("option");
        o.value = v;
        o.textContent = v;
        status.appendChild(o);
      });
      status.value = x.status || "submitted";
      save.textContent = "Save";
      save.type = "button";
      save.addEventListener("click", async () => {
        save.disabled = true;
        try {
          const { error } = await client
            .from("academy_assignment_submissions")
            .update({
              teacher_feedback: feedback.value,
              status: status.value,
              updated_at: new Date().toISOString(),
            })
            .eq("id", x.id);
          if (error) throw error;
          say("dataMessage", "Review saved.", "success");
          await load();
        } catch (e) {
          say("dataMessage", e.message, "error");
        } finally {
          save.disabled = false;
        }
      });
      td.append(feedback, status, save);
    });
    say("dataMessage", "Dashboard data loaded.", "success");
  }
  async function enterDashboard() {
    await verifyAdmin();
    $("loginPanel").classList.add("hidden");
    $("dashboard").classList.remove("hidden");
    $("signedInAs").textContent = "Signed in as " + user.email;
    try {
      await load();
    } catch (e) {
      say("dataMessage", e.message, "error");
    }
  }
  $("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("loginBtn");
    btn.disabled = true;
    btn.textContent = "Signing in…";
    const email = $("email").value.trim().toLowerCase(),
      password = $("password").value;
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        if (/invalid login credentials/i.test(error.message)) {
          throw new Error(
            "Supabase rejected this email/password pair before administrator-role verification. Check that this is the correct Supabase project and account. If the password was recently reset, request a fresh reset email, open the newest link, set the password on this page, then return here and sign in. If the reset link opens a different site, add this page URL to Supabase Authentication > URL Configuration > Redirect URLs."
          );
        }
        throw error;
      }
      if (!data.user) throw new Error("Supabase returned no user.");
      await enterDashboard();
    } catch (err) {
      say("loginMessage", err.message || "Sign-in failed.", "error");
    } finally {
      btn.disabled = false;
      btn.textContent = "Sign in";
    }
  });
  $("resetBtn").addEventListener("click", async () => {
    const email = $("email").value.trim().toLowerCase();
    if (!email) {
      say("loginMessage", "Enter your administrator email first.", "error");
      return;
    }
    // Return to this exact page without carrying stale query/hash parameters.
    const redirectTo =
      location.protocol === "file:"
        ? undefined
        : location.origin + "/practicals/admin-reset-password.html";
    try {
      const { error } = await client.auth.resetPasswordForEmail(
        email,
        redirectTo ? { redirectTo } : undefined
      );
      if (error) throw error;
      say(
        "loginMessage",
        "Password recovery email requested. Open the newest email on the same device/browser and follow its link. If prompted, set the new password on this page.",
        "success"
      );
    } catch (e) {
      say("loginMessage", "Reset request failed: " + e.message, "error");
    }
  });
  $("savePasswordBtn").addEventListener("click", async () => {
    const p = $("newPassword").value,
      c = $("confirmPassword").value;
    if (p.length < 8) {
      say("loginMessage", "Use at least 8 characters.", "error");
      return;
    }
    if (p !== c) {
      say("loginMessage", "The two passwords do not match.", "error");
      return;
    }
    const btn = $("savePasswordBtn");
    btn.disabled = true;
    try {
      const { error } = await client.auth.updateUser({ password: p });
      if (error) throw error;
      inRecovery = false;
      setRecoveryUI(false);
      $("password").value = "";
      $("newPassword").value = "";
      $("confirmPassword").value = "";
      history.replaceState(null, "", location.pathname + location.search);
      say(
        "loginMessage",
        "Password updated in this Supabase project. Now sign in using the new password.",
        "success"
      );
      await client.auth.signOut();
    } catch (e) {
      say("loginMessage", "Could not update password: " + e.message, "error");
    } finally {
      btn.disabled = false;
    }
  });
  $("refreshBtn").addEventListener("click", () =>
    load().catch((e) => say("dataMessage", e.message, "error"))
  );
  $("logoutBtn").addEventListener("click", async () => {
    await client.auth.signOut();
    user = null;
    $("dashboard").classList.add("hidden");
    $("loginPanel").classList.remove("hidden");
    say("loginMessage", "Signed out.", "success");
  });
  client.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      inRecovery = true;
      setRecoveryUI(true);
      say(
        "loginMessage",
        "Recovery link accepted. Set your new password below.",
        "success"
      );
    }
    if (!session && $("dashboard")) {
      $("dashboard").classList.add("hidden");
      $("loginPanel").classList.remove("hidden");
    }
  });
  client.auth
    .getSession()
    .then(async ({ data, error }) => {
      if (error) {
        say("loginMessage", "Session check: " + error.message, "error");
        return;
      }
      if (data.session && !inRecovery) {
        try {
          await enterDashboard();
        } catch (e) {
          await client.auth.signOut();
          say("loginMessage", e.message, "error");
        }
      }
    })
    .catch((e) => say("loginMessage", e.message, "error"));
})();
