
document.addEventListener("DOMContentLoaded", async () => {
  const supabase = window.supabaseClient;

  const container = document.getElementById("liveClasses");
  const message = document.getElementById("liveMessage");

  if (!supabase) {
    console.error("Supabase client not initialized.");
    if (message) message.textContent = "Unable to connect to the server.";
    return;
  }

  if (!container) {
    console.error("Live classes container not found.");
    return;
  }

  // Display messages
  function showMessage(text) {
    if (message) message.textContent = text;
  }

  // Format scheduled date
  function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString(
      "en-NG",
      {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      }
    );
  }

  // Determine class status
  function getClassStatus(item) {
    const start = new Date(
      `${item.scheduled_date}T${item.start_time}`
    );

    const end = new Date(
      `${item.scheduled_date}T${item.end_time}`
    );

    const now = new Date();

    if (now < start) return "Upcoming";
    if (now >= start && now <= end) return "Live Now";
    return "Completed";
  }

  // Create class card safely
  function createClassCard(item) {
    const card = document.createElement("article");
    card.className = "live-class-card";

    const title = document.createElement("h3");
    title.textContent = item.title;

    const subject = document.createElement("p");
    subject.textContent = `Subject: ${item.subject}`;

    const classLevel = document.createElement("p");
    classLevel.textContent = `Class: ${item.class_level}`;

    const description = document.createElement("p");
    description.textContent = item.description || "No description available.";

    const date = document.createElement("p");
    date.textContent = `Date: ${formatDate(item.scheduled_date)}`;

    const time = document.createElement("p");
    time.textContent =
      `Time: ${item.start_time} - ${item.end_time}`;

    const status = document.createElement("p");
    const currentStatus = getClassStatus(item);
    status.textContent = `Status: ${currentStatus}`;
    status.className = "live-status";

    card.append(
      title,
      subject,
      classLevel,
      description,
      date,
      time,
      status
    );

    if (currentStatus !== "Completed") {
      const meetingUrl = item.meeting_url;

      let validUrl = false;

      try {
        const parsedUrl = new URL(meetingUrl);
        validUrl = parsedUrl.protocol === "https:";
      } catch {
        validUrl = false;
      }

      if (validUrl) {
        const joinButton = document.createElement("a");
        joinButton.href = meetingUrl;
        joinButton.target = "_blank";
        joinButton.rel = "noopener noreferrer";
        joinButton.textContent =
          currentStatus === "Live Now"
            ? "Join Live Classroom"
            : "Meeting Details";

        joinButton.className = "join-live-button";
        card.appendChild(joinButton);
      }
    }

    return card;
  }

  // Load published classes for the student's class
  async function loadLiveClasses() {
    container.replaceChildren();
    showMessage("Loading live classes...");

    try {
      const { data: studentClass, error: classError } =
        await supabase.rpc("current_academy_student_class");

      if (classError) throw classError;

      if (!studentClass) {
        showMessage("Your class information is unavailable.");
        return;
      }

      const { data: classes, error } = await supabase
        .from("academy_live_classes")
        .select(`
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
        .eq("class_level", studentClass)
        .order("scheduled_date", { ascending: true });

      if (error) throw error;

      if (!classes || classes.length === 0) {
        showMessage("No live classes are currently scheduled for your class.");
        return;
      }

      const fragment = document.createDocumentFragment();

      classes.forEach(item => {
        fragment.appendChild(createClassCard(item));
      });

      container.appendChild(fragment);
      showMessage("");

    } catch (error) {
      console.error("Live classroom error:", error);
      showMessage("Unable to load live classes. Please try again.");
    }
  }

  await loadLiveClasses();
});
