/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { connectDB, disconnectDB, getDbStatus } = require("../lib/db");
const tasksRouter = require("./router");

const PORT = Number(process.env.PORT) || 4005;

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      experiment: "exp5",
      db: getDbStatus(),
    });
  });

  app.use("/api/tasks", tasksRouter);

  // 404 fallback for unmatched API routes
  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  // Central error handler: validation -> 400, malformed ObjectId -> 400,
  // duplicate key -> 409, other errors -> 500 without stack traces.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.name === "ValidationError") {
      const details = {};
      for (const [field, fieldErr] of Object.entries(err.errors || {})) {
        details[field] = fieldErr.message;
      }
      return res.status(400).json({
        error: "Validation failed",
        details,
      });
    }

    if (err.name === "CastError") {
      return res.status(400).json({
        error: "Invalid identifier format",
      });
    }

    if (err.code === 11000) {
      return res.status(409).json({
        error: "Duplicate key error",
      });
    }

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({
        error: "Malformed JSON request body",
      });
    }

    if (typeof err.status === "number" && err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({
        error: err.message || "Request error",
      });
    }

    console.error("[exp5] Unhandled error:", err);
    return res.status(500).json({
      error: "Internal server error",
    });
  });

  return app;
}

async function start() {
  await connectDB();
  const app = createApp();

  const server = app.listen(PORT, () => {
    console.log(`[exp5] API listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

if (require.main === module) {
  start().catch((err) => {
    console.error("[exp5] Failed to start server:", err);
    process.exit(1);
  });
}

module.exports = { createApp };
