
/*
========================================================
 PEARLSHORE ACADEMY
 ADMINISTRATOR DASHBOARD
 Supabase + Netlify
========================================================
*/

(() => {
  "use strict";

  const SITE_URL =
    "https://pearlshore-academy-portal.netlify.app/practicals/";

  const LOGIN_URL = SITE_URL + "login.html";

  const db = window.supabaseClient;

  if (!db) {
    console.error("Supabase client is not initialized.");
    return;
  }

  const $ = (id) => document.getElementById(id);

  const elements = {
    adminName: $("adminName"),
    adminEmail: $("adminEmail"),
    dashboardMessage: $("dashboardMessage"),
    studentTable: $("studentTable"),
    liveClassTable: $("liveClassTable"),
    studentCount: $("studentCount"),
    assignmentCount: $("assignmentCount"),
    resultCount: $("resultCount"),
    liveClassCount: $("liveClassCount"),
    refreshBtn: $("refreshBtn"),
    logoutBtn: $("logoutBtn"),
    searchStudent: $("searchStudent"),
    studentMessage: $("studentMessage")
  };

  let currentUser = null;
  let students = [];

  function notify(message, type = "info") {
    const box = elements.dashboardMessage;
    if (!box) return;

    box.textContent = message;
    box.dataset.type = type;
    box.hidden = false;
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? escapeHTML(value)
      : date.toLocaleDateString();
  }

  async function requireAdmin() {
    const { data, error } = await db.auth.getSession();

    if (error || !data.session) {
      window.location.replace(LOGIN_URL);
      return false;
    }

    currentUser = data.session.user;

    // Verify administrator role using the existing
    // Supabase security function.
    const { data: allowed, error: roleError } =
      await db.rpc("is_academy_admin");

    if (roleError || allowed !== true) {
      document.body.innerHTML = `
        <main style="padding:40px;text-align:center;font-family:Arial">
          <h2>Administrator access required</h2>
          <p>Your account does not have administrator permission.</p>
          <a href="${LOGIN_URL}">Return to login</a>
        </main>
      `;
      return false;
    }

    if (elements.adminEmail) {
      elements.adminEmail.textContent = currentUser.email;
    }

    await loadAdminProfile();

    return true;
  }

  async function loadAdminProfile() {
    if (elements.adminName) {
      elements.adminName.textContent = "Administrator";
    }

    const { data } = await db
      .from("academy_student_profiles")
      .select("full_name")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (data?.full_name && elements.adminName) {
      elements.adminName.textContent = data.full_name;
    }
  }

  async function loadStudents() {
    const { data, error } = await db
      .from("academy_student_profiles")
      .select("user_id, full_name, class_level")
      .order("full_name");

    if (error) throw error;

    students = data || [];

    if (elements.studentCount) {
      elements.studentCount.textContent = students.length;
    }

    renderStudents(students);
  }

  function renderStudents(list) {
    const table = elements.studentTable;
    if (!table) return;

    if (!list.length) {
      table.innerHTML =
        `<tr><td colspan="4">No student profiles found.</td></tr>`;
      return;
    }

    table.innerHTML = list.map(student => `
      <tr>
        <td>${escapeHTML(student.full_name)}</td>
        <td>${escapeHTML(student.class_level)}</td>
        <td>${escapeHTML(student.user_id)}</td>
        <td>
          <button type="button"
            class="edit-student"
            data-user-id="${escapeHTML(student.user_id)}">
            Edit
          </button>
        </td>
      </tr>
    `).join("");
  }

  async function loadStatistics() {
    const tasks = [
      ["academy_assignments", elements.assignmentCount],
      ["academy_exam_results", elements.resultCount],
      ["academy_live_classes", elements.liveClassCount]
    ];

    for (const [table, target] of tasks) {
      if (!target) continue;

      const { count, error } = await db
        .from(table)
        .select("*", { count: "exact", head: true });

      if (error) {
        console.warn(`Could not load ${table}:`, error.message);
        target.textContent = "—";
      } else {
        target.textContent = count ?? 0;
      }
    }
  }

  async function loadLiveClasses() {
    const table = elements.liveClassTable;
    if (!table) return;

    const { data, error } = await db
      .from("academy_live_classes")
      .select("id, title, subject, class_level, date, start_time, end_time, platform, is_published")
      .order("date", { ascending: false });

    if (error) throw error;

    if (!data?.length) {
      table.innerHTML =
        `<tr><td colspan="5">No live classes available.</td></tr>`;
      return;
    }

    table.innerHTML = data.map(item => `
      <tr>
        <td>${escapeHTML(item.title)}</td>
        <td>${escapeHTML(item.subject)}</td>
        <td>${escapeHTML(item.class_level)}</td>
        <td>${formatDate(item.date)}</td>
        <td>${item.is_published ? "Published" : "Draft"}</td>
      </tr>
    `).join("");
  }

  async function refreshDashboard() {
    try {
      notify("Updating administrator dashboard...");

      await Promise.all([
        loadStudents(),
        loadStatistics(),
        loadLiveClasses()
      ]);

      notify("Dashboard updated successfully.", "success");

    } catch (error) {
      console.error(error);
      notify(
        "Some dashboard information could not be loaded. Check your database tables and RLS policies.",
        "error"
      );
    }
  }

  // Student search
  if (elements.searchStudent) {
    elements.searchStudent.addEventListener("input", event => {
      const term = event.target.value.toLowerCase().trim();

      renderStudents(students.filter(student =>
        (student.full_name || "").toLowerCase().includes(term) ||
        (student.class_level || "").toLowerCase().includes(term)
      ));
    });
  }

  // Administrator logout
  if (elements.logoutBtn) {
    elements.logoutBtn.addEventListener("click", async () => {
      elements.logoutBtn.disabled = true;

      const { error } = await db.auth.signOut();

      if (error) {
        notify(error.message, "error");
        elements.logoutBtn.disabled = false;
        return;
      }

      window.location.replace(LOGIN_URL);
    });
  }

  // Refresh dashboard
  if (elements.refreshBtn) {
    elements.refreshBtn.addEventListener(
      "click",
      refreshDashboard
    );
  }

  // Student profile editing
  if (elements.studentTable) {
    elements.studentTable.addEventListener("click", async event => {
      const button = event.target.closest(".edit-student");
      if (!button) return;

      const userId = button.dataset.userId;
      const student = students.find(item => item.user_id === userId);

      if (!student) return;

      const name = prompt("Enter student's full name:", student.full_name || "");
      if (name === null) return;

      const classLevel = prompt(
        "Enter student's class (e.g. JSS1, SSS2):",
        student.class_level || ""
      );

      if (classLevel === null) return;

      if (!name.trim() || !classLevel.trim()) {
        notify("Name and class are required.", "error");
        return;
      }

      button.disabled = true;

      const { error } = await db
        .from("academy_student_profiles")
        .update({
          full_name: name.trim(),
          class_level: classLevel.trim()
        })
        .eq("user_id", userId);

      button.disabled = false;

      if (error) {
        notify("Student update failed: " + error.message, "error");
        return;
      }

      notify("Student profile updated.", "success");
      await loadStudents();
    });
  }

  // Initialize dashboard
  async function initialize() {
    const authorized = await requireAdmin();

    if (!authorized) return;

    await refreshDashboard();
  }

  initialize();

  console.info("Pearlshore Academy Admin initialized.");

})();
