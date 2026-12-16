
/* ============================================================
   PEARLSHORE ACADEMY
   OPENALEX RESEARCH SEARCH API
   File: netlify/functions/science-search.mjs
   ============================================================ */

const MAX_TERM_LENGTH = 150;
const MAX_RESULTS = 8;
const MAX_BODY_SIZE = 10000;
const REQUEST_TIMEOUT = 15000;

const ALLOWED_SUBJECTS = new Set([
  "General Science",
  "Biology",
  "Chemistry",
  "Physics",
  "Environmental Science"
]);

const OPENALEX_URL = "https://api.openalex.org/works";


// ============================================================
// 1. JSON RESPONSE HELPER
// ============================================================

function json(payload, status = 200, origin = "") {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(origin
        ? {
            "Access-Control-Allow-Origin": origin,
            "Vary": "Origin"
          }
        : {})
    }
  });
}


// ============================================================
// 2. ALLOWED WEBSITE ORIGINS
// ============================================================

function allowedOrigins() {
  const configured = [
    process.env.APP_ORIGIN,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    "http://localhost:8888",
    "http://127.0.0.1:8888"
  ];

  return [
    ...new Set(
      configured
        .filter(Boolean)
        .flatMap(value => value.split(","))
        .map(value => {
          try {
            return new URL(value.trim()).origin;
          } catch {
            return "";
          }
        })
        .filter(Boolean)
    )
  ];
}


// ============================================================
// 3. VALIDATE REQUEST ORIGIN
// ============================================================

function validateOrigin(origin) {
  if (!origin) return true;

  return allowedOrigins().includes(origin);
}


// ============================================================
// 4. ABSTRACT RECONSTRUCTION
// ============================================================

function abstractFromInvertedIndex(index) {
  if (!index || typeof index !== "object") {
    return "";
  }

  const words = [];
  const MAX_ABSTRACT_WORDS = 20000;

  for (const [word, positions] of Object.entries(index)) {
    if (!Array.isArray(positions)) continue;

    for (const position of positions) {
      if (
        Number.isInteger(position) &&
        position >= 0 &&
        position < MAX_ABSTRACT_WORDS
      ) {
        words[position] = word;
      }
    }
  }

  return words
    .map(word => word || "")
    .join(" ")
    .trim();
}


// ============================================================
// 5. NORMALIZE RESEARCH URL
// ============================================================

function validResearchUrl(url) {
  if (typeof url !== "string") return null;

  try {
    const parsed = new URL(url);

    if (!["https:", "http:"].includes(parsed.protocol)) {
      return null;
    }

    return parsed.href;
  } catch {
    return null;
  }
}


// ============================================================
// 6. EXTRACT RESEARCH RESULTS
// ============================================================

function formatResearchResults(works) {
  return works.map(work => {

    const authors = (work.authorships || [])
      .slice(0, 3)
      .map(item => item.author?.display_name)
      .filter(Boolean);

    const landingPage =
      work.primary_location?.landing_page_url;

    const url = validResearchUrl(
      landingPage || work.doi || work.id
    );

    return {
      title:
        work.display_name ||
        "Untitled scholarly work",

      year:
        Number.isInteger(work.publication_year)
          ? work.publication_year
          : null,

      authors,

      url,

      doi: work.doi || null,

      citedBy:
        Number.isFinite(work.cited_by_count)
          ? work.cited_by_count
          : 0,

      openAccess:
        Boolean(work.open_access?.is_oa),

      abstract: abstractFromInvertedIndex(
        work.abstract_inverted_index
      ).slice(0, 1800)

    };

  }).filter(item => item.url !== null);
}


// ============================================================
// 7. MAIN NETLIFY FUNCTION
// ============================================================

export default async (request) => {

  const origin = request.headers.get("origin") || "";

  // ----------------------------------------------------------
  // A. CORS VALIDATION
  // ----------------------------------------------------------

  if (!validateOrigin(origin)) {
    return json(
      { error: "This website origin is not allowed." },
      403
    );
  }

  // ----------------------------------------------------------
  // B. PREFLIGHT REQUEST
  // ----------------------------------------------------------

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        ...(origin
          ? {
              "Access-Control-Allow-Origin": origin,
              "Vary": "Origin"
            }
          : {}),
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers":
          "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400"
      }
    });
  }

  // ----------------------------------------------------------
  // C. REQUEST METHOD
  // ----------------------------------------------------------

  if (request.method !== "POST") {
    return json(
      { error: "Method not allowed." },
      405,
      origin
    );
  }

  // ----------------------------------------------------------
  // D. SERVER ENVIRONMENT VARIABLES
  // ----------------------------------------------------------

  const supabaseUrl = process.env.SUPABASE_URL;

  const supabaseKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY;

  const openAlexKey = process.env.OPENALEX_API_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return json(
      {
        error:
          "Science Search is not configured on the server."
      },
      500,
      origin
    );
  }

  let parsedSupabaseUrl;

  try {
    parsedSupabaseUrl = new URL(supabaseUrl);

    if (
      !["https:", "http:"].includes(
        parsedSupabaseUrl.protocol
      )
    ) {
      throw new Error("Invalid protocol");
    }

  } catch {
    return json(
      { error: "Invalid Supabase server configuration." },
      500,
      origin
    );
  }

  const baseSupabaseUrl =
    parsedSupabaseUrl.origin;

  // ----------------------------------------------------------
  // E. REQUEST SIZE VALIDATION
  // ----------------------------------------------------------

  const contentLength = Number(
    request.headers.get("content-length") || 0
  );

  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_BODY_SIZE
  ) {
    return json(
      { error: "Request body is too large." },
      413,
      origin
    );
  }

  // ----------------------------------------------------------
  // F. AUTHENTICATION TOKEN
  // ----------------------------------------------------------

  const authHeader =
    request.headers.get("authorization") || "";

  const tokenMatch =
    authHeader.match(/^Bearer\s+(\S+)$/i);

  if (!tokenMatch) {
    return json(
      { error: "Please sign in before searching." },
      401,
      origin
    );
  }

  const accessToken = tokenMatch[1];

  // ----------------------------------------------------------
  // G. VERIFY SUPABASE USER
  // ----------------------------------------------------------

  let userResponse;

  try {
    userResponse = await fetch(
      `${baseSupabaseUrl}/auth/v1/user`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${accessToken}`
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT)
      }
    );

  } catch {
    return json(
      {
        error:
          "Unable to verify your sign-in. Please try again."
      },
      502,
      origin
    );
  }

  if (!userResponse.ok) {
    return json(
      {
        error:
          "Your session is invalid or expired. Sign in again."
      },
      401,
      origin
    );
  }

  let user;

  try {
    user = await userResponse.json();
  } catch {
    return json(
      { error: "Unable to verify your sign-in." },
      502,
      origin
    );
  }

  if (!user?.id) {
    return json(
      { error: "Your session is invalid." },
      401,
      origin
    );
  }

  // ----------------------------------------------------------
  // H. PARSE REQUEST BODY
  // ----------------------------------------------------------

  let body;

  try {
    body = await request.json();
  } catch {
    return json(
      { error: "Request body must be valid JSON." },
      400,
      origin
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return json(
      { error: "Invalid request format." },
      400,
      origin
    );
  }

  // ----------------------------------------------------------
  // I. VALIDATE SEARCH TERM
  // ----------------------------------------------------------

  const term =
    typeof body.term === "string"
      ? body.term.trim()
      : "";

  const subject =
    typeof body.subject === "string"
      ? body.subject.trim()
      : "";

  if (
    !term ||
    term.length > MAX_TERM_LENGTH
  ) {
    return json(
      {
        error:
          `Enter a search term of 1–${MAX_TERM_LENGTH} characters.`
      },
      400,
      origin
    );
  }

  if (!ALLOWED_SUBJECTS.has(subject)) {
    return json(
      { error: "Choose a valid science subject." },
      400,
      origin
    );
  }

  // ----------------------------------------------------------
  // J. BUILD OPENALEX SEARCH REQUEST
  // ----------------------------------------------------------

  const openAlexUrl = new URL(OPENALEX_URL);

  openAlexUrl.searchParams.set(
    "search",
    `${subject} ${term}`
  );

  openAlexUrl.searchParams.set(
    "per_page",
    String(MAX_RESULTS)
  );

  openAlexUrl.searchParams.set(
    "sort",
    "relevance_score:desc"
  );

  openAlexUrl.searchParams.set(
    "select",
    [
      "id",
      "display_name",
      "publication_year",
      "authorships",
      "doi",
      "primary_location",
      "open_access",
      "cited_by_count",
      "abstract_inverted_index"
    ].join(",")
  );

  if (openAlexKey) {
    openAlexUrl.searchParams.set(
      "api_key",
      openAlexKey
    );
  }

  // ----------------------------------------------------------
  // K. CALL OPENALEX API
  // ----------------------------------------------------------

  let openAlexData;

  try {

    const response = await fetch(
      openAlexUrl,
      {
        headers: {
          Accept: "application/json",
          "User-Agent":
            "PearlshoreAcademy/1.0"
        },
        signal: AbortSignal.timeout(
          REQUEST_TIMEOUT
        )
      }
    );

    if (!response.ok) {

      const status =
        response.status === 429
          ? 503
          : 502;

      return json(
        {
          error:
            response.status === 429
              ? "OpenAlex is temporarily rate-limiting searches. Please try again shortly."
              : "OpenAlex research search is temporarily unavailable."
        },
        status,
        origin
      );
    }

    openAlexData = await response.json();

  } catch {

    return json(
      {
        error:
          "Could not reach OpenAlex. Please try again."
      },
      502,
      origin
    );
  }

  // ----------------------------------------------------------
  // L. PROCESS RESEARCH RESULTS
  // ----------------------------------------------------------

  const works = Array.isArray(
    openAlexData.results
  )
    ? openAlexData.results.slice(0, MAX_RESULTS)
    : [];

  const sources = formatResearchResults(works);

  const total =
    Number.isFinite(openAlexData.meta?.count)
      ? openAlexData.meta.count
      : works.length;

  const answer = total > 0
    ? `OpenAlex found ${total.toLocaleString()} scholarly record(s) matching "${term}" in ${subject}. The list below shows up to ${sources.length} relevant records. These are research references, not AI-generated explanations.`
    : `OpenAlex did not find scholarly records for "${term}" in ${subject}. Try a shorter or more specific search phrase.`;

  // ----------------------------------------------------------
  // M. SAVE STUDENT SEARCH HISTORY
  // ----------------------------------------------------------

  let historySaved = false;

  try {

    const saveResponse = await fetch(
      `${baseSupabaseUrl}/rest/v1/science_search_history`,
      {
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

          sources: sources.map(
            ({
              title,
              year,
              authors,
              url,
              doi
            }) => ({
              title,
              year,
              authors,
              url,
              doi
            })
          )
        }),

        signal: AbortSignal.timeout(
          REQUEST_TIMEOUT
        )
      }
    );

    historySaved = saveResponse.ok;

  } catch {
    // Search results remain available
    // even if history storage fails.
  }

  // ----------------------------------------------------------
  // N. RETURN FINAL SEARCH RESPONSE
  // ----------------------------------------------------------

  return json(
    {
      answer,
      sources,
      total,
      historySaved
    },
    200,
    origin
  );

};

/* ============================================================
   END OF PEARLSHORE ACADEMY OPENALEX SEARCH FUNCTION
   ============================================================ */
