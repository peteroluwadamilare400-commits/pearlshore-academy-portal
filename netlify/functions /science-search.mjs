
function jsonResponse(statusCode, payload, origin = "") {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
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

export default async (request) => {
  const origin = request.headers.get("origin") || "";

  if (!allowedOrigin(origin)) {
    return jsonResponse(403, {
      error: "Origin not authorized."
    });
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
    return jsonResponse(405, {
      error: "Method not allowed."
    }, origin);
  }

  return jsonResponse(200, {
    success: true,
    message: "Pearlshore Academy Science Search function is running."
  }, origin);
};
