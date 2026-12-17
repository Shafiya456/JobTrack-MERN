// Automated API tests. Run with:  npm test
// They use a SEPARATE database (jobtrack_test) and delete its data, so your real data is safe.
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/jobtrack_test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-test-secret-123";
if (!new URL(process.env.MONGODB_URI).pathname.includes("test")) {
  throw new Error("Refusing to run tests: the database name must contain 'test'");
}

const { default: app } = await import("../src/app.js");
const { default: mongoose } = await import("mongoose");
const { default: User } = await import("../src/models/User.js");
const { default: Application } = await import("../src/models/Application.js");

let server;
let base;

async function api(method, path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(base + path, {
    method, headers, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  let json = {};
  try { json = await response.json(); } catch { /* empty body */ }
  return { status: response.status, body: json };
}

const userA = { name: "Alice Tester", email: "alice@example.com", password: "Password1" };
const userB = { name: "Bob Tester", email: "bob@example.com", password: "Password2" };
const day = (n) => new Date(Date.UTC(2027, 0, 10 + n)).toISOString().slice(0, 10);
const newApp = (over = {}) => ({
  companyName: "Acme Corp", jobTitle: "Frontend Intern", status: "Applied", appliedDate: day(0),
  employmentType: "Internship", location: "Remote", ...over,
});

let tokenA, tokenB, appId;

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await User.deleteMany({});
  await Application.deleteMany({});
  await User.syncIndexes(); // make sure the unique email index exists
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await User.deleteMany({});
  await Application.deleteMany({});
  await mongoose.disconnect();
  server.close();
});

describe("Health and unknown routes", () => {
  it("GET /api/health reports database connected", async () => {
    const r = await api("GET", "/api/health");
    assert.equal(r.status, 200);
    assert.equal(r.body.database, "connected");
  });
  it("unknown route returns JSON 404", async () => {
    const r = await api("GET", "/api/nothing");
    assert.equal(r.status, 404);
    assert.equal(r.body.success, false);
  });
  it("malformed JSON returns 400", async () => {
    const r = await api("POST", "/api/auth/login", "{bad json");
    assert.equal(r.status, 400);
  });
});

describe("Authentication", () => {
  it("registers a user (201) and returns token + public user only", async () => {
    const r = await api("POST", "/api/auth/register", userA);
    assert.equal(r.status, 201);
    assert.ok(r.body.data.token);
    assert.equal(r.body.data.user.email, userA.email);
    assert.equal(r.body.data.user.password, undefined);
    tokenA = r.body.data.token;
  });
  it("stores the password hashed (bcrypt), never as plain text", async () => {
    const raw = await mongoose.connection.collection("users").findOne({ email: userA.email });
    assert.ok(raw.password.startsWith("$2"));
    assert.notEqual(raw.password, userA.password);
  });
  it("rejects a duplicate email (409), case-insensitive", async () => {
    const r = await api("POST", "/api/auth/register", { ...userA, email: "ALICE@example.com" });
    assert.equal(r.status, 409);
  });
  it("rejects invalid registration data (400) with field errors", async () => {
    const r = await api("POST", "/api/auth/register", { name: "A", email: "bad", password: "short" });
    assert.equal(r.status, 400);
    assert.ok(r.body.errors.name && r.body.errors.email && r.body.errors.password);
  });
  it("rejects a password without a number", async () => {
    const r = await api("POST", "/api/auth/register", { ...userB, password: "onlyletters" });
    assert.equal(r.status, 400);
    assert.ok(r.body.errors.password);
  });
  it("registers a second user", async () => {
    const r = await api("POST", "/api/auth/register", userB);
    assert.equal(r.status, 201);
    tokenB = r.body.data.token;
  });
  it("logs in with correct credentials", async () => {
    const r = await api("POST", "/api/auth/login", { email: userA.email, password: userA.password });
    assert.equal(r.status, 200);
    assert.ok(r.body.data.token);
  });
  it("rejects a wrong password (401)", async () => {
    const r = await api("POST", "/api/auth/login", { email: userA.email, password: "WrongPass1" });
    assert.equal(r.status, 401);
    assert.equal(r.body.message, "Invalid email or password");
  });
  it("gives the same error for an unknown email (no user enumeration)", async () => {
    const r = await api("POST", "/api/auth/login", { email: "nobody@example.com", password: "Password1" });
    assert.equal(r.status, 401);
    assert.equal(r.body.message, "Invalid email or password");
  });
});

describe("Protected routes", () => {
  it("rejects requests without a token (401)", async () => {
    assert.equal((await api("GET", "/api/applications")).status, 401);
    assert.equal((await api("GET", "/api/profile")).status, 401);
  });
  it("rejects an invalid token (401)", async () => {
    assert.equal((await api("GET", "/api/applications", undefined, "not.a.token")).status, 401);
  });
});

describe("Application CRUD", () => {
  it("creates an application (201)", async () => {
    const r = await api("POST", "/api/applications", newApp(), tokenA);
    assert.equal(r.status, 201);
    assert.equal(r.body.data.companyName, "Acme Corp");
    assert.equal(r.body.data.interviewDate, null);
    appId = r.body.data._id;
  });
  it("rejects invalid data (400) and saves nothing", async () => {
    const before = await Application.countDocuments();
    const r = await api("POST", "/api/applications", { companyName: "", status: "Nope", appliedDate: "x", companyWebsite: "ftp://x" }, tokenA);
    assert.equal(r.status, 400);
    for (const field of ["companyName", "jobTitle", "status", "appliedDate", "companyWebsite"]) assert.ok(r.body.errors[field], field);
    assert.equal(await Application.countDocuments(), before);
  });
  it("ignores a forged 'user' field in the body (mass assignment)", async () => {
    const other = await User.findOne({ email: userB.email });
    const r = await api("POST", "/api/applications", { ...newApp({ companyName: "Forge Inc" }), user: other._id.toString() }, tokenA);
    assert.equal(r.status, 201);
    const mine = await api("GET", "/api/applications?search=Forge", undefined, tokenA);
    assert.equal(mine.body.count, 1);
    await api("DELETE", `/api/applications/${r.body.data._id}`, undefined, tokenA);
  });
  it("reads one application", async () => {
    const r = await api("GET", `/api/applications/${appId}`, undefined, tokenA);
    assert.equal(r.status, 200);
    assert.equal(r.body.data.jobTitle, "Frontend Intern");
  });
  it("returns 400 for a malformed id and 404 for an unknown id", async () => {
    assert.equal((await api("GET", "/api/applications/123", undefined, tokenA)).status, 400);
    assert.equal((await api("GET", "/api/applications/64b64b64b64b64b64b64b64b", undefined, tokenA)).status, 404);
  });
  it("updates an application, including interview date", async () => {
    const r = await api("PUT", `/api/applications/${appId}`, newApp({ status: "Interview", interviewDate: day(5) }), tokenA);
    assert.equal(r.status, 200);
    assert.equal(r.body.data.status, "Interview");
    assert.equal(r.body.data.interviewDate.slice(0, 10), day(5));
  });
  it("clears the interview date when sent empty", async () => {
    const r = await api("PUT", `/api/applications/${appId}`, newApp({ status: "Applied", interviewDate: "" }), tokenA);
    assert.equal(r.body.data.interviewDate, null);
  });
  it("persists changes in the database", async () => {
    const doc = await Application.findById(appId);
    assert.equal(doc.status, "Applied");
  });
});

describe("Search, filter and sort", () => {
  before(async () => {
    await api("POST", "/api/applications", newApp({ companyName: "Globex", jobTitle: "Node Developer", status: "Interview", appliedDate: day(2), interviewDate: day(9), location: "Hyderabad" }), tokenA);
    await api("POST", "/api/applications", newApp({ companyName: "Initech", jobTitle: "QA Engineer", status: "Rejected", appliedDate: day(-3), location: "Pune" }), tokenA);
  });
  it("lists only the user's applications", async () => {
    const r = await api("GET", "/api/applications", undefined, tokenA);
    assert.equal(r.body.count, 3);
  });
  it("searches by company, title and location (case-insensitive)", async () => {
    assert.equal((await api("GET", "/api/applications?search=glob", undefined, tokenA)).body.count, 1);
    assert.equal((await api("GET", "/api/applications?search=QA", undefined, tokenA)).body.count, 1);
    assert.equal((await api("GET", "/api/applications?search=hyderabad", undefined, tokenA)).body.count, 1);
    assert.equal((await api("GET", "/api/applications?search=zzz", undefined, tokenA)).body.count, 0);
  });
  it("treats regex characters in search as plain text", async () => {
    const r = await api("GET", "/api/applications?search=.*", undefined, tokenA);
    assert.equal(r.status, 200);
    assert.equal(r.body.count, 0);
  });
  it("filters by status", async () => {
    const r = await api("GET", "/api/applications?status=Interview", undefined, tokenA);
    assert.equal(r.body.count, 1);
    assert.equal(r.body.data[0].companyName, "Globex");
  });
  it("rejects an invalid status filter (400)", async () => {
    assert.equal((await api("GET", "/api/applications?status=Hired", undefined, tokenA)).status, 400);
  });
  it("sorts by applied date (default newest first, and ascending)", async () => {
    const desc = await api("GET", "/api/applications", undefined, tokenA);
    assert.deepEqual(desc.body.data.map((a) => a.companyName), ["Globex", "Acme Corp", "Initech"]);
    const asc = await api("GET", "/api/applications?sort=appliedDate&order=asc", undefined, tokenA);
    assert.deepEqual(asc.body.data.map((a) => a.companyName), ["Initech", "Acme Corp", "Globex"]);
  });
  it("sorts by company name", async () => {
    const r = await api("GET", "/api/applications?sort=companyName&order=asc", undefined, tokenA);
    assert.deepEqual(r.body.data.map((a) => a.companyName), ["Acme Corp", "Globex", "Initech"]);
  });
  it("rejects an invalid sort field (400)", async () => {
    assert.equal((await api("GET", "/api/applications?sort=password", undefined, tokenA)).status, 400);
  });
  it("combines search + status filter", async () => {
    const r = await api("GET", "/api/applications?search=Initech&status=Interview", undefined, tokenA);
    assert.equal(r.body.count, 0);
  });
});

describe("User data isolation", () => {
  it("user B sees none of user A's applications", async () => {
    const r = await api("GET", "/api/applications", undefined, tokenB);
    assert.equal(r.body.count, 0);
  });
  it("user B cannot read user A's application (404)", async () => {
    assert.equal((await api("GET", `/api/applications/${appId}`, undefined, tokenB)).status, 404);
  });
  it("user B cannot update user A's application (404) and data is unchanged", async () => {
    const r = await api("PUT", `/api/applications/${appId}`, newApp({ companyName: "Hacked" }), tokenB);
    assert.equal(r.status, 404);
    assert.equal((await Application.findById(appId)).companyName, "Acme Corp");
  });
  it("user B cannot delete user A's application (404) and it still exists", async () => {
    assert.equal((await api("DELETE", `/api/applications/${appId}`, undefined, tokenB)).status, 404);
    assert.ok(await Application.findById(appId));
  });
});

describe("Delete", () => {
  it("deletes an application and it is gone from the database", async () => {
    const r = await api("DELETE", `/api/applications/${appId}`, undefined, tokenA);
    assert.equal(r.status, 200);
    assert.equal(await Application.findById(appId), null);
    assert.equal((await api("GET", `/api/applications/${appId}`, undefined, tokenA)).status, 404);
  });
});

describe("Profile", () => {
  it("returns the profile without password", async () => {
    const r = await api("GET", "/api/profile", undefined, tokenA);
    assert.equal(r.status, 200);
    assert.equal(r.body.data.user.email, userA.email);
    assert.equal(r.body.data.user.password, undefined);
  });
  it("updates name and email, and persists them", async () => {
    const r = await api("PUT", "/api/profile", { name: "Alice Updated", email: "alice.new@example.com" }, tokenA);
    assert.equal(r.status, 200);
    assert.equal((await User.findOne({ email: "alice.new@example.com" })).name, "Alice Updated");
  });
  it("rejects an email used by another account (409)", async () => {
    const r = await api("PUT", "/api/profile", { name: "Alice", email: userB.email }, tokenA);
    assert.equal(r.status, 409);
  });
  it("rejects invalid profile data (400)", async () => {
    assert.equal((await api("PUT", "/api/profile", { name: "", email: "x" }, tokenA)).status, 400);
  });
  it("rejects a password change with the wrong current password (400)", async () => {
    const r = await api("PUT", "/api/profile/password", { currentPassword: "Wrong1234", newPassword: "NewPass123" }, tokenA);
    assert.equal(r.status, 400);
  });
  it("changes the password; new one logs in, old one does not", async () => {
    const r = await api("PUT", "/api/profile/password", { currentPassword: userA.password, newPassword: "NewPass123" }, tokenA);
    assert.equal(r.status, 200);
    assert.equal((await api("POST", "/api/auth/login", { email: "alice.new@example.com", password: "NewPass123" })).status, 200);
    assert.equal((await api("POST", "/api/auth/login", { email: "alice.new@example.com", password: userA.password })).status, 401);
  });
});
