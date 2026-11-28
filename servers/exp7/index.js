/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const { connectDB, disconnectDB, getDbStatus } = require("../lib/db");
const Product = require("./models/Product");
const productsRouter = require("./router");
const { buildOpenApiSpec } = require("./swagger");

const PORT = Number(process.env.PORT) || 4007;

const DEMO_PRODUCTS = [
  {
    name: "Studio Wireless Headphones",
    description: "Active noise cancellation with 35-hour USB-C battery life.",
    category: "electronics",
    price: 189.99,
    quantity: 18,
    inStock: true,
  },
  {
    name: "75% Mechanical Keyboard",
    description: "Hot-swappable tactile switches with aluminum top frame.",
    category: "electronics",
    price: 129.0,
    quantity: 12,
    inStock: true,
  },
  {
    name: "Heavyweight Organic Hoodie",
    description: "420gsm combed cotton fleece in slate charcoal.",
    category: "apparel",
    price: 68.0,
    quantity: 30,
    inStock: true,
  },
  {
    name: "Designing Data-Intensive Applications",
    description: "Foundational guide to reliable, scalable, and maintainable systems.",
    category: "books",
    price: 44.5,
    quantity: 9,
    inStock: true,
  },
  {
    name: "Clean Architecture Field Manual",
    description: "Practical patterns for modular backend and API design.",
    category: "books",
    price: 36.0,
    quantity: 0,
    inStock: false,
  },
  {
    name: "Minimalist Desk Lamp",
    description: "Dimmable warm-to-cool LED task lamp with weighted base.",
    category: "home",
    price: 54.99,
    quantity: 14,
    inStock: true,
  },
];

async function seedDemoProducts() {
  const existingCount = await Product.countDocuments();
  if (existingCount > 0) {
    return;
  }

  await Product.insertMany(DEMO_PRODUCTS);
  console.log(`[exp7] Seeded ${DEMO_PRODUCTS.length} demo products`);
}

function createApp() {
  const app = express();
  const openApiSpec = buildOpenApiSpec(PORT);

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      experiment: "exp7",
      db: getDbStatus(),
    });
  });

  app.get("/api/openapi.json", (_req, res) => {
    res.json(openApiSpec);
  });

  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.use("/api/products", productsRouter);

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
        error: "Invalid product ID format",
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

    console.error("[exp7] Unhandled error:", err);
    return res.status(500).json({
      error: "Internal server error",
    });
  });

  return app;
}

async function start() {
  await connectDB();
  await seedDemoProducts();

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`[exp7] API listening on http://localhost:${PORT}`);
    console.log(`[exp7] Swagger UI at http://localhost:${PORT}/api-docs`);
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
    console.error("[exp7] Failed to start server:", err);
    process.exit(1);
  });
}

module.exports = { createApp, seedDemoProducts };
