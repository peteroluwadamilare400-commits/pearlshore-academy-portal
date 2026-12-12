
const OPENALEX_API_KEY =
  process.env.OPENALEX_API_KEY ||
  process.env.OPENAIex_API_KEY;

const OPENALEX_URL = "https://api.openalex.org/works";

const MAX_TERM_LENGTH = 150;
const MAX_RESULTS = 8;
const REQUEST_TIMEOUT = 20000;

function jsonResponse(statusCode, payload) {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

// Reconstruct abstracts from OpenAlex inverted indexes.
function buildAbstract(invertedIndex) {
  if (
    !invertedIndex ||
    typeof invertedIndex !== "object" ||
    Array.isArray(invertedIndex)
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
        words[position] = word;
      }
    }
  }

  return words
    .map((word) => word || "")
    .join(" ")
    .trim();
}

export default async (request) => {
  if (request.method !== "POST") {
    return jsonResponse(405, {
      success: false,
      error: "Method not allowed. Use POST.",
    });
  }

  if (!OPENALEX_API_KEY) {
    console.error("OpenAlex API key is missing.");

    return jsonResponse(500, {
      success: false,
      error: "Science Search is not configured correctly.",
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

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse(400, {
        success: false,
        error: "Invalid request data.",
      });
    }

    const term =
      typeof body.term === "string"
        ? body.term.trim()
        : "";

    const classLevel =
      typeof body.classLevel === "string"
        ? body.classLevel.trim().slice(0, 30)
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
    searchURL.searchParams.set(
      "per_page",
      String(MAX_RESULTS)
    );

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

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT
    );

    let apiResponse;

    try {
      apiResponse = await fetch(searchURL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${OPENALEX_API_KEY}`,
          Accept: "application/json",
        },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!apiResponse.ok) {
      console.error(
        "OpenAlex API status:",
        apiResponse.status
      );

      if (apiResponse.status === 401 ||
          apiResponse.status === 403) {
        return jsonResponse(502, {
          success: false,
          error: "OpenAlex authentication failed. Check your API key.",
        });
      }

      if (apiResponse.status === 429) {
        return jsonResponse(503, {
          success: false,
          error: "Research search limit reached. Please try again later.",
        });
      }

      return jsonResponse(502, {
        success: false,
        error: "OpenAlex research service is temporarily unavailable.",
      });
    }

    const data = await apiResponse.json();

    const works = Array.isArray(data.results)
      ? data.results
      : [];

    const results = works.map((work) => {
      const authors = Array.isArray(work.authorships)
        ? work.authorships
            .map((item) => item.author?.display_name)
            .filter(Boolean)
            .slice(0, 5)
        : [];

      const abstract = buildAbstract(
        work.abstract_inverted_index
      );

      const landingPage =
        work.primary_location?.landing_page_url || "";

      const sourceURL =
        landingPage ||
        work.doi ||
        work.id ||
        "";

      return {
        id: work.id || "",
        title: work.title || "Untitled research",
        publication_year: work.publication_year || null,
        type: work.type || "",
        authors,
        abstract,
        cited_by_count: Number(work.cited_by_count) || 0,
        doi: work.doi || "",
        url: sourceURL,
      };
    });

    const answer = results.length > 0
      ? `Found ${results.length} scholarly research results for "${term}" in OpenAlex. Review the titles, abstracts and references below.`
      : `No scholarly research results were found for "${term}". Try another science term.`;

    return jsonResponse(200, {
      success: true,
      provider: "OpenAlex",
      term,
      classLevel,
      total_results: Number(data.meta?.count) || 0,
      results,
      answer,
    });

  } catch (error) {
    console.error(
      "Science Search error:",
      error.message
    );

    if (error.name === "AbortError") {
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
