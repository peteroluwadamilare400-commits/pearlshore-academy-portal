const OPENAI_URL = "https://api.openai.com/v1/responses";
const DEFAULT_OPENAI_MODEL = "gpt-4.1-mini";
const MAX_TERM_LENGTH = 150;

// Supabase's URL and publishable key are public client configuration. Keep
// these in sync with js/supabase.js; deployments can override them if needed.
const DEFAULT_SUPABASE_URL = "https://jilojjpubowilzhpvcsu.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";

function jsonResponse(status, payload, origin = "") {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
      "Vary": "Origin"
    }
  });
}

function allowedOrigin(origin) {
  if (!origin) return false;

  const configured = [
    process.env.APP_ORIGIN,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL
  ].filter(Boolean);

  return configured.some(value => {
    try {
      return new URL(value).origin === new URL(origin).origin;
    } catch {
      return false;
    }
  });
}

function extractAnswer(response) {
  return (response.output || [])
    .filter(item => item.type === "message")
    .flatMap(item => item.content || [])
    .filter(content =>
      (content.type === "output_text" || content.type === "text") &&
      typeof content.text === "string"
    )
    .map(content => content.text)
    .join("\n\n")
    .trim();
}

function extractSources(response) {
  const sources = [];
  const seen = new Set();

  for (const item of response.output || []) {
    if (item.type !== "message") continue;

    for (const content of item.content || []) {
      for (const annotation of content.annotations || []) {
        if (annotation.type !== "url_citation") continue;
        const citation = annotation.url_citation || annotation;
        if (!citation.url || seen.has(citation.url)) continue;

        try {
          const parsed = new URL(citation.url);
          if (!["https:", "http:"].includes(parsed.protocol)) continue;
          seen.add(citation.url);
          sources.push({
            title: String(citation.title || parsed.hostname).slice(0, 250),
            url: parsed.href
          });
        } catch {
          // Ignore invalid source URLs.
        }
      }
    }
  }

  return sources.slice(0, 15);
}

export default async request => {
  const origin = request.headers.get("origin") || "";
  if (!allowedOrigin(origin)) {
    return jsonResponse(403, { error: "Origin not authorized." });
  }

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }
    });
  }

  if (request.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." }, origin);
  }

  const openAiApiKey = process.env.OPENAI_API_KEY;
  const openAiModel = process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL;
  const supabaseUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/$/, "");
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY;

  if (!openAiApiKey) {
    return jsonResponse(500, {
      error: "Science Search is not configured. Contact the site administrator."
    }, origin);
  }

  const tokenMatch = (request.headers.get("authorization") || "")
    .match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    return jsonResponse(401, {
      error: "Please sign in to use Science Search."
    }, origin);
  }

  const accessToken = tokenMatch[1];
  let user;

  try {
    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${accessToken}`
      }
    });

    if (!authResponse.ok) {
      return jsonResponse(401, {
        error: "Your session is invalid or expired. Please sign in again."
      }, origin);
    }

    user = await authResponse.json();
    if (!user.id) {
      return jsonResponse(401, { error: "Unable to verify your account." }, origin);
    }
  } catch {
    return jsonResponse(503, {
      error: "Authentication service is temporarily unavailable."
    }, origin);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(400, { error: "Invalid request data." }, origin);
  }

  const term = typeof body?.term === "string" ? body.term.trim() : "";
  const subject = typeof body?.subject === "string" ? body.subject.trim() : "";
  const permittedSubjects = [
    "General Science",
    "Biology",
    "Chemistry",
    "Physics",
    "Environmental Science"
  ];

  if (!term || term.length > MAX_TERM_LENGTH) {
    return jsonResponse(400, {
      error: "Your question must contain 1–150 characters."
    }, origin);
  }
  if (!permittedSubjects.includes(subject)) {
    return jsonResponse(400, {
      error: "Please select a valid science subject."
    }, origin);
  }

  const prompt = `
You are the Pearlshore Academy Science Research Assistant.

Answer the student's question in accurate, clear,
age-appropriate language suitable for secondary-school students.

Subject: ${subject}
Student question: ${term}

Instructions:
- Explain scientific concepts accurately.
- Use clear headings where appropriate.
- Give relevant examples.
- Explain technical terms.
- Use equations only when helpful.
- Distinguish established facts from uncertainty.
- Prefer credible scientific and educational sources.
- Do not invent references or citations.
- Make the answer educational and easy to understand.
`;

  let answer;
  let sources;
  try {
    const aiResponse = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAiApiKey}`
      },
      body: JSON.stringify({
        model: openAiModel,
        tools: [{ type: "web_search", search_context_size: "medium" }],
        tool_choice: "required",
        input: prompt,
        max_output_tokens: 1800,
        store: false
      })
    });
    const aiData = await aiResponse.json();

    if (!aiResponse.ok) {
      console.error("OpenAI API error:", aiData.error?.type || "Unknown error");
      return jsonResponse(502, {
        error: "Science Research could not complete your search."
      }, origin);
    }

    answer = extractAnswer(aiData);
    sources = extractSources(aiData);
    if (!answer) {
      return jsonResponse(502, { error: "No research answer was returned." }, origin);
    }
  } catch (error) {
    console.error("OpenAI request failed:", error.message);
    return jsonResponse(502, {
      error: "Unable to connect to the Science Research service."
    }, origin);
  }

  // Use the student's own access token so Supabase RLS governs history writes.
  try {
    const databaseResponse = await fetch(`${supabaseUrl}/rest/v1/science_search_history`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        user_id: user.id,
        subject,
        query: term,
        answer,
        sources
      })
    });

    if (!databaseResponse.ok) {
      const errorText = await databaseResponse.text();
      console.error("Science history save failed:", errorText.slice(0, 500));
      return jsonResponse(500, {
        error: "Research completed, but saving your history failed."
      }, origin);
    }
  } catch (error) {
    console.error("Database connection failed:", error.message);
    return jsonResponse(503, {
      error: "Unable to save your search history."
    }, origin);
  }

  return jsonResponse(200, { success: true, answer, sources }, origin);
};
