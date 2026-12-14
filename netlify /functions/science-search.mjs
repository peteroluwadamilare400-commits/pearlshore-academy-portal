const MAX_TERM_LENGTH = 150;
const ALLOWED_SUBJECTS = new Set([
  "General Science", "Biology", "Chemistry", "Physics", "Environmental Science",
]);

function json(payload, status = 200, origin = "") {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(origin ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Vary": "Origin",
      } : {}),
    },
  });
}

function allowedOrigins() {
  return [
    process.env.APP_ORIGIN,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    "http://localhost:8888",
    "http://127.0.0.1:8888",
  ]
    .filter(Boolean)
    .flatMap(value => value.split(","))
    .map(value => {
      try { return new URL(value.trim()).origin; } catch { return ""; }
    })
    .filter(Boolean);
}

function abstractFromInvertedIndex(index) {
  if (!index || typeof index !== "object") return "";
  const words = [];
  for (const [word, positions] of Object.entries(index)) {
    if (!Array.isArray(positions)) continue;
    for (const position of positions) words[position] = word;
  }
  return words.filter(Boolean).join(" ");
}

export default async (request) => {
  const origin = request.headers.get("origin") || "";
  const permitted = allowedOrigins();
  if (origin && !permitted.includes(origin)) {
    return json({ error: "This website origin is not allowed." }, 403);
  }

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        ...(origin ? { "Access-Control-Allow-Origin": origin, "Vary": "Origin" } : {}),
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405, origin);
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return json({ error: "Science Search is not configured on the server." }, 500, origin);
  }

  const authHeader = request.headers.get("authorization") || "";
  const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) return json({ error: "Please sign in before searching." }, 401, origin);
  const accessToken = tokenMatch[1];

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "Request body must be valid JSON." }, 400, origin); }

  const term = typeof body.term === "string" ? body.term.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  if (!term || term.length > MAX_TERM_LENGTH) {
    return json({ error: `Enter a search term of 1–${MAX_TERM_LENGTH} characters.` }, 400, origin);
  }
  if (!ALLOWED_SUBJECTS.has(subject)) {
    return json({ error: "Choose a valid science subject." }, 400, origin);
  }

  // Validate the caller's Supabase access token; never trust a user_id sent by the browser.
  let userResponse;
  try {
    userResponse = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/user`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    return json({ error: "Unable to verify your sign-in. Please try again." }, 502, origin);
  }
  if (!userResponse.ok) return json({ error: "Your session is invalid or expired. Sign in again." }, 401, origin);

  let user;
  try { user = await userResponse.json(); }
  catch { return json({ error: "Unable to verify your sign-in." }, 502, origin); }
  if (!user?.id) return json({ error: "Your session is invalid. Sign in again." }, 401, origin);

  const openAlexUrl = new URL("https://api.openalex.org/works");
  openAlexUrl.searchParams.set("search", `${subject} ${term}`);
  openAlexUrl.searchParams.set("per_page", "8");
  openAlexUrl.searchParams.set("sort", "relevance_score:desc");
  openAlexUrl.searchParams.set(
    "select",
    "id,display_name,publication_year,authorships,doi,primary_location,open_access,cited_by_count,abstract_inverted_index"
  );
  if (process.env.OPENALEX_API_KEY) {
    openAlexUrl.searchParams.set("api_key", process.env.OPENALEX_API_KEY);
  }

  let openAlexData;
  try {
    const response = await fetch(openAlexUrl, {
      headers: { Accept: "application/json", "User-Agent": "PearlshoreAcademy/1.0" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      const status = response.status === 429 ? 503 : 502;
      return json({
        error: response.status === 429
          ? "OpenAlex is temporarily rate-limiting searches. Please try again shortly."
          : "OpenAlex research search is temporarily unavailable.",
      }, status, origin);
    }
    openAlexData = await response.json();
  } catch {
    return json({ error: "Could not reach OpenAlex. Please try again." }, 502, origin);
  }

  const works = Array.isArray(openAlexData.results) ? openAlexData.results : [];
  const sources = works.map(work => {
    const authors = (work.authorships || [])
      .slice(0, 3)
      .map(item => item.author?.display_name)
      .filter(Boolean);
    const landing = work.primary_location?.landing_page_url;
    const url = landing || work.doi || work.id;
    return {
      title: work.display_name || "Untitled scholarly work",
      year: work.publication_year || null,
      authors,
      url,
      doi: work.doi || null,
      citedBy: Number.isFinite(work.cited_by_count) ? work.cited_by_count : 0,
      openAccess: Boolean(work.open_access?.is_oa),
      abstract: abstractFromInvertedIndex(work.abstract_inverted_index).slice(0, 1800),
    };
  }).filter(item => typeof item.url === "string" && /^https?:\/\//i.test(item.url));

  const total = Number.isFinite(openAlexData.meta?.count) ? openAlexData.meta.count : works.length;
  const answer = total
    ? `OpenAlex found ${total.toLocaleString()} scholarly record(s) matching “${term}” in ${subject}. The list below shows up to ${sources.length} relevant records. These are research references, not AI-generated explanations.`
    : `OpenAlex did not find scholarly records for “${term}” in ${subject}. Try a shorter or more specific search phrase.`;

  // Save through the student's own JWT so the existing RLS policy enforces ownership.
  let historySaved = false;
  try {
    const saveResponse = await fetch(
      `${supabaseUrl.replace(/\/$/, "")}/rest/v1/science_search_history`,
      {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          user_id: user.id,
          subject,
          query: term,
          answer,
          sources: sources.map(({ title, year, authors, url, doi }) => ({ title, year, authors, url, doi })),
        }),
      }
    );
    historySaved = saveResponse.ok;
  } catch {
    // Search results remain useful even if history storage is temporarily unavailable.
  }

  return json({ answer, sources, total, historySaved }, 200, origin);
};
