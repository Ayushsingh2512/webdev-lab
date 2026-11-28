/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { getAiConfig } = require("../lib/ai");
const contentRouter = require("./router");

const PORT = Number(process.env.PORT) || 4011;

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      experiment: "exp11",
      ai: getAiConfig(),
    });
  });

  app.use("/api/content", contentRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  // Central JSON error handler (never leaks stack traces or API keys)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }

    if (typeof err.status === "number" && err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({
        error: err.message || "Request error",
        ...(err.details ? { details: err.details } : {}),
      });
    }

    if (typeof err.status === "number" && err.status >= 500) {
      return res.status(err.status).json({
        error: err.message || "Upstream AI provider error",
      });
    }

    console.error("[exp11] Unhandled error:", err.message || err);
    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

if (require.main === module) {
  const app = createApp();
  app.listen(PORT, () => {
    const cfg = getAiConfig();
    console.log(
      `[exp11] Content Studio API listening on http://localhost:${PORT} (model=${cfg.model}, demo=${cfg.demo})`
    );
  });
}

module.exports = { createApp };
