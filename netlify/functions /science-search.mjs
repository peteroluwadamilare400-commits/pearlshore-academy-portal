
const OPENALEX_API_KEY =
  process.env.OPENALEX_API_KEY ||
  process.env.OPENAIex_API_KEY;

const OPENALEX_URL = "https://api.openalex.org/works";

const MAX_TERM_LENGTH = 150;
const MAX_RESULTS = 8;

function jsonResponse(statusCode, payload) {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

// Reconstruct an abstract from OpenAlex's inverted index.
function buildAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== "object") {
    return "";
  }

  const words = [];

  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;

    for (const position of positions) {
      if (Number.isInteger(position) && position >= 0) {
        words[position] = word;
      }
    }
  }

  return words.filter(Boolean).join(" ");
}

export default async (request) => {
  if (request.method !== "POST") {
    return jsonResponse(405, {
      success: false,
      error: "Method not allowed. Use POST.",
    });
  }

  if (!OPENALEX_API_KEY) {
    return jsonResponse(500, {
      success: false,
      error: "OpenAlex API key is not configured.",
    });
  }

  try {
    let body;

    try {
      body = await request.json();
    } catch {
      return jsonResponse(400, {
        success: false,
        error: "Invalid JSON request.",
      });
    }

    const term =
      typeof body.term === "string"
        ? body.term.trim()
        : "";

    const classLevel =
      typeof body.classLevel === "string"
        ? body.classLevel.trim()
        : "General";

    if (!term) {
      return jsonResponse(400, {
        success: false,
        error: "Please enter a science search term.",
      });
    }

    if (term.length > MAX_TERM_LENGTH) {
      return jsonResponse(400, {
        success: false,
        error: "Search term must not exceed 150 characters.",
      });
    }

    const searchURL = new URL(OPENALEX_URL);

    searchURL.searchParams.set("search", term);
    searchURL.searchParams.set("per_page", String(MAX_RESULTS));
    searchURL.searchParams.set(
      "select",
      [
        "id",
        "doi",
        "title",
        "publication_year",
        "type",
        "cited_by_count",
        "authorships",
        "primary_location",
        "abstract_inverted_index",
      ].join(",")
    );

    const apiResponse = await fetch(searchURL, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${OPENALEX_API_KEY}`,
        "Accept": "application/json",
      },
      signal: AbortSignal.timeout(30000),
    });

    if (!apiResponse.ok) {
      console.error("OpenAlex API status:", apiResponse.status);

      if (apiResponse.status === 403) {
        return jsonResponse(502, {
          success: false,
          error: "OpenAlex rejected the API key. Check its activation and validity.",
        });
      }

      if (apiResponse.status === 429) {
        return jsonResponse(503, {
          success: false,
          error: "OpenAlex rate limit reached. Please try again shortly.",
        });
      }

      return jsonResponse(502, {
        success: false,
        error: "OpenAlex research service is temporarily unavailable.",
      });
    }

    const data = await apiResponse.json();

    const results = (data.results || []).map((work) => {
      const authors = (work.authorships || [])
        .map((item) => item.author?.display_name)
        .filter(Boolean)
        .slice(0, 5);

      const abstract = buildAbstract(
        work.abstract_inverted_index
      );

      const sourceURL =
        work.primary_location?.landing_page_url ||
        work.doi ||
        work.id;

      return {
        id: work.id || "",
        title: work.title || "Untitled research",
        publication_year: work.publication_year || null,
        type: work.type || "",
        authors,
        abstract,
        cited_by_count: work.cited_by_count || 0,
        doi: work.doi || "",
        url: sourceURL || "",
      };
    });

    const answer = results.length
      ? `Found ${results.length} scholarly research results for "${term}" in OpenAlex. Review the titles, abstracts and references below.`
      : `No scholarly research results were found for "${term}". Try a different science term.`;

    return jsonResponse(200, {
      success: true,
      provider: "OpenAlex",
      term,
      classLevel,
      total_results: data.meta?.count || 0,
      results,
      answer,
    });

  } catch (error) {
    console.error("Science Search error:", error.message);

    if (error.name === "TimeoutError") {
      return jsonResponse(504, {
        success: false,
        error: "Research search timed out. Please try again.",
      });
    }

    return jsonResponse(500, {
      success: false,
      error: "Unable to complete Science Search. Please try again.",
    });
  }
};
