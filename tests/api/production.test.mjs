import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createGatewayApp } from "../../servers/gateway.js";
import { connectDB, disconnectDB } from "../../servers/lib/db.js";
import { seedDemoUsers } from "../../servers/exp6/index.js";

let database;
let server;
let base;
const adminPassword = "Production-test-only-admin";
const studentPassword = "Production-test-only-user";

before(async () => {
  database = await MongoMemoryServer.create({ instance: { launchTimeout: 30_000 } });
  process.env.NODE_ENV = "production";
  process.env.MONGODB_URI = database.getUri();
  process.env.JWT_SECRET = "production-test-only-signing-key";
  process.env.DEMO_ADMIN_PASSWORD = adminPassword;
  delete process.env.DEMO_USER_PASSWORD;
  await connectDB();
  await seedDemoUsers();
  await new Promise((resolve, reject) => {
    server = createGatewayApp().listen(0, "127.0.0.1", resolve);
    server.on("error", reject);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
  await database?.stop();
});

function request(path, { method = "GET", token, body } = {}) {
  return fetch(base + path, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
}

it("Production scopes tasks and restricts student records and catalogue writes", async () => {
  const createUser = async (name, email) => {
    const response = await request("/api/auth/register", {
      method: "POST",
      body: { name, email, password: studentPassword, role: "admin" },
    });
    assert.equal(response.status, 201);
    const { user, token } = await response.json();
    assert.equal(user.role, "user");
    return token;
  };

  const owner = await createUser("Demo Owner", "owner@example.com");
  const other = await createUser("Demo Visitor", "visitor@example.com");
  const tasks = "/exp5/api/tasks";
  const students = "/exp8/api/students";
  const products = "/exp7/api/products";
  assert.equal((await request(tasks)).status, 401);
  assert.equal((await request(students)).status, 401);
  assert.equal((await request(students, { token: other })).status, 403);
  assert.equal((await request(products)).status, 200);
  assert.equal((await request(products, { method: "POST", token: other, body: {} })).status, 403);

  const created = await request(tasks, { method: "POST", token: owner, body: { title: "Owner task" } });
  assert.equal(created.status, 201);
  const { _id } = await created.json();
  assert.equal((await request(`${tasks}/${_id}`, { token: owner })).status, 200);
  assert.equal((await request(`${tasks}/${_id}`, { token: other })).status, 404);
  assert.equal((await request(`${tasks}/${_id}`, { method: "PATCH", token: other, body: { done: true } })).status, 404);
  assert.deepEqual((await (await request(tasks, { token: other })).json()).items, []);

  const adminLogin = await request("/api/auth/login", {
    method: "POST",
    body: { email: "admin@demo.dev", password: adminPassword },
  });
  assert.equal(adminLogin.status, 200);
  const { token: admin } = await adminLogin.json();
  assert.equal((await request(students, { token: admin })).status, 200);
  assert.equal((await request(products, {
    method: "POST", token: admin, body: { name: "Demo Product", category: "books", price: 10 },
  })).status, 201);

  const spec = await (await request("/exp7/api/openapi.json")).json();
  assert.equal(spec.servers[0].url, "/");
  assert.deepEqual(spec.paths[products].post.security, [{ bearerAuth: [] }]);
});
