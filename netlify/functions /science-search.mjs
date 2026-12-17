
/**
 * PEARLSHORE ACADEMY
 * OpenAlex Scholarly Research Search
 *
 * Platform: Netlify Functions
 * Authentication: Supabase JWT
 * Research provider: OpenAlex
 *
 * Required environment variables:
 * SUPABASE_URL
 * SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY)
 * OPENALEX_API_KEY
 *
 * Optional:
 * APP_ORIGIN
 * URL
 * DEPLOY_PRIME_URL
 */

const MAX_TERM_LENGTH = 150;
const MIN_TERM_LENGTH = 2;
const MAX_RESULTS = 8;
const REQUEST_TIMEOUT = 20000;

const ALLOWED_SUBJECTS = [
  "General Science",
  "Biology",
  "Chemistry",
  "Physics",
  "Environmental Science"
];

const ALLOWED_ORIGINS = [
  "https://pearlshore-academy-portal.netlify.app",
  process.env.APP_ORIGIN,
  process.env.URL,
  process.env.DEPLOY_PRIME_URL
]
  .filter(Boolean)
  .map(value => value.replace(/\/+$/, ""));

function jsonResponse(statusCode, body, origin) {
  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": origin,
      "Vary": "Origin"
    }
  });
}

function getHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function errorResponse(status, message, origin) {
  return jsonResponse(status, {
    success: false,
    error: message
  }, origin);
}

/**
 * Reconstruct abstract from OpenAlex inverted index.
 */
function reconstructAbstract(invertedIndex) {

  if (
    !invertedIndex ||
    typeof invertedIndex !== "object"
  ) {
    return "";
  }

  const words = [];

  for (const [word, positions] of Object.entries(invertedIndex)) {

    if (!Array.isArray(positions)) continue;

    for (const position of positions) {

      if (
        Number.isInteger(position) &&
        position >= 0 &&
        position < 100000
      ) {
        words.push({
          position,
          word
        });
      }
    }
  }

  words.sort((a, b) => a.position - b.position);

  return words
    .slice(0, 1500)
    .map(item => item.word)
    .join(" ");
}

/**
 * Extract useful author names.
 */
function extractAuthors(authorships) {

  if (!Array.isArray(authorships)) {
    return [];
  }

  return authorships
    .slice(0, 5)
    .map(item => item?.author?.display_name)
    .filter(name => typeof name === "string" && name.length);
}

/**
 * Extract safe publication URL.
 */
function extractUrl(work) {

  const candidates = [
    work?.primary_location?.landing_page_url,
    work?.doi,
    work?.id
  ];

  for (const candidate of candidates) {

    if (typeof candidate !== "string") continue;

    try {

      const url = new URL(candidate);

      if (
        url.protocol === "https:" ||
        url.protocol === "http:"
      ) {
        return url.href;
      }

    } catch {
      continue;
    }
  }

  return "";
}

/**
 * Verify Supabase user using the supplied JWT.
 */
async function verifySupabaseUser(token, supabaseUrl, apiKey) {

  const response = await fetch(
    `${supabaseUrl}/auth/v1/user`,
    {
      method: "GET",
      headers: {
        "apikey": apiKey,
        "Authorization": `Bearer ${token}`
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT)
    }
  );

  if (!response.ok) {
    return null;
  }

  const user = await response.json();

  if (
    !user ||
    typeof user.id !== "string" ||
    !user.id
  ) {
    return null;
  }

  return user;
}

/**
 * Save search history using the authenticated user's JWT.
 * RLS must allow authenticated users to insert their own rows.
 */
async function saveSearchHistory({
  supabaseUrl,
  apiKey,
  token,
  userId,
  term,
  subject,
  resultCount
}) {

  try {

    const response = await fetch(
      `${supabaseUrl}/rest/v1/science_search_history`,
      {
        method: "POST",

        headers: {
          "apikey": apiKey,
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },

        body: JSON.stringify({
          user_id: userId,
          term,
          subject,
          result_count: resultCount
        }),

        signal: AbortSignal.timeout(REQUEST_TIMEOUT)
      }
    );

    return response.ok;

  } catch {
    return false;
  }
}

/**
 * Main Netlify Function
 */
export default async function handler(request) {

  const requestOrigin = request.headers.get("origin") || "";

  const normalizedOrigin = requestOrigin.replace(/\/+$/, "");

  const allowedOrigin = ALLOWED_ORIGINS.includes(normalizedOrigin)
    ? normalizedOrigin
    : null;

  if (!allowedOrigin) {
    return new Response(
      JSON.stringify({
        success: false,
        error: "Origin not permitted."
      }),
      {
        status: 403,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );
  }

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: getHeaders(allowedOrigin)
    });
  }

  if (request.method !== "POST") {
    return errorResponse(
      405,
      "Method not allowed.",
      allowedOrigin
    );
  }

  try {

    // Environment configuration

    const supabaseUrl = process.env.SUPABASE_URL;

    const supabaseKey =
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.SUPABASE_ANON_KEY;

    const openAlexKey =
      process.env.OPENALEX_API_KEY ||
      process.env.OPENAIex_API_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error("Supabase environment configuration missing.");

      return errorResponse(
        500,
        "Authentication service is not configured.",
        allowedOrigin
      );
    }

    if (!openAlexKey) {
      console.error("OpenAlex API key missing.");

      return errorResponse(
        500,
        "Research search service is not configured.",
        allowedOrigin
      );
    }

    // Verify request content type

    const contentType =
      request.headers.get("content-type") || "";

    if (!contentType.toLowerCase().includes("application/json")) {
      return errorResponse(
        415,
        "Content-Type must be application/json.",
        allowedOrigin
      );
    }

    // Verify Supabase bearer token

    const authorization =
      request.headers.get("authorization") || "";

    const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);

    if (!tokenMatch) {
      return errorResponse(
        401,
        "Authentication required. Please sign in.",
        allowedOrigin
      );
    }

    const token = tokenMatch[1];

    // Verify authenticated user

    const user = await verifySupabaseUser(
      token,
      supabaseUrl.replace(/\/+$/, ""),
      supabaseKey
    );

    if (!user) {
      return errorResponse(
        401,
        "Invalid or expired session. Please sign in again.",
        allowedOrigin
      );
    }

    // Read request body

    let body;

    try {
      body = await request.json();
    } catch {
      return errorResponse(
        400,
        "Invalid JSON request.",
        allowedOrigin
      );
    }

    const term =
      typeof body?.term === "string"
        ? body.term.trim()
        : "";

    const subject =
      typeof body?.subject === "string"
        ? body.subject.trim()
        : "";

    // Validate topic

    if (
      term.length < MIN_TERM_LENGTH ||
      term.length > MAX_TERM_LENGTH
    ) {
      return errorResponse(
        400,
        "Your research topic must contain 2–150 characters.",
        allowedOrigin
      );
    }

    if (
      !/[\p{L}\p{N}]/u.test(term)
    ) {
      return errorResponse(
        400,
        "Enter a valid scientific research topic.",
        allowedOrigin
      );
    }

    if (!ALLOWED_SUBJECTS.includes(subject)) {
      return errorResponse(
        400,
        "Select a valid science subject.",
        allowedOrigin
      );
    }

    // Build OpenAlex query

    const searchTerm =
      subject === "General Science"
        ? term
        : `${subject} ${term}`;

    const openAlexUrl = new URL(
      "https://api.openalex.org/works"
    );

    openAlexUrl.searchParams.set("search", searchTerm);
    openAlexUrl.searchParams.set("per-page", String(MAX_RESULTS));
    openAlexUrl.searchParams.set(
      "select",
      [
        "id",
        "doi",
        "title",
        "publication_year",
        "authorships",
        "cited_by_count",
        "open_access",
        "primary_location",
        "abstract_inverted_index"
      ].join(",")
    );

    openAlexUrl.searchParams.set("api_key", openAlexKey);

    // Query OpenAlex

    const openAlexResponse = await fetch(
      openAlexUrl,
      {
        method: "GET",
        headers: {
          "Accept": "application/json"
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT)
      }
    );

    if (!openAlexResponse.ok) {

      console.error(
        "OpenAlex returned HTTP status:",
        openAlexResponse.status
      );

      return errorResponse(
        502,
        "OpenAlex is temporarily unavailable. Please try again.",
        allowedOrigin
      );
    }

    const openAlexData = await openAlexResponse.json();

    const works = Array.isArray(openAlexData?.results)
      ? openAlexData.results
      : [];

    // Format scholarly results

    const sources = works
      .map(work => {

        const title =
          typeof work.title === "string"
            ? work.title
            : "Untitled scholarly work";

        const abstract = reconstructAbstract(
          work.abstract_inverted_index
        );

        const url = extractUrl(work);

        return {
          title,
          url,
          year: work.publication_year || null,
          authors: extractAuthors(work.authorships),
          citedBy: Number.isFinite(work.cited_by_count)
            ? work.cited_by_count
            : 0,
          openAccess:
            work.open_access?.is_oa === true,
          abstract
        };

      })
      .filter(source => source.url);

    // Produce an honest research summary.
    // This is a search summary, not an AI-generated explanation.

    const answer = sources.length
      ? `OpenAlex returned ${sources.length} scholarly works for "${term}" under ${subject}. Review the publication details and abstracts below to explore the research.`
      : `No scholarly works were found for "${term}" under ${subject}. Try a different search term.`;

    // Save search history

    const historySaved = await saveSearchHistory({
      supabaseUrl: supabaseUrl.replace(/\/+$/, ""),
      apiKey: supabaseKey,
      token,
      userId: user.id,
      term,
      subject,
      resultCount: sources.length
    });

    // Successful response

    return jsonResponse(
      200,
      {
        success: true,
        answer,
        term,
        subject,
        resultCount: sources.length,
        historySaved,
        sources
      },
      allowedOrigin
    );

  } catch (error) {

    console.error(
      "Pearlshore research search error:",
      error?.name || "UnknownError"
    );

    const isTimeout =
      error?.name === "TimeoutError" ||
      error?.name === "AbortError";

    return errorResponse(
      isTimeout ? 504 : 500,
      isTimeout
        ? "The research search timed out. Please try again."
        : "An unexpected server error occurred.",
      allowedOrigin
    );
  }
}
