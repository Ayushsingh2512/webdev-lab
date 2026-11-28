/**
 * Shared Google Gemini REST provider module (native fetch only, no SDKs).
 * Reused across Experiments 9, 10, and 11.
 * Never logs or exposes GEMINI_API_KEY.
 */

const DEFAULT_MODEL = "gemini-2.5-flash";

function getAiConfig() {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  return {
    provider: "gemini",
    model,
    demo: apiKey.length === 0,
  };
}

function createProviderError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

/**
 * Produces a deterministic local demo response when GEMINI_API_KEY is absent.
 */
function buildDemoResponse(system, prompt, maxTokens) {
  const snippet = prompt.trim().slice(0, 140);
  const sysLower = (system || "").toLowerCase();

  if (sysLower.includes("bullet")) {
    return [
      `• Demo summary (${maxTokens} max tokens) for: "${snippet}"`,
      "• Key point 1: Extracted core topic deterministically without an external API key.",
      "• Key point 2: Set GEMINI_API_KEY in .env to enable live Gemini responses.",
    ].join("\n");
  }

  if (sysLower.includes("analogy")) {
    return `Demo explanation: Think of "${snippet}" like a well-organized library desk—each request is routed to the right shelf before an answer is returned. (Configure GEMINI_API_KEY in .env for live generation.)`;
  }

  if (sysLower.includes("polished")) {
    return `Polished demo draft: ${snippet}${prompt.trim().length > 140 ? "..." : ""} — refined for clarity and flow in local demo mode.`;
  }

  if (sysLower.includes("multiple-choice")) {
    return [
      `Demo Quiz for "${snippet}":`,
      "1. What mode is currently active? A) Live B) Demo C) Offline D) Cached",
      "2. Where is GEMINI_API_KEY stored? A) Browser B) URL C) Server .env D) CSS",
      "3. Which HTTP client is used? A) fetch B) axios C) got D) curl",
      "4. What is the maxTokens ceiling here? A) 100 B) 400 C) 800 D) 2000",
      "5. Which header protects the API key? A) Cookie B) x-goog-api-key C) Host D) Accept",
      "Answers: 1-B, 2-C, 3-A, 4-C, 5-B",
    ].join("\n");
  }

  return `[Demo Mode] Received prompt (${prompt.trim().length} chars, maxTokens=${maxTokens}): "${snippet}". Add GEMINI_API_KEY to .env for live Gemini output.`;
}

/**
 * Calls the Google Gemini generateContent REST endpoint using native fetch.
 * Supports optional multi-turn `history` of `{ role: "user" | "model", text }`.
 * Returns { text, provider, model, demo }.
 */
async function generateText({ system, prompt, maxTokens = 400, history = [] }) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const { provider, model, demo } = getAiConfig();

  if (demo) {
    return {
      text: buildDemoResponse(system, prompt, maxTokens),
      provider,
      model,
      demo: true,
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const contents = [];
  if (Array.isArray(history)) {
    for (const turn of history) {
      if (
        turn &&
        (turn.role === "user" || turn.role === "model") &&
        typeof turn.text === "string" &&
        turn.text.trim()
      ) {
        contents.push({
          role: turn.role,
          parts: [{ text: turn.text }],
        });
      }
    }
  }
  contents.push({
    role: "user",
    parts: [{ text: prompt }],
  });

  const payload = {
    contents,
    generationConfig: {
      maxOutputTokens: maxTokens,
    },
  };

  if (system && system.trim()) {
    payload.systemInstruction = {
      parts: [{ text: system.trim() }],
    };
  }

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw createProviderError(503, "Unable to reach the AI provider.");
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw createProviderError(
        502,
        "AI provider authentication failed. Check server GEMINI_API_KEY."
      );
    }
    if (response.status === 429) {
      throw createProviderError(
        429,
        "AI provider rate limit exceeded. Please try again shortly."
      );
    }
    if (response.status === 400) {
      throw createProviderError(400, "AI provider rejected the request parameters.");
    }
    throw createProviderError(502, "AI provider request failed.");
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts;
  const text = Array.isArray(parts)
    ? parts
        .map((part) => (typeof part?.text === "string" ? part.text : ""))
        .join("")
        .trim()
    : "";

  if (!text) {
    throw createProviderError(502, "AI provider returned an empty response.");
  }

  return {
    text,
    provider,
    model,
    demo: false,
  };
}

/**
 * Calls the Google Gemini generateContent REST endpoint with an inline image.
 * Returns { text, provider, model, demo }.
 */
async function generateFromImage({
  system,
  prompt,
  mimeType,
  base64Data,
  maxTokens = 400,
}) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const { provider, model, demo } = getAiConfig();

  if (demo) {
    return {
      text: "Demo mode: add GEMINI_API_KEY to get real captions",
      provider,
      model,
      demo: true,
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
        ],
      },
    ],
    generationConfig: {
      maxOutputTokens: maxTokens,
    },
  };

  if (system && system.trim()) {
    payload.systemInstruction = {
      parts: [{ text: system.trim() }],
    };
  }

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw createProviderError(503, "Unable to reach the AI provider.");
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw createProviderError(
        502,
        "AI provider authentication failed. Check server GEMINI_API_KEY."
      );
    }
    if (response.status === 429) {
      throw createProviderError(
        429,
        "AI provider rate limit exceeded. Please try again shortly."
      );
    }
    if (response.status === 400) {
      throw createProviderError(400, "AI provider rejected the image request.");
    }
    throw createProviderError(502, "AI provider request failed.");
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts;
  const text = Array.isArray(parts)
    ? parts
        .map((part) => (typeof part?.text === "string" ? part.text : ""))
        .join("")
        .trim()
    : "";

  if (!text) {
    throw createProviderError(502, "AI provider returned an empty response.");
  }

  return {
    text,
    provider,
    model,
    demo: false,
  };
}

module.exports = {
  generateText,
  generateFromImage,
  getAiConfig,
};
