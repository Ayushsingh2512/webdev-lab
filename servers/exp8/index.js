/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { connectDB, disconnectDB, getDbStatus } = require("../lib/db");
const Student = require("./models/Student");
const studentsRouter = require("./router");

const PORT = Number(process.env.PORT) || 4008;

const DEMO_STUDENTS = [
  {
    name: "Ayush Singh",
    rollNo: "23CSE014",
    email: "ayush.singh@jecrc.edu",
    course: "CSE",
    year: 4,
    gpa: 8.9,
  },
  {
    name: "Neha Sharma",
    rollNo: "23CSE029",
    email: "neha.sharma@jecrc.edu",
    course: "CSE",
    year: 4,
    gpa: 9.2,
  },
  {
    name: "Rohan Verma",
    rollNo: "24ECE008",
    email: "rohan.verma@jecrc.edu",
    course: "ECE",
    year: 3,
    gpa: 8.1,
  },
  {
    name: "Priya Nair",
    rollNo: "24ECE042",
    email: "priya.nair@jecrc.edu",
    course: "ECE",
    year: 3,
    gpa: 8.7,
  },
  {
    name: "Karan Patel",
    rollNo: "25ME019",
    email: "karan.patel@jecrc.edu",
    course: "ME",
    year: 2,
    gpa: 7.8,
  },
  {
    name: "Anjali Rao",
    rollNo: "26CE005",
    email: "anjali.rao@jecrc.edu",
    course: "CE",
    year: 1,
    gpa: 8.4,
  },
];

async function seedDemoStudents() {
  const count = await Student.countDocuments();
  if (count > 0) return;

  await Student.insertMany(DEMO_STUDENTS);
  console.log(`[exp8] Seeded ${DEMO_STUDENTS.length} demo students`);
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

  return app;
}

async function start() {
  await connectDB();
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
