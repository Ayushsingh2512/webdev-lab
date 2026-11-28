/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();

const { performance } = require("perf_hooks");
const { connectDB, disconnectDB } = require("../../lib/db");
const Student = require("../models/Student");

const TOTAL_DOCS = 20000;
const BATCH_SIZE = 2000;
const LEAN_RUNS = 50;
const COURSES = ["CSE", "ECE", "ME", "CE"];

/**
 * Extracts the leaf scan stage (COLLSCAN or IXSCAN) from an explain winningPlan tree.
 */
function findScanStage(plan) {
  if (!plan || typeof plan !== "object") return "UNKNOWN";
  if (plan.stage === "COLLSCAN" || plan.stage === "IXSCAN") {
    return plan.stage;
  }
  if (plan.inputStage) {
    return findScanStage(plan.inputStage);
  }
  if (Array.isArray(plan.inputStages)) {
    for (const child of plan.inputStages) {
      const found = findScanStage(child);
      if (found !== "UNKNOWN") return found;
    }
  }
  return plan.stage || "UNKNOWN";
}

function buildBatch(startIdx, count) {
  const docs = [];
  for (let i = 0; i < count; i += 1) {
    const idNum = startIdx + i + 1;
    const padded = String(idNum).padStart(5, "0");
    docs.push({
      name: `Bench Student ${padded}`,
      rollNo: `BENCH${padded}`,
      email: `bench.${idNum}@example.edu`,
      course: COURSES[idNum % COURSES.length],
      year: (idNum % 4) + 1,
      gpa: Number(((idNum % 100) / 10).toFixed(1)),
    });
  }
  return docs;
}

async function measureLeanVsHydrated() {
  // Warm up both paths once
  await Student.find({ course: "CSE" }).sort({ gpa: -1 }).limit(50);
  await Student.find({ course: "CSE" })
    .select("-__v")
    .sort({ gpa: -1 })
    .limit(50)
    .lean();

  const hydratedStart = performance.now();
  for (let i = 0; i < LEAN_RUNS; i += 1) {
    await Student.find({ course: "CSE" }).sort({ gpa: -1 }).limit(50);
  }
  const hydratedAvgMs = (performance.now() - hydratedStart) / LEAN_RUNS;

  const leanStart = performance.now();
  for (let i = 0; i < LEAN_RUNS; i += 1) {
    await Student.find({ course: "CSE" })
      .select("-__v")
      .sort({ gpa: -1 })
      .limit(50)
      .lean();
  }
  const leanAvgMs = (performance.now() - leanStart) / LEAN_RUNS;

  return { hydratedAvgMs, leanAvgMs };
}

async function run() {
  await connectDB();
  await Student.init();

  try {
    console.log(`[bench] Inserting ${TOTAL_DOCS} fictional students in batches of ${BATCH_SIZE}...`);
    for (let offset = 0; offset < TOTAL_DOCS; offset += BATCH_SIZE) {
      const batch = buildBatch(offset, Math.min(BATCH_SIZE, TOTAL_DOCS - offset));
      await Student.insertMany(batch, { ordered: false });
    }

    // 1. BEFORE: Drop { course: 1, gpa: -1 } index if it exists
    try {
      await Student.collection.dropIndex("course_1_gpa_-1");
    } catch {
      // Index may not exist yet; safe to ignore
    }

    const beforeExplain = await Student.find({ course: "CSE" })
      .sort({ gpa: -1 })
      .limit(20)
      .explain("executionStats");

    const beforeStage = findScanStage(beforeExplain.queryPlanner?.winningPlan);
    const beforeDocsExamined = beforeExplain.executionStats?.totalDocsExamined ?? -1;
    const beforeExecMs = beforeExplain.executionStats?.executionTimeMillis ?? -1;

    // 2. AFTER: Create { course: 1, gpa: -1 } index and re-run explain
    await Student.collection.createIndex({ course: 1, gpa: -1 });

    const afterExplain = await Student.find({ course: "CSE" })
      .sort({ gpa: -1 })
      .limit(20)
      .explain("executionStats");

    const afterStage = findScanStage(afterExplain.queryPlanner?.winningPlan);
    const afterDocsExamined = afterExplain.executionStats?.totalDocsExamined ?? -1;
    const afterExecMs = afterExplain.executionStats?.executionTimeMillis ?? -1;

    // 3. Compare .lean() vs hydrated Mongoose documents over 50 runs (50 docs each)
    const { hydratedAvgMs, leanAvgMs } = await measureLeanVsHydrated();

    console.log("\n=== Experiment 8 Benchmark Results (20,000 students) ===");
    console.table([
      {
        Benchmark: "Course=CSE, sort gpa:-1, limit 20",
        Metric: "Winning Stage",
        Before: beforeStage,
        After: afterStage,
      },
      {
        Benchmark: "Course=CSE, sort gpa:-1, limit 20",
        Metric: "totalDocsExamined",
        Before: beforeDocsExamined,
        After: afterDocsExamined,
      },
      {
        Benchmark: "Course=CSE, sort gpa:-1, limit 20",
        Metric: "executionTimeMillis",
        Before: `${beforeExecMs} ms`,
        After: `${afterExecMs} ms`,
      },
      {
        Benchmark: `List 50 docs (avg over ${LEAN_RUNS} runs)`,
        Metric: "Hydrated vs .lean()",
        Before: `${hydratedAvgMs.toFixed(2)} ms`,
        After: `${leanAvgMs.toFixed(2)} ms`,
      },
    ]);
  } finally {
    // Clean up benchmark documents so dev DB is never polluted
    await Student.deleteMany({ rollNo: /^BENCH/ });
    await disconnectDB();
  }
}

run().catch((err) => {
  console.error("[bench] Benchmark failed:", err);
  process.exit(1);
});
