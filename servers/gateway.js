/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");

const { connectDB, disconnectDB, getDbStatus } = require("./lib/db");
const { getJwtSecret, requireAuth, requireRole } = require("./exp6/middleware/auth");
const { seedDemoUsers } = require("./exp6/index");
const { seedDemoProducts } = require("./exp7/index");
const { buildOpenApiSpec } = require("./exp7/swagger");
const Student = require("./exp8/models/Student");
const { seedDemoStudents } = require("./exp8/index");

const exp5Router = require("./exp5/router");
const exp6Router = require("./exp6/router");
const exp7Router = require("./exp7/router");
const exp8Router = require("./exp8/router");
const exp9Router = require("./exp9/router");
const exp10Router = require("./exp10/router");
const exp11Router = require("./exp11/router");
const exp12Router = require("./exp12/router");

const PORT = Number(process.env.PORT) || 10000;
const EXPERIMENTS = [
  "exp5",
  "exp6",
  "exp7",
  "exp8",
  "exp9",
  "exp10",
  "exp11",
  "exp12",
];

function getAllowedOrigins() {
  const raw = (process.env.ALLOWED_ORIGINS || "").trim();
  const configured = raw
    ? raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  if (process.env.NODE_ENV !== "production" && !configured.includes("http://localhost:3000")) {
    configured.push("http://localhost:3000");
  }

  return new Set(configured);
}

function createGatewayApp() {
  const app = express();
  const production = process.env.NODE_ENV === "production";
  const allowedOrigins = getAllowedOrigins();

  // Trust Render's reverse proxy so per-IP rate limiters see real client IPs
  app.set("trust proxy", 1);
  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server / curl requests without an Origin header
        if (!origin) return callback(null, true);
        if (allowedOrigins.has(origin)) return callback(null, true);
        const err = new Error("Not allowed by CORS");
        err.status = 403;
        return callback(err);
      },
    })
  );

  app.get("/api/health", (_req, res) => {
    const db = getDbStatus();
    const ready = db === "connected";
    res.set("Cache-Control", "no-store").status(ready ? 200 : 503).json({
      status: ready ? "ok" : "unavailable",
      db,
      experiments: EXPERIMENTS,
    });
  });

  // Mount exp12 before global JSON parser so its router-scoped 6mb limit applies only to /exp12 and /api/image
  app.use("/exp12/api/image", exp12Router);
  app.use("/api/image", requireAuth, exp12Router);

  const jsonParser = express.json();

  const taskAccess = production ? [requireAuth] : [];
  const studentAccess = production ? [requireAuth, requireRole("admin")] : [];
  app.use("/exp5/api/tasks", ...taskAccess, jsonParser, exp5Router);
  app.use("/exp6/api", jsonParser, exp6Router);

  const openApiSpec = buildOpenApiSpec(PORT, { gateway: true, secureWrites: production });
  app.get("/exp7/api/openapi.json", (_req, res) => res.json(openApiSpec));
  app.use("/exp7/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
  if (production) {
    const writes = express.Router();
    const admin = requireRole("admin");
    writes.use((req, res, next) => {
      if (req.method === "GET" || req.method === "HEAD") return next("router");
      return requireAuth(req, res, next);
    }, admin);
    app.use("/exp7/api/products", writes);
  }
  app.use("/exp7/api/products", jsonParser, exp7Router);

  app.use("/exp8/api/students", ...studentAccess, jsonParser, exp8Router);
  app.use("/exp9/api/generate", jsonParser, exp9Router);
  app.use("/exp10/api/chat", jsonParser, exp10Router);
  app.use("/exp11/api/content", jsonParser, exp11Router);

  // Unified Capstone API surface (/api/*) with server-side auth & RBAC
  app.use("/api", jsonParser, exp6Router);
  app.use("/api/students", jsonParser, requireAuth, requireRole("admin"), exp8Router);
  app.use("/api/generate", jsonParser, requireAuth, exp9Router);
  app.use("/api/chat", jsonParser, requireAuth, exp10Router);
  app.use("/api/content", jsonParser, requireAuth, exp11Router);

  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  // Central JSON error handler across all mounted experiments
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === "entity.too.large" || err.status === 413) {
      return res
        .status(413)
        .json({ error: err.message || "Payload too large" });
    }

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }

    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid id" });
    }

    if (err.name === "ValidationError") {
      const details = {};
      for (const [field, fieldErr] of Object.entries(err.errors || {})) {
        details[field] = fieldErr.message;
      }
      return res.status(400).json({
        error: "Validation Error",
        details,
      });
    }

    if (err.code === 11000) {
      const conflictFields = Object.keys(err.keyPattern || err.keyValue || {});
      const field = conflictFields[0] || "field";
      return res.status(409).json({
        error: `Duplicate ${field}`,
        field,
      });
    }

    if (typeof err.status === "number" && err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({
        error: err.message || "Request error",
        ...(err.details ? { details: err.details } : {}),
      });
    }

    if (typeof err.status === "number" && err.status >= 500) {
      return res.status(err.status).json({
        error: err.message || "Upstream provider error",
      });
    }

    console.error("[gateway] Unhandled error:", err.message || err);
    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

async function startGateway() {
  // Fail fast in production if JWT_SECRET is missing
  getJwtSecret();

  await connectDB();
  await Student.init();
  await seedDemoUsers();
  await seedDemoProducts();
  await seedDemoStudents();

  const app = createGatewayApp();
  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`[gateway] Listening on port ${PORT} (env=${process.env.NODE_ENV || "development"})`);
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
  startGateway().catch((err) => {
    console.error("[gateway] Failed to start:", err.message || err);
    process.exit(1);
  });
}

module.exports = { createGatewayApp };
