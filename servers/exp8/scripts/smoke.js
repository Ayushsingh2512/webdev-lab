/**
 * Smoke test script for Experiment 8 (Student Management System).
 * Runs against a live API on http://localhost:4008 or SMOKE_BASE_URL
 * (e.g. http://localhost:10000/exp8 for the unified gateway).
 */
const BASE_URL = (process.env.SMOKE_BASE_URL || "http://localhost:4008").replace(
  /\/$/,
  ""
);

async function run() {
  let failures = 0;

  const check = (name, passed, detail = "") => {
    if (passed) {
      console.log(`PASS: ${name}`);
    } else {
      failures += 1;
      console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    }
  };

  // 1. Malformed id -> 400 { error: "Invalid id" }
  {
    const res = await fetch(`${BASE_URL}/api/students/abc`);
    const body = await res.json().catch(() => ({}));
    check(
      "malformed id -> 400",
      res.status === 400 && body.error === "Invalid id",
      `status=${res.status} body=${JSON.stringify(body)}`
    );
  }

  // 2. Invalid body (missing name, gpa 15) -> 400 with details
  {
    const res = await fetch(`${BASE_URL}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNo: "SMK001",
        email: "smoke1@example.edu",
        course: "CSE",
        year: 2,
        gpa: 15,
      }),
    });
    const body = await res.json().catch(() => ({}));
    check(
      "invalid body -> 400 with details",
      res.status === 400 &&
        body.error === "Validation Error" &&
        Boolean(body.details?.name) &&
        Boolean(body.details?.gpa),
      `status=${res.status} body=${JSON.stringify(body)}`
    );
  }

  // 3. Duplicate rollNo/email -> 409
  {
    const res = await fetch(`${BASE_URL}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Duplicate Probe",
        rollNo: "EX8001",
        email: "nova.vance@example.edu",
        course: "CSE",
        year: 4,
        gpa: 8.5,
      }),
    });
    const body = await res.json().catch(() => ({}));
    check(
      "duplicate -> 409",
      res.status === 409 && Boolean(body.field),
      `status=${res.status} body=${JSON.stringify(body)}`
    );
  }

  // 4. Malformed JSON -> 400 { error: "Invalid JSON body" }
  {
    const res = await fetch(`${BASE_URL}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    const body = await res.json().catch(() => ({}));
    check(
      "malformed JSON -> 400",
      res.status === 400 && body.error === "Invalid JSON body",
      `status=${res.status} body=${JSON.stringify(body)}`
    );
  }

  // 5. Limit capped at 50
  {
    const res = await fetch(`${BASE_URL}/api/students?limit=100000`);
    const body = await res.json().catch(() => ({}));
    check(
      "limit capped at 50",
      res.status === 200 && body.limit === 50,
      `status=${res.status} limit=${body.limit}`
    );
  }

  // 6. /stats -> 200
  {
    const res = await fetch(`${BASE_URL}/api/students/stats`);
    const body = await res.json().catch(() => ({}));
    check(
      "/stats -> 200",
      res.status === 200 && typeof body.totalStudents === "number",
      `status=${res.status} body=${JSON.stringify(body)}`
    );
  }

  // 7. Valid create -> 201 then delete -> 204
  {
    const suffix = Date.now().toString().slice(-6);
    const createRes = await fetch(`${BASE_URL}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Smoke Test Student",
        rollNo: `SMK${suffix}`,
        email: `smoke.${suffix}@example.edu`,
        course: "ECE",
        year: 2,
        gpa: 8.5,
      }),
    });
    const created = await createRes.json().catch(() => ({}));
    const createOk = createRes.status === 201 && Boolean(created._id);
    check(
      "valid create -> 201",
      createOk,
      `status=${createRes.status} body=${JSON.stringify(created)}`
    );

    if (createOk) {
      const delRes = await fetch(`${BASE_URL}/api/students/${created._id}`, {
        method: "DELETE",
      });
      check("delete -> 204", delRes.status === 204, `status=${delRes.status}`);
    } else {
      check("delete -> 204", false, "skipped because create failed");
    }
  }

  if (failures > 0) {
    process.exitCode = 1;
  }
}

run().catch((err) => {
  console.error("FAIL: smoke script error —", err.message);
  process.exitCode = 1;
});
