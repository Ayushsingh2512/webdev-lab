/* eslint-disable @typescript-eslint/no-require-imports */
const express = require("express");
const { generateText, getAiConfig } = require("../lib/ai");
const { createRateLimiter } = require("../lib/rateLimit");

const router = express.Router();
const textLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 20 });

const MODE_PROMPTS = {
  summarize:
    "Summarize the user's text into 3-6 concise bullet points that keep every key fact.",
  explain:
    "Explain this concept in a beginner-friendly way using one clear analogy, in under 150 words.",
  rewrite:
    "Rewrite the user's text so it is clearer and more polished while keeping a similar length.",
  quiz:
    "Create five multiple-choice questions (options A-D) based on the user's input, with the answers listed at the end.",
  freeform: "You are a concise, helpful assistant.",
};

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function createValidationError(details) {
  const err = new Error("Validation Error");
  err.status = 400;
  err.details = details;
  return err;
}

// GET /api/generate/config
router.get("/config", (_req, res) => {
  res.json(getAiConfig());
});

// POST /api/generate
router.post(
  "/",
  textLimiter,
  asyncHandler(async (req, res) => {
    const { prompt, mode = "freeform", maxTokens = 400 } = req.body ?? {};
    const details = {};

    const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";
    if (!cleanPrompt) {
      details.prompt = "Prompt is required.";
    } else if (cleanPrompt.length < 4 || cleanPrompt.length > 4000) {
      details.prompt = "Prompt must be between 4 and 4000 characters.";
    }

    if (
      typeof mode !== "string" ||
      !Object.prototype.hasOwnProperty.call(MODE_PROMPTS, mode)
    ) {
      details.mode = `Mode must be one of: ${Object.keys(MODE_PROMPTS).join(", ")}.`;
    }

    const parsedTokens = Number(maxTokens);
    if (!Number.isFinite(parsedTokens) || parsedTokens < 50 || parsedTokens > 800) {
      details.maxTokens = "maxTokens must be a number between 50 and 800.";
    }

    if (Object.keys(details).length > 0) {
      throw createValidationError(details);
    }

    const safeTokens = Math.round(parsedTokens);
    const result = await generateText({
      system: MODE_PROMPTS[mode],
      prompt: cleanPrompt,
      maxTokens: safeTokens,
    });

    res.json({
      ...result,
      mode,
      maxTokens: safeTokens,
    });
  })
);

module.exports = router;
