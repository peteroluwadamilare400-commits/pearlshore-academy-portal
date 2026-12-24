
/* Pearlshore Academy Login System
   SSS1–SSS3 students redirect to Biology Practicals.
*/

(() => {
  "use strict";

  const client = window.supabaseClient;
  const form = document.getElementById("loginForm");
  const button = document.getElementById("submitBtn");
  const message = document.getElementById("message");
  const main = document.querySelector("main.card");

  let currentUser = null;
  let chatChannel = null;
  const renderedIds = new Set();

  const say = (text, kind = "") => {
    if (!message) return;
    message.textContent = text;
    message.className = kind;
  };

  function greeting() {
    const hour = new Date().getHours();
    return hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";
  }

  function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function renderMessage(item) {
    if (!item || renderedIds.has(String(item.id))) return;

    renderedIds.add(String(item.id));

    const list = document.getElementById("chatMessages");
    if (!list) return;

    const article = make("article", "chat-message");

    const author = make(
      "strong",
      "",
      item.sender_id === currentUser.id
        ? "You"
        : (item.sender_name || "Student")
    );

    const body = make("p", "", item.message || "");

    const time = make(
      "small",
      "",
      item.created_at
        ? new Date(item.created_at).toLocaleString()
        : ""
    );

    article.append(author, body, time);
    list.appendChild(article);
    list.scrollTop = list.scrollHeight;
  }

  function renderCommunity(profile) {
    if (document.getElementById("studentCommunity")) return;

    form.hidden = true;

    main.querySelector(".links")?.setAttribute("hidden", "");
    main.querySelector(".small")?.setAttribute("hidden", "");

    const community = make("section", "community-panel");
    community.id = "studentCommunity";

    community.append(
      make(
        "h2",
        "",
        `${greeting()}, ${profile.full_name || "Student"}!`
      ),
      make("p", "", "Welcome back to Pearlshore Academy."),
      make(
        "p",
        "student-class",
        `Class: ${profile.class_level || "Not assigned"}`
      ),
      make("h3", "", "Student Community"),
      make(
        "p",
        "community-guidance",
        "Share learning ideas respectfully. Do not post passwords, phone numbers, home addresses or other private information."
      ),
      make("div", "chat-messages", "Loading messages…")
    );

    community.querySelector(".chat-messages").id = "chatMessages";

    const chatForm = make("form", "chat-form");

    const input = document.createElement("textarea");
    input.id = "chatInput";
    input.maxLength = 1000;
    input.required = true;
    input.rows = 3;
    input.placeholder = "Write a message to fellow students…";
    input.setAttribute("aria-label", "Chat message");

    const send = make("button", "", "Send Message");
    send.type = "submit";
    send.id = "sendChat";

    chatForm.append(input, send);

    community.append(
      chatForm,
      make("p", "chat-status", "")
    );

    community.querySelector(".chat-status").id = "chatStatus";

    const logout = make("button", "logout-button", "Sign Out");
    logout.type = "button";
    logout.addEventListener("click", signOut);

    community.append(logout);
    main.append(community);

    chatForm.addEventListener("submit", sendMessage);
  }

  async function loadMessages() {
    const list = document.getElementById("chatMessages");

    const { data, error } = await client
      .from("academy_student_messages")
      .select("id, sender_id, sender_name, message, created_at")
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) {
      list.textContent =
        "Unable to load messages. Please try again later.";
      return;
    }

    list.replaceChildren();
    renderedIds.clear();

    if (!data?.length) {
      list.textContent =
        "Welcome! Start a respectful learning conversation.";
    }

    for (const item of data || []) {
      renderMessage(item);
    }
  }

  function subscribeToChat() {
    chatChannel = client
      .channel("pearlshore-student-community")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "academy_student_messages"
        },
        ({ new: item }) => renderMessage(item)
      )
      .subscribe((status) => {
        if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT"
        ) {
          setChatStatus(
            "Live updates are temporarily unavailable. Refresh to see new messages."
          );
        }
      });
  }

  function setChatStatus(text) {
    const status = document.getElementById("chatStatus");
    if (status) status.textContent = text;
  }

  async function sendMessage(event) {
    event.preventDefault();

    const input = document.getElementById("chatInput");
    const send = document.getElementById("sendChat");
    const text = input.value.trim();

    if (!text) return;

    send.disabled = true;

    try {
      const { data, error } = await client
        .from("academy_student_messages")
        .insert({
          sender_id: currentUser.id,
          message: text
        })
        .select(
          "id, sender_id, sender_name, message, created_at"
        )
        .single();

      if (error) throw error;

      renderMessage(data);
      input.value = "";
      setChatStatus("Message sent.");

    } catch (error) {
      setChatStatus(
        error.message || "Unable to send your message."
      );

    } finally {
      send.disabled = false;
      input.focus();
    }
  }

  async function showCommunity(user) {
    currentUser = user;

    say("Loading your student profile…");

    const { data: profile, error } = await client
      .from("academy_student_profiles")
      .select("full_name, class_level")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error || !profile) {
      say(
        "Your student profile is not available. Please contact the Academy administrator.",
        "error"
      );
      return;
    }

    // Automatically redirect senior secondary students.
    const studentClass = String(profile.class_level || "")
      .toUpperCase()
      .replace(/\s+/g, "");

    if (["SSS1", "SSS2", "SSS3"].includes(studentClass)) {
      say("Login successful. Opening Biology Practicals…");

      window.location.replace(
        "/practicals/biology-practicals.html"
      );

      return;
    }

    // Other classes retain the existing community page.
    say("");

    renderCommunity(profile);

    subscribeToChat();
    await loadMessages();
  }

  async function signOut() {
    const logout = document.querySelector(".logout-button");

    if (logout) logout.disabled = true;

    if (chatChannel) {
      await client.removeChannel(chatChannel);
      chatChannel = null;
    }

    const { error } = await client.auth.signOut();

    if (error) {
      setChatStatus(error.message);

      if (logout) logout.disabled = false;
      return;
    }

    window.location.reload();
  }

  if (!client || !form || !button || !main) {
    say(
      "The sign-in service is unavailable. Please reload the page.",
      "error"
    );

    if (button) button.disabled = true;
    return;
  }

  // Student login.
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    button.disabled = true;
    button.textContent = "Signing in…";

    say("Checking your account…");

    try {
      const email = document
        .getElementById("email")
        .value.trim()
        .toLowerCase();

      const password = document
        .getElementById("password")
        .value;

      const { data, error } =
        await client.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      await showCommunity(data.user);

    } catch (error) {
      say(
        error.message || "Unable to sign in. Please try again.",
        "error"
      );

    } finally {
      button.disabled = false;
      button.textContent = "Sign In";
    }
  });

  // Restore an existing student session.
  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      return say(
        "Unable to check your session. Please reload.",
        "error"
      );
    }

    if (data.session) {
      showCommunity(data.session.user);
    }
  });

})();
