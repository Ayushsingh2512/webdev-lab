import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { spawn } from "node:child_process";
import jwt from "jsonwebtoken";

const TEST_JWT_SECRET = "test-gateway-jwt-secret-key-32-chars";
const ALLOWED_ORIGIN = "https://allowed.example";

let baseUrl = "";
let gatewayProc = null;

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      srv.close(() => resolve(port));
    });
  });
}

async function waitForHealth(url, proc, getLogs) {
  for (let i = 0; i < 120; i += 1) {
    if (proc.exitCode !== null) {
      throw new Error(
        `Gateway exited early with code ${proc.exitCode}:\n${getLogs()}`
      );
    }
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // Gateway still booting
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Gateway did not become healthy in time:\n${getLogs()}`);
}

function assertNoLeak(rawText) {
  assert.equal(rawText.includes("at "), false, `Leaked stack frame: ${rawText}`);
  assert.equal(
    rawText.includes("servers\\") || rawText.includes("servers/"),
    false,
    `Leaked file path: ${rawText}`
  );
}

describe("Express Gateway API & Security Suite", () => {
  before(async () => {
    const port = await getFreePort();
    baseUrl = `http://127.0.0.1:${port}`;
    let logs = "";

    gatewayProc = spawn("node", ["servers/gateway.js"], {
      env: {
        ...process.env,
        PORT: String(port),
        NODE_ENV: "development",
        MONGODB_URI: "",
        JWT_SECRET: TEST_JWT_SECRET,
        ALLOWED_ORIGINS: ALLOWED_ORIGIN,
        GEMINI_API_KEY: "",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });

    gatewayProc.stdout.on("data", (d) => {
      logs += d.toString();
    });
    gatewayProc.stderr.on("data", (d) => {
      logs += d.toString();
    });

    await waitForHealth(baseUrl, gatewayProc, () => logs);
  });

  after(async () => {
    if (!gatewayProc || gatewayProc.killed) return;
    await new Promise((resolve) => {
      gatewayProc.once("exit", resolve);
      gatewayProc.kill("SIGTERM");
      setTimeout(() => {
        if (!gatewayProc.killed) gatewayProc.kill("SIGKILL");
        resolve();
      }, 3000);
    });
  });

  it("GET /api/health returns 200 with experiments list and Helmet headers", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.db, "connected");
    assert.ok(Array.isArray(body.experiments));
    assert.ok(body.experiments.includes("exp5"));
  });

  it("CORS allows configured origin and rejects disallowed origin", async () => {
    const allowed = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: ALLOWED_ORIGIN },
    });
    assert.equal(allowed.status, 200);
    assert.equal(
      allowed.headers.get("access-control-allow-origin"),
      ALLOWED_ORIGIN
    );

    const denied = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: "https://evil.example" },
    });
    assert.equal(denied.status, 403);
    assert.equal(denied.headers.get("access-control-allow-origin"), null);
  });

  it("Experiment 5: Task CRUD happy path", async () => {
    const createRes = await fetch(`${baseUrl}/exp5/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Test Task",
        description: "Created by node:test",
        priority: "high",
      }),
    });
    assert.equal(createRes.status, 201);
    assert.ok(createRes.headers.get("location"));
    const created = await createRes.json();
    assert.ok(created._id);

    const readRes = await fetch(`${baseUrl}/exp5/api/tasks/${created._id}`);
    assert.equal(readRes.status, 200);
    const readBody = await readRes.json();
    assert.equal(readBody.title, "Test Task");

    const patchRes = await fetch(`${baseUrl}/exp5/api/tasks/${created._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: true }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.done, true);

    const delRes = await fetch(`${baseUrl}/exp5/api/tasks/${created._id}`, {
      method: "DELETE",
    });
    assert.equal(delRes.status, 204);
  });

  it("Experiment 8: Student create, 400/409 errors, limit cap 50, and field whitelisting", async () => {
    const createRes = await fetch(`${baseUrl}/exp8/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Scholar",
        rollNo: "TST001",
        email: "tst001@example.edu",
        course: "CSE",
        year: 3,
        gpa: 8.8,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();

    // Malformed id -> 400 JSON without stack trace
    const badIdRes = await fetch(`${baseUrl}/exp8/api/students/abc`);
    assert.equal(badIdRes.status, 400);
    const badIdText = await badIdRes.text();
    assertNoLeak(badIdText);
    assert.equal(JSON.parse(badIdText).error, "Invalid id");

    // Invalid body -> 400 with per-field details
    const invalidRes = await fetch(`${baseUrl}/exp8/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rollNo: "TST002", email: "t2@example.edu", course: "CSE", year: 2, gpa: 15 }),
    });
    assert.equal(invalidRes.status, 400);
    const invalidBody = await invalidRes.json();
    assert.equal(invalidBody.error, "Validation Error");
    assert.ok(invalidBody.details?.name);
    assert.ok(invalidBody.details?.gpa);

    // Duplicate rollNo -> 409
    const dupRes = await fetch(`${baseUrl}/exp8/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Duplicate",
        rollNo: "TST001",
        email: "unique.email@example.edu",
        course: "CSE",
        year: 2,
        gpa: 7.5,
      }),
    });
    assert.equal(dupRes.status, 409);

    // Limit capped at 50
    const listRes = await fetch(`${baseUrl}/exp8/api/students?limit=100000`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.limit, 50);

    // Regression: $ operator injection in PATCH is ignored by field whitelist
    const injectRes = await fetch(`${baseUrl}/exp8/api/students/${created._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ $unset: { name: "" }, gpa: 9.0 }),
    });
    assert.equal(injectRes.status, 200);
    const updated = await injectRes.json();
    assert.equal(updated.name, "Test Scholar");
    assert.equal(updated.gpa, 9.0);
  });

  it("Experiment 6: Auth, RBAC, generic 401, JWT tampering/expiry, and NoSQL injection", async () => {
    // No token -> 401
    const noTokenRes = await fetch(`${baseUrl}/exp6/api/users`);
    assert.equal(noTokenRes.status, 401);

    // Register forces role: "user" even if role: "admin" is supplied
    const regRes = await fetch(`${baseUrl}/exp6/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Regular Tester",
        email: "regular.tester@example.edu",
        password: "Password123!",
        role: "admin",
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.equal(regBody.user.role, "user");

    // User token on admin route -> 403
    const userOnAdminRes = await fetch(`${baseUrl}/exp6/api/users`, {
      headers: { Authorization: `Bearer ${regBody.token}` },
    });
    assert.equal(userOnAdminRes.status, 403);

    // Admin login succeeds on admin route -> 200
    const adminLogin = await fetch(`${baseUrl}/exp6/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@demo.dev",
        password: "AdminDemo123!",
      }),
    });
    assert.equal(adminLogin.status, 200);
    const adminBody = await adminLogin.json();

    const adminUsersRes = await fetch(`${baseUrl}/exp6/api/users`, {
      headers: { Authorization: `Bearer ${adminBody.token}` },
    });
    assert.equal(adminUsersRes.status, 200);

    // Wrong password vs wrong email -> identical generic 401 message
    const wrongPassRes = await fetch(`${baseUrl}/exp6/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@demo.dev", password: "WrongPassword!" }),
    });
    const wrongEmailRes = await fetch(`${baseUrl}/exp6/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "nobody@demo.dev", password: "WrongPassword!" }),
    });
    assert.equal(wrongPassRes.status, 401);
    assert.equal(wrongEmailRes.status, 401);
    assert.equal(
      (await wrongPassRes.json()).error,
      (await wrongEmailRes.json()).error
    );

    // NoSQL injection probe on login -> rejected 400
    const nosqlRes = await fetch(`${baseUrl}/exp6/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: { $ne: null }, password: "x" }),
    });
    assert.equal(nosqlRes.status, 400);

    // Tampered token, wrong secret, and expired token -> 401
    const tampered = `${adminBody.token.slice(0, -4)}xxxx`;
    assert.equal(
      (await fetch(`${baseUrl}/exp6/api/auth/me`, { headers: { Authorization: `Bearer ${tampered}` } })).status,
      401
    );

    const wrongSecretToken = jwt.sign(
      { sub: adminBody.user._id, role: "admin", email: "admin@demo.dev" },
      "completely-wrong-secret",
      { expiresIn: "1h" }
    );
    assert.equal(
      (await fetch(`${baseUrl}/exp6/api/auth/me`, { headers: { Authorization: `Bearer ${wrongSecretToken}` } })).status,
      401
    );

    const expiredToken = jwt.sign(
      { sub: adminBody.user._id, role: "admin", email: "admin@demo.dev" },
      TEST_JWT_SECRET,
      { expiresIn: -10 }
    );
    assert.equal(
      (await fetch(`${baseUrl}/exp6/api/auth/me`, { headers: { Authorization: `Bearer ${expiredToken}` } })).status,
      401
    );
  });

  it("Experiment 7: Product list returns { data, meta } and unknown id -> 404", async () => {
    const listRes = await fetch(`${baseUrl}/exp7/api/products`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.ok(Array.isArray(listBody.data));
    assert.ok(typeof listBody.meta?.total === "number");

    const notFoundRes = await fetch(
      `${baseUrl}/exp7/api/products/000000000000000000000000`
    );
    assert.equal(notFoundRes.status, 404);
    const notFoundText = await notFoundRes.text();
    assertNoLeak(notFoundText);
  });

  it("Body size limit rejects >100kb JSON on non-image routes with 413 JSON", async () => {
    const oversized = "x".repeat(150 * 1024);
    const res = await fetch(`${baseUrl}/exp5/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Big", description: oversized }),
    });
    assert.equal(res.status, 413);
    const text = await res.text();
    assertNoLeak(text);
    assert.ok(JSON.parse(text).error);
  });

  it("Rate limiter enforces 20 req/min per forwarded IP behind trust proxy", async () => {
    const ipHeader = { "X-Forwarded-For": "203.0.113.77", "Content-Type": "application/json" };
    for (let i = 0; i < 20; i += 1) {
      const r = await fetch(`${baseUrl}/exp10/api/chat`, {
        method: "POST",
        headers: ipHeader,
        body: JSON.stringify({ message: "courses?" }),
      });
      assert.equal(r.status, 200);
    }

    const limited = await fetch(`${baseUrl}/exp10/api/chat`, {
      method: "POST",
      headers: ipHeader,
      body: JSON.stringify({ message: "courses?" }),
    });
    assert.equal(limited.status, 429);
    const body = await limited.json();
    assert.ok(body.error);
  });

  it("Capstone /api/* routes enforce requireAuth (401) and requireRole('admin') (403/200)", async () => {
    const privateEndpoints = [
      "/api/generate/config",
      "/api/chat/config",
      "/api/content/config",
      "/api/image/config",
      "/api/students",
    ];

    for (const path of privateEndpoints) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 401, `${path} should return 401 when signed out`);
    }

    const userLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user@demo.dev", password: "UserDemo123!" }),
    });
    assert.equal(userLogin.status, 200);
    const { token: userToken } = await userLogin.json();

    const userConfig = await fetch(`${baseUrl}/api/generate/config`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(userConfig.status, 200);

    const userStudents = await fetch(`${baseUrl}/api/students`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(userStudents.status, 403);

    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@demo.dev", password: "AdminDemo123!" }),
    });
    assert.equal(adminLogin.status, 200);
    const { token: adminToken } = await adminLogin.json();

    const adminStudents = await fetch(`${baseUrl}/api/students`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminStudents.status, 200);
  });
});
