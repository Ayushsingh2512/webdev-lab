/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const { connectDB, disconnectDB, getDbStatus } = require("../lib/db");
const User = require("./models/User");
const exp6Router = require("./router");

const PORT = Number(process.env.PORT) || 4006;

/**
 * Seeds demo accounts on boot only when they do not already exist.
 */
async function seedDemoUsers() {
  const isProd = process.env.NODE_ENV === "production";
  const envAdmin = (process.env.DEMO_ADMIN_PASSWORD || "").trim();
  const envUser = (process.env.DEMO_USER_PASSWORD || "").trim();

  if (isProd && (!envAdmin || !envUser)) {
    console.warn(
      "[exp6] Skipping demo user seeding in production: DEMO_ADMIN_PASSWORD and DEMO_USER_PASSWORD must both be set."
    );
    return;
  }

  const adminPassword = envAdmin || "AdminDemo123!";
  const userPassword = envUser || "UserDemo123!";

  const accounts = [
    {
      name: "Demo Admin",
      email: "admin@demo.dev",
      password: adminPassword,
      role: "admin",
    },
    {
      name: "Demo User",
      email: "user@demo.dev",
      password: userPassword,
      role: "user",
    },
  ];

  for (const acct of accounts) {
    const exists = await User.findOne({ email: acct.email }).lean();
    if (!exists) {
      const passwordHash = await bcrypt.hash(acct.password, 10);
      await User.create({
        name: acct.name,
        email: acct.email,
        passwordHash,
        role: acct.role,
      });
      console.log(`[exp6] Seeded demo account: ${acct.email} (${acct.role})`);
    }
  }
}

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      experiment: "exp6",
      db: getDbStatus(),
    });
  });

  app.use("/api", exp6Router);

  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  // Central error handler matching Experiment 5 conventions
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
        error: "An account with this email already exists.",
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
        ...(err.details ? { details: err.details } : {}),
      });
    }

    console.error("[exp6] Unhandled error:", err);
    return res.status(500).json({
      error: "Internal server error",
    });
  });

  return app;
}

async function start() {
  await connectDB();
  await seedDemoUsers();

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`[exp6] API listening on http://localhost:${PORT}`);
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
    console.error("[exp6] Failed to start server:", err);
    process.exit(1);
  });
}

module.exports = { createApp, seedDemoUsers };
