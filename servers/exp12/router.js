/* eslint-disable @typescript-eslint/no-require-imports */
const express = require("express");
const { generateFromImage, getAiConfig } = require("../lib/ai");
const { createRateLimiter } = require("../lib/rateLimit");

const router = express.Router();

const MAX_DECODED_BYTES = 4 * 1024 * 1024; // 4 MB
const DATA_URL_REGEX = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/;

const imageRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 20,
  message:
    "Rate limit exceeded: at most 20 image caption requests per minute are allowed.",
});

const MODE_PROMPTS = {
  caption: {
    system: "You are a concise, accurate image captioning assistant.",
    prompt: "Describe this image in one clear, natural sentence.",
    maxTokens: 120,
  },
  alttext: {
    system: "You write WCAG-compliant accessibility alt text for images.",
    prompt:
      'Write concise accessibility alt text for this image in under 125 characters. Do not start with "image of" or "picture of".',
    maxTokens: 80,
  },
  tags: {
    system:
      "You extract concise visual keywords. Return ONLY a valid JSON array of strings with no markdown code fences.",
    prompt:
      "Return 8 to 10 lowercase single-word or short-hyphenated keyword tags describing this image as a JSON array of strings.",
    maxTokens: 160,
  },
  detailed: {
    system: "You provide clear, structured visual descriptions.",
    prompt:
      "Describe this image in 3 to 4 clear sentences covering the main subject, setting, and notable visual details.",
    maxTokens: 280,
  },
};

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function createHttpError(status, message, details) {
  const err = new Error(message);
  err.status = status;
  if (details) err.details = details;
  return err;
}

/**
 * Verifies magic bytes of decoded image buffer match the declared MIME type.
 */
function matchesMagicBytes(buffer, mimeType) {
  if (!buffer || buffer.length < 12) return false;

  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === "image/webp") {
    const riff = buffer.toString("ascii", 0, 4);
    const webp = buffer.toString("ascii", 8, 12);
    return riff === "RIFF" && webp === "WEBP";
  }

  return false;
}

function parseTagsOutput(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      return {
        result: parsed.map((tag) => tag.trim().toLowerCase()).filter(Boolean),
        parseError: false,
      };
    }
  } catch {
    // Fall through to raw text fallback
  }

  return { result: rawText, parseError: true };
}

// Raised JSON limit scoped strictly to this image router
router.use(express.json({ limit: "6mb" }));

// GET /api/image/config
router.get("/config", (_req, res) => {
  res.json(getAiConfig());
});

// POST /api/image/caption
router.post(
  "/caption",
  imageRateLimiter,
  asyncHandler(async (req, res) => {
    const { image, mode = "caption" } = req.body ?? {};
    const details = {};

    if (
      typeof mode !== "string" ||
      !Object.prototype.hasOwnProperty.call(MODE_PROMPTS, mode)
    ) {
      details.mode = `mode must be one of: ${Object.keys(MODE_PROMPTS).join(", ")}.`;
    }

    let mimeType = "";
    let base64Data = "";

    if (typeof image !== "string" || !image.trim()) {
      details.image = "image must be a non-empty base64 data URL.";
    } else {
      const match = image.trim().match(DATA_URL_REGEX);
      if (!match) {
        details.image =
          "image must be a valid base64 data URL for image/png, image/jpeg, or image/webp.";
      } else {
        mimeType = match[1];
        base64Data = match[2];
      }
    }

    if (Object.keys(details).length > 0) {
      throw createHttpError(400, "Validation Error", details);
    }

    const decoded = Buffer.from(base64Data, "base64");
    if (decoded.length > MAX_DECODED_BYTES) {
      throw createHttpError(413, "Image exceeds the 4 MB decoded size limit.");
    }

    if (!matchesMagicBytes(decoded, mimeType)) {
      throw createHttpError(400, "Validation Error", {
        image: `Decoded image bytes do not match declared MIME type (${mimeType}).`,
      });
    }

    const modeCfg = MODE_PROMPTS[mode];
    const response = await generateFromImage({
      system: modeCfg.system,
      prompt: modeCfg.prompt,
      mimeType,
      base64Data,
      maxTokens: modeCfg.maxTokens,
    });

    if (response.demo) {
      if (mode === "tags") {
        return res.json({
          result: ["demo-mode", "add-gemini-key", "sample-caption", "vision"],
          demoNote: response.text,
          mode,
          model: response.model,
          demo: true,
        });
      }
      return res.json({
        result: response.text,
        mode,
        model: response.model,
        demo: true,
      });
    }

    if (mode === "tags") {
      const parsed = parseTagsOutput(response.text);
      return res.json({
        result: parsed.result,
        ...(parsed.parseError ? { rawFallback: true } : {}),
        mode,
        model: response.model,
        demo: false,
      });
    }

    return res.json({
      result: response.text,
      mode,
      model: response.model,
      demo: false,
    });
  })
);

module.exports = router;
