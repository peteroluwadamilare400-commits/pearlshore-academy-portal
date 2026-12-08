
export default async (request) => {
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };

  const json = (data, status = 200) =>
    new Response(JSON.stringify(data), { status, headers });

  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return json({ error: "Science search is not configured." }, 500);
  }

  try {
    const body = await request.json();
    const term = String(body.term || "").trim();
    const subject = String(body.subject || "General Science");

    const subjects = [
      "General Science",
      "Biology",
      "Chemistry",
      "Physics",
      "Environmental Science"
    ];

    if (!term || term.length > 150) {
      return json({ error: "Enter a valid science term." }, 400);
    }

    if (!subjects.includes(subject)) {
      return json({ error: "Invalid science subject." }, 400);
    }

    const prompt = `
You are the Pearlshore Academy Science Learning Assistant.

Explain the scientific term: ${term}
Subject: ${subject}

Write an accurate, student-friendly educational explanation
suitable for JSS and SSS students.

Include:
1. Definition
2. Detailed explanation
3. Important characteristics
4. Examples
5. Importance or applications
6. A short summary

Use headings and simple language.
If the term is outside the selected subject, explain that clearly.
Use reliable scientific sources and cite them.
Do not invent scientific facts or references.
`;

    const apiResponse = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-6.2-astra",
          tools: [
            {
              type: "web_search"
            }
          ],
          tool_choice: "required",
          input: prompt
        })
      }
    );

    if (!apiResponse.ok) {
      return json({
        error: "The AI search service is temporarily unavailable."
      }, 502);
    }

    const result = await apiResponse.json();

    const answer = result.output_text || "";

    const sources = [];

    for (const item of result.output || []) {
      if (item.type !== "message") continue;

      for (const content of item.content || []) {
        for (const annotation of content.annotations || []) {
          if (annotation.type === "url_citation") {
            sources.push({
              title: annotation.title || "Scientific reference",
              url: annotation.url
            });
          }
        }
      }
    }

    const uniqueSources = [
      ...new Map(
        sources.map(source => [source.url, source])
      ).values()
    ];

    return json({
      answer,
      sources: uniqueSources
    });

  } catch (error) {
    return json({
      error: "An error occurred while processing your search."
    }, 500);
  }
};
