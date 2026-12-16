
"use strict";

document.addEventListener("DOMContentLoaded", initLiveClassroom);

async function initLiveClassroom() {
  const client = window.supabaseClient;

  const authMessage = document.getElementById("authMessage");
  const pageContent = document.getElementById("pageContent");
  const accountStatus = document.getElementById("accountStatus");
  const liveMessage = document.getElementById("liveMessage");
  const liveClasses = document.getElementById("liveClasses");
  const signOutBtn = document.getElementById("signOutBtn");

  function showMessage(message) {
    liveMessage.textContent = message;
    liveMessage.style.display = "block";
  }

  function showLogin() {
    authMessage.style.display = "block";
    pageContent.hidden = true;
  }

  function showPage() {
    authMessage.style.display = "none";
    pageContent.hidden = false;
  }

  if (!client) {
    showLogin();
    authMessage.querySelector("p").textContent =
      "Supabase could not be initialized. Please contact the school administrator.";
    return;
  }

  try {
    // Check authenticated user
    const { data: userData, error: userError } =
      await client.auth.getUser();

    if (userError || !userData.user) {
      showLogin();
      return;
    }

    const user = userData.user;

    // Check administrator status
    const { data: adminData, error: adminError } =
      await client.rpc("is_academy_admin");

    if (adminError) {
      throw new Error("Unable to verify account permissions.");
    }

    const isAdmin = adminData === true;

    let studentClass = null;

    // Retrieve student profile
    if (!isAdmin) {
      const { data: profile, error: profileError } =
        await client
          .from("academy_student_profiles")
          .select("full_name, class_level")
          .eq("user_id", user.id)
          .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      if (!profile || !profile.class_level) {
        showPage();
        accountStatus.textContent =
          "Student profile or class assignment not found.";

        showMessage(
          "Your class has not been assigned. Please contact your school administrator."
        );

        return;
      }

      studentClass = profile.class_level;

      accountStatus.textContent =
        `Welcome, ${profile.full_name || "Student"} • ${studentClass}`;
    } else {
      accountStatus.textContent = "Administrator Access";
    }

    if (isAdmin) {
      accountStatus.textContent = "Administrator Access";
    }

    showPage();

    // Retrieve published classes
    let query = client
      .from("academy_live_classes")
      .select(`
        id,
        title,
        subject,
        class_level,
        description,
        scheduled_date,
        start_time,
        end_time,
        meeting_platform,
        meeting_url
      `)
      .eq("is_published", true)
      .order("scheduled_date", { ascending: true })
      .order("start_time", { ascending: true });

    // Students only see their assigned class
    if (!isAdmin) {
      query = query.eq("class_level", studentClass);
    }

    const { data: classes, error: classesError } =
      await query;

    if (classesError) {
      throw classesError;
    }

    liveClasses.replaceChildren();

    if (!classes || classes.length === 0) {
      showMessage(
        "No published live classes are currently available for your class."
      );
      return;
    }

    liveMessage.style.display = "none";

    // Display lesson cards
    classes.forEach((lesson) => {
      liveClasses.appendChild(createClassCard(lesson));
    });

  } catch (error) {
    console.error("Live classroom error:", error);

    showPage();

    showMessage(
      error.message ||
      "Unable to load live classes. Please try again later."
    );
  }

  // Sign out
  signOutBtn.addEventListener("click", async () => {
    signOutBtn.disabled = true;
    signOutBtn.textContent = "Signing out...";

    try {
      const { error } = await client.auth.signOut();

      if (error) throw error;

      window.location.replace("/practicals/login.html");

    } catch (error) {
      console.error("Sign-out error:", error);

      signOutBtn.disabled = false;
      signOutBtn.textContent = "Sign Out";

      alert("Unable to sign out. Please try again.");
    }
  });
}


// Create a live-class card safely
function createClassCard(lesson) {
  const card = document.createElement("article");
  card.className = "live-class-card";

  const title = document.createElement("h2");
  title.textContent = lesson.title || "Untitled Lesson";

  const status = document.createElement("span");
  status.className = "class-status";
  status.textContent = "Published";

  const subject = createDetail(
    "Subject",
    lesson.subject || "Not specified"
  );

  const classLevel = createDetail(
    "Class",
    lesson.class_level || "Not specified"
  );

  const date = createDetail(
    "Date",
    formatDate(lesson.scheduled_date)
  );

  const time = createDetail(
    "Time",
    `${formatTime(lesson.start_time)} - ${formatTime(lesson.end_time)}`
  );

  const platform = createDetail(
    "Platform",
    lesson.meeting_platform || "Not specified"
  );

  card.append(
    title,
    status,
    subject,
    classLevel,
    date,
    time,
    platform
  );

  if (lesson.description) {
    const description = document.createElement("p");
    description.textContent = lesson.description;
    card.appendChild(description);
  }

  const safeUrl = validateMeetingUrl(lesson.meeting_url);

  if (safeUrl) {
    const joinButton = document.createElement("a");

    joinButton.className = "join-live-button";
    joinButton.href = safeUrl;
    joinButton.target = "_blank";
    joinButton.rel = "noopener noreferrer";
    joinButton.textContent = "Join Live Class";

    card.appendChild(joinButton);
  } else {
    const unavailable = document.createElement("p");

    unavailable.textContent =
      "The teacher has not provided a valid meeting link yet.";

    card.appendChild(unavailable);
  }

  return card;
}


// Create information rows
function createDetail(label, value) {
  const paragraph = document.createElement("p");

  const strong = document.createElement("strong");
  strong.textContent = `${label}: `;

  paragraph.append(strong, document.createTextNode(value));

  return paragraph;
}


// Format date
function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}


// Format time
function formatTime(value) {
  if (!value) return "Not specified";

  const match = String(value).match(/^(\d{1,2}):(\d{2})/);

  if (!match) return value;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours > 23 || minutes > 59) return value;

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}


// Only allow secure web meeting links
function validateMeetingUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.href;

  } catch {
    return null;
  }
}
