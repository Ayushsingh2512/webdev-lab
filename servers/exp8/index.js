/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { connectDB, disconnectDB, getDbStatus } = require("../lib/db");
const Student = require("./models/Student");
const studentsRouter = require("./router");
const { errorHandler } = require("./errors");

const PORT = Number(process.env.PORT) || 4008;

const DEMO_STUDENTS = [
  {
    name: "Nova Vance",
    rollNo: "EX8001",
    email: "nova.vance@example.edu",
    course: "CSE",
    year: 4,
    gpa: 9.1,
  },
  {
    name: "Orion Mercer",
    rollNo: "EX8002",
    email: "orion.mercer@example.edu",
    course: "CSE",
    year: 3,
    gpa: 8.6,
  },
  {
    name: "Lyra Thorne",
    rollNo: "EX8003",
    email: "lyra.thorne@example.edu",
    course: "ECE",
    year: 3,
    gpa: 8.4,
  },
  {
    name: "Cyrus Halcyon",
    rollNo: "EX8004",
    email: "cyrus.halcyon@example.edu",
    course: "ECE",
    year: 2,
    gpa: 7.9,
  },
  {
    name: "Vega Calder",
    rollNo: "EX8005",
    email: "vega.calder@example.edu",
    course: "ME",
    year: 2,
    gpa: 8.2,
  },
  {
    name: "Soren Kestrel",
    rollNo: "EX8006",
    email: "soren.kestrel@example.edu",
    course: "CE",
    year: 1,
    gpa: 8.8,
  },
];

async function seedDemoStudents() {
  const ops = DEMO_STUDENTS.map((student) => ({
    updateOne: {
      filter: { rollNo: student.rollNo },
      update: { $setOnInsert: student },
      upsert: true,
    },
  }));

  const result = await Student.bulkWrite(ops);
  if (result.upsertedCount > 0) {
    console.log(`[exp8] Seeded ${result.upsertedCount} demo students`);
  }
}

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      experiment: "exp8",
      db: getDbStatus(),
    });
  });

  app.use("/api/students", studentsRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  // Central error handler must be registered last
  app.use(errorHandler);

  return app;
}

async function start() {
  await connectDB();
  // Ensure unique indexes (rollNo, email) are built before accepting requests
  await Student.init();
  await seedDemoStudents();

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`[exp8] API listening on http://localhost:${PORT}`);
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
    console.error("[exp8] Failed to start server:", err);
    process.exit(1);
  });
}

module.exports = { createApp, seedDemoStudents };
