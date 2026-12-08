import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import type { Server } from "node:http";
import type { Express } from "express";

type JsonRecord = Record<string, unknown>;
type TestUser = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
};
type AuthResult = {
  token: string;
  user: JsonRecord;
};
type ApiResponse = {
  status: number;
  body: JsonRecord;
};

const testUri = process.env.TEST_MONGODB_URI;
const runId = randomUUID();
const phoneSeed = BigInt(`0x${runId.replaceAll("-", "").slice(0, 10)}`) % 1_000_000_000n;
const phoneFor = (ordinal: number) => `7${phoneSeed.toString().padStart(9, "0")}${ordinal}`;
const password = "RapidResQ-Test-Password-8";
const citizens: { a: TestUser; b: TestUser } = {
  a: {
    fullName: "F2.4.1 Citizen A",
    email: `f241.${runId}.citizen-a@rapidresq.test`,
    phone: phoneFor(1),
    password,
  },
  b: {
    fullName: "F2.4.1 Citizen B",
    email: `f241.${runId}.citizen-b@rapidresq.test`,
    phone: phoneFor(2),
    password,
  },
};
const applicants: { approve: TestUser; reject: TestUser } = {
  approve: {
    fullName: "F2.4.2 Applicant Approval",
    email: `f242.${runId}.approve@rapidresq.test`,
    phone: phoneFor(5),
    password,
  },
  reject: {
    fullName: "F2.4.2 Applicant Rejection",
    email: `f242.${runId}.reject@rapidresq.test`,
    phone: phoneFor(6),
    password,
  },
};
const admin: TestUser = {
  fullName: "F2.4.1 Admin Fixture",
  email: `f241.${runId}.admin@rapidresq.test`,
  phone: phoneFor(3),
  password,
};
const responder: TestUser = {
  fullName: "F2.4.1 Responder Fixture",
  email: `f241.${runId}.responder@rapidresq.test`,
  phone: phoneFor(4),
  password,
};
const inactiveUser: TestUser = {
  fullName: "F2.5.1 Inactive User",
  email: `f251.${runId}.inactive@rapidresq.test`,
  phone: phoneFor(7),
  password,
};
const unapprovedResponder: TestUser = {
  fullName: "F2.5.1 Pending Responder",
  email: `f251.${runId}.pending-responder@rapidresq.test`,
  phone: phoneFor(8),
  password,
};
const otherResponder: TestUser = {
  fullName: "F2.5.2 Other Responder",
  email: `f252.${runId}.other-responder@rapidresq.test`,
  phone: phoneFor(9),
  password,
};
const testEmails = [citizens.a.email, citizens.b.email, applicants.approve.email, applicants.reject.email, admin.email, responder.email, inactiveUser.email, unapprovedResponder.email, otherResponder.email];
let app: Express;
let server: Server | undefined;
let socketServer: import("../src/core/socket/socket").AuthenticatedSocketServer | undefined;
let socketModule: typeof import("../src/core/socket/socket");
let baseUrl = "";
let mongoose: typeof import("mongoose").default;
let UserModel: typeof import("../src/modules/users/user.model").User;
let EmergencyModel: typeof import("../src/modules/emergency/emergency.model").Emergency;
let TimelineModel: typeof import("../src/modules/timeline/timeline.model").Timeline;
let NotificationModel: typeof import("../src/modules/notifications/notification.model").Notification;
let modelsReady = false;
let citizenAToken = "";
let citizenBToken = "";
let adminToken = "";
let responderToken = "";
let otherResponderToken = "";
let citizenAId = "";
let citizenBId = "";
let approvalApplicantToken = "";
let rejectionApplicantToken = "";
let approvalApplicantId = "";
let rejectionApplicantId = "";
let adminId = "";
let responderId = "";
let otherResponderId = "";
let inactiveUserId = "";
let unapprovedResponderId = "";
let emergencyId = "";

function validateTestDatabaseUri(uri: string | undefined): asserts uri is string {
  if (!uri) {
    throw new Error("TEST_MONGODB_URI is required; no database connection was attempted.");
  }

  let databaseName = "";
  try {
    databaseName = decodeURIComponent(new URL(uri).pathname.replace(/^\//, ""));
  } catch {
    throw new Error("TEST_MONGODB_URI must be a valid MongoDB URI with an explicit test database name.");
  }

  const normalized = databaseName.toLowerCase();
  const isTestDatabase = /(^|[_-])test($|[_-])/.test(normalized);
  const isKnownNonTestDatabase = /(^|[_-])(dev|development|prod|production)($|[_-])/.test(normalized);
  if (!databaseName || !isTestDatabase || isKnownNonTestDatabase) {
    throw new Error("TEST_MONGODB_URI database name must be test-marked and cannot be a development or production database.");
  }
}

function asRecord(value: unknown, label: string): JsonRecord {
  assert.equal(typeof value, "object", `${label} should be an object`);
  assert.notEqual(value, null, `${label} should not be null`);
  assert.equal(Array.isArray(value), false, `${label} should not be an array`);
  return value as JsonRecord;
}

function authFrom(body: JsonRecord): AuthResult {
  const data = asRecord(body.data, "auth response data");
  const user = asRecord(data.user, "auth response user");
  assert.equal(typeof data.token, "string", "auth response should include a token");
  return { token: data.token as string, user };
}

function idFrom(value: unknown, label: string): string {
  if (typeof value === "string") return value;
  const record = asRecord(value, label);
  const id = record._id ?? record.id;
  assert.equal(typeof id, "string", `${label} should include an id`);
  return id as string;
}

async function request(
  path: string,
  options: { method?: string; token?: string; body?: JsonRecord } = {},
): Promise<ApiResponse> {
  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  const text = await response.text();
  let body: JsonRecord;
  try {
    body = asRecord(JSON.parse(text) as unknown, "API response");
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Expected JSON from ${path}, received HTTP ${response.status}.`);
    }
    throw error;
  }
  return { status: response.status, body };
}

function emergencyPayload(overrides: JsonRecord = {}): JsonRecord {
  return {
    title: "Smoke reported near test station",
    description: "Test report describing smoke and requesting emergency assistance.",
    category: "fire",
    priority: 3,
    location: { type: "Point", coordinates: [77.5946, 12.9716] },
    ...overrides,
  };
}

type SocketHandshake = {
  client: WebSocket;
  packet: string;
  socketId?: string;
  events: Array<{ name: string; payload: JsonRecord }>;
  waiters: Map<string, (payload: JsonRecord) => void>;
};

async function connectSocket(auth: JsonRecord): Promise<SocketHandshake> {
  const client = new WebSocket(`${baseUrl.replace(/^http/, "ws")}/socket.io/?EIO=4&transport=websocket`);
  const events: SocketHandshake["events"] = [];
  const waiters: SocketHandshake["waiters"] = new Map();

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      client.close();
      reject(new Error("Socket.IO connection did not complete within five seconds."));
    }, 5000);

    client.addEventListener("error", () => {
      clearTimeout(timeout);
      reject(new Error("Socket.IO WebSocket transport failed."));
    }, { once: true });

    client.addEventListener("message", (event) => {
      const packet = String(event.data);
      if (packet.startsWith("42")) {
        const [name, rawPayload] = JSON.parse(packet.slice(2)) as [unknown, unknown];
        if (typeof name === "string") {
          const payload = asRecord(rawPayload, `Socket.IO ${name} payload`);
          events.push({ name, payload });
          waiters.get(name)?.(payload);
        }
        return;
      }
      if (packet.startsWith("0")) {
        client.send(`40${JSON.stringify(auth)}`);
        return;
      }

      if (packet.startsWith("40") || packet.startsWith("44")) {
        clearTimeout(timeout);
        let socketId: string | undefined;
        if (packet.startsWith("40")) {
          const acknowledgement = JSON.parse(packet.slice(2)) as JsonRecord;
          socketId = typeof acknowledgement.sid === "string" ? acknowledgement.sid : undefined;
        }
        resolve({ client, packet, events, waiters, ...(socketId ? { socketId } : {}) });
      }
    });
  });
}

async function waitForSocketEvent(
  attempt: SocketHandshake,
  eventName: string,
  timeoutMs = 1500,
): Promise<JsonRecord> {
  const alreadyReceived = attempt.events.find((event) => event.name === eventName);
  if (alreadyReceived) return alreadyReceived.payload;

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      attempt.waiters.delete(eventName);
      reject(new Error(`Timed out waiting for Socket.IO event ${eventName}.`));
    }, timeoutMs);
    attempt.waiters.set(eventName, (payload) => {
      clearTimeout(timeout);
      attempt.waiters.delete(eventName);
      resolve(payload);
    });
  });
}

async function assertNoSocketEvent(attempt: SocketHandshake, eventName: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 75));
  assert.equal(
    attempt.events.some((event) => event.name === eventName),
    false,
    `socket must not receive ${eventName}`,
  );
}

function clearSocketEvents(...attempts: SocketHandshake[]): void {
  for (const attempt of attempts) attempt.events.length = 0;
}

function socketFromAttempt(attempt: SocketHandshake) {
  assert.ok(attempt.socketId, "connected socket should expose its server socket id");
  assert.ok(socketServer, "test Socket.IO server should be initialized");
  const socket = socketServer.sockets.sockets.get(attempt.socketId);
  assert.ok(socket, "connected socket should remain on the test server");
  return socket;
}

function assertRealtimePayload(
  payload: JsonRecord,
  emergencyIdValue: string,
  expectedStatus: string,
): void {
  assert.deepEqual(Object.keys(payload).sort(), [
    "category",
    "emergencyId",
    "occurredAt",
    "priority",
    "status",
  ]);
  assert.equal(payload.emergencyId, emergencyIdValue);
  assert.equal(payload.status, expectedStatus);
  assert.equal(typeof payload.category, "string");
  assert.equal(typeof payload.priority, "number");
  assert.equal(typeof payload.occurredAt, "string");
}

function closeSocket(client: WebSocket): void {
  if (client.readyState === WebSocket.OPEN || client.readyState === WebSocket.CONNECTING) {
    client.close();
  }
}

async function assertSocketIdentity(
  auth: JsonRecord,
  expectedUserId: string,
  expectedRole: string,
): Promise<void> {
  const attempt = await connectSocket(auth);
  try {
    assert.ok(attempt.packet.startsWith("40"), "valid credentials should connect");
    assert.ok(attempt.socketId, "successful connection should include a socket id");
    assert.ok(socketServer, "test Socket.IO server should be initialized");
    const socket = socketServer.sockets.sockets.get(attempt.socketId);
    assert.ok(socket, "authenticated socket should be present on the server");
    assert.deepEqual(socket.data.identity, {
      userId: expectedUserId,
      role: expectedRole,
    });
  } finally {
    closeSocket(attempt.client);
  }
}

function responderApplicationPayload(overrides: JsonRecord = {}): JsonRecord {
  return {
    organization: "North District Volunteer Response",
    experienceYears: 4,
    qualifications: "Emergency medical response certification",
    serviceArea: "North district",
    motivation: "I want to support coordinated emergency response in my community.",
    ...overrides,
  };
}

async function login(user: TestUser): Promise<AuthResult> {
  const response = await request("/api/v1/auth/login", {
    method: "POST",
    body: { email: user.email, password: user.password },
  });
  assert.equal(response.status, 200, "fixture login should succeed");
  return authFrom(response.body);
}

before(async () => {
  validateTestDatabaseUri(testUri);
  process.env.NODE_ENV = "test";
  process.env.MONGODB_URI = testUri;
  process.env.JWT_SECRET = randomUUID() + randomUUID();
  process.env.JWT_EXPIRES_IN = "10m";

  try {
    const mongooseModule = await import("mongoose");
    mongoose = mongooseModule.default;
    await mongoose.connect(testUri, { serverSelectionTimeoutMS: 5000 });
    const [appModule, users, roles, emergencies, timeline, notifications] = await Promise.all([
      import("../src/app"),
      import("../src/modules/users/user.model"),
      import("../src/modules/users/user.types"),
      import("../src/modules/emergency/emergency.model"),
      import("../src/modules/timeline/timeline.model"),
      import("../src/modules/notifications/notification.model"),
    ]);
    app = appModule.default;
    UserModel = users.User;
    EmergencyModel = emergencies.Emergency;
    TimelineModel = timeline.Timeline;
    NotificationModel = notifications.Notification;
    modelsReady = true;

    const adminFixture = await UserModel.create({
      fullName: admin.fullName,
      email: admin.email,
      phone: admin.phone,
      password: admin.password,
      role: roles.UserRole.ADMIN,
    });
    adminId = adminFixture._id.toString();
    const responderFixture = await UserModel.create({
      fullName: responder.fullName,
      email: responder.email,
      phone: responder.phone,
      password: responder.password,
      role: roles.UserRole.RESPONDER,
      responderApplicationStatus: "approved",
      availability: "available",
    });
    responderId = responderFixture._id.toString();

    const inactiveFixture = await UserModel.create({
      fullName: inactiveUser.fullName,
      email: inactiveUser.email,
      phone: inactiveUser.phone,
      password: inactiveUser.password,
      isActive: false,
    });
    inactiveUserId = inactiveFixture._id.toString();
    const pendingResponderFixture = await UserModel.create({
      fullName: unapprovedResponder.fullName,
      email: unapprovedResponder.email,
      phone: unapprovedResponder.phone,
      password: unapprovedResponder.password,
      role: roles.UserRole.RESPONDER,
      responderApplicationStatus: "pending",
    });
    unapprovedResponderId = pendingResponderFixture._id.toString();
    const otherResponderFixture = await UserModel.create({
      fullName: otherResponder.fullName,
      email: otherResponder.email,
      phone: otherResponder.phone,
      password: otherResponder.password,
      role: roles.UserRole.RESPONDER,
      responderApplicationStatus: "approved",
      availability: "available",
    });
    otherResponderId = otherResponderFixture._id.toString();

    server = app.listen(0);
    socketModule = await import("../src/core/socket/socket");
    socketServer = socketModule.initializeSocket(server);
    await new Promise<void>((resolve, reject) => {
      if (!server) return reject(new Error("Test HTTP server was not created."));
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string", "test server should have a TCP address");
    baseUrl = `http://127.0.0.1:${address.port}`;
  } catch {
    throw new Error("F2.5.1 setup failed. Check the dedicated test MongoDB service and configuration; connection details are omitted.");
  }
}, { timeout: 15000 });

after(async () => {
  if (socketServer) {
    await new Promise<void>((resolve) => socketServer?.close(() => resolve()));
  } else if (server) {
    await new Promise<void>((resolve) => server?.close(() => resolve()));
  }
  if (mongoose?.connection.readyState === 1) {
    try {
      if (modelsReady) {
        const users = await UserModel.find({ email: { $in: testEmails } }).select("_id").lean();
        const userIds = users.map((user) => user._id);
        const emergencies = await EmergencyModel.find({ reportedBy: { $in: userIds } }).select("_id").lean();
        const emergencyIds = emergencies.map((emergency) => emergency._id);
        if (emergencyIds.length > 0) {
          await TimelineModel.deleteMany({ emergencyId: { $in: emergencyIds } });
          await EmergencyModel.deleteMany({ _id: { $in: emergencyIds } });
        }
        if (userIds.length > 0) {
          await NotificationModel.deleteMany({ recipient: { $in: userIds } });
          await UserModel.deleteMany({ _id: { $in: userIds } });
        }
      }
    } finally {
      await mongoose.disconnect();
    }
  }
});

test("citizen authentication, responder applications, emergency authorization, and lifecycle integration", { timeout: 120000 }, async (context) => {
  await context.test("registration is citizen-only; login and /me return safe role data", async () => {
    const registerA = await request("/api/v1/auth/register", {
      method: "POST",
      body: { ...citizens.a, role: "admin" },
    });
    assert.equal(registerA.status, 201);
    const resultA = authFrom(registerA.body);
    assert.equal(resultA.user.role, "citizen", "public registration must not assign admin role");
    citizenAToken = resultA.token;
    citizenAId = idFrom(resultA.user.id, "registered Citizen A");

    const duplicate = await request("/api/v1/auth/register", {
      method: "POST",
      body: { ...citizens.a, role: "citizen" },
    });
    assert.equal(duplicate.status, 400, "duplicate email should be rejected");

    const registerB = await request("/api/v1/auth/register", {
      method: "POST",
      body: { ...citizens.b, role: "responder" },
    });
    assert.equal(registerB.status, 201);
    const resultB = authFrom(registerB.body);
    assert.equal(resultB.user.role, "citizen", "public registration must not assign responder role");
    citizenBToken = resultB.token;
    citizenBId = idFrom(resultB.user.id, "registered Citizen B");

    const approveApplicant = await request("/api/v1/auth/register", {
      method: "POST", body: applicants.approve,
    });
    assert.equal(approveApplicant.status, 201);
    const approveApplicantAuth = authFrom(approveApplicant.body);
    approvalApplicantToken = approveApplicantAuth.token;
    approvalApplicantId = idFrom(approveApplicantAuth.user.id, "approval applicant");

    const rejectApplicant = await request("/api/v1/auth/register", {
      method: "POST", body: applicants.reject,
    });
    assert.equal(rejectApplicant.status, 201);
    const rejectApplicantAuth = authFrom(rejectApplicant.body);
    rejectionApplicantToken = rejectApplicantAuth.token;
    rejectionApplicantId = idFrom(rejectApplicantAuth.user.id, "rejection applicant");

    const validLogin = await login(citizens.a);
    assert.equal(validLogin.user.role, "citizen");
    citizenAToken = validLogin.token;
    const invalidLogin = await request("/api/v1/auth/login", {
      method: "POST",
      body: { email: citizens.a.email, password: "incorrect-password" },
    });
    assert.equal(invalidLogin.status, 401);

    const me = await request("/api/v1/auth/me", { token: citizenAToken });
    assert.equal(me.status, 200);
    const meData = asRecord(me.body.data, "/auth/me data");
    assert.equal(meData.role, "citizen");
    assert.equal(meData.email, citizens.a.email);
    assert.equal("password" in meData, false, "/auth/me must not expose a password");

    const adminLogin = await login(admin);
    const responderLogin = await login(responder);
    const otherResponderLogin = await login(otherResponder);
    adminToken = adminLogin.token;
    responderToken = responderLogin.token;
    otherResponderToken = otherResponderLogin.token;
    assert.equal(adminLogin.user.role, "admin");
    assert.equal(responderLogin.user.role, "responder");
  });

  await context.test("Socket.IO rejects missing, malformed, invalid, expired, and unknown-user tokens", async (socketContext) => {
    const jwtModule = await import("jsonwebtoken");
    const jwt = jwtModule.default;
    const jwtSecret = process.env.JWT_SECRET;
    assert.ok(jwtSecret, "test JWT secret should be configured");
    const expiredToken = jwt.sign({ id: citizenAId }, jwtSecret, { expiresIn: -1 });
    const invalidSignatureToken = jwt.sign({ id: citizenAId }, `${jwtSecret}-wrong`);
    const { generateToken } = await import("../src/utils/jwt");
    const nonexistentUserToken = generateToken({
      id: "000000000000000000000001",
      email: "missing@rapidresq.test",
      role: "admin",
    });
    const citizenTokenWithStaleRole = generateToken({
      id: citizenAId,
      email: citizens.a.email,
      role: "admin",
    });

    const rejectionCases: Array<{ name: string; auth: JsonRecord }> = [
      { name: "missing token", auth: {} },
      { name: "malformed token", auth: { token: "not-a-jwt" } },
      { name: "non-string token", auth: { token: 42 } },
      { name: "invalid token", auth: { token: invalidSignatureToken } },
      { name: "expired token", auth: { token: expiredToken } },
      { name: "valid token for nonexistent user", auth: { token: nonexistentUserToken } },
      { name: "inactive user", auth: { token: generateToken({ id: idFrom(inactiveUserId, "inactive user"), email: inactiveUser.email, role: "admin" }) } },
      { name: "unapproved responder", auth: { token: generateToken({ id: idFrom(unapprovedResponderId, "unapproved responder"), email: unapprovedResponder.email, role: "admin" }) } },
    ];

    for (const rejectionCase of rejectionCases) {
      await socketContext.test(rejectionCase.name, async () => {
        const attempt = await connectSocket(rejectionCase.auth);
        try {
          assert.ok(attempt.packet.startsWith("44"), "invalid credentials must be rejected before connection");
        } finally {
          closeSocket(attempt.client);
        }
      });
    }

    await socketContext.test("valid citizen identity comes from the database, not client fields", async () => {
      await assertSocketIdentity(
        { token: citizenTokenWithStaleRole, userId: adminId, role: "admin" },
        citizenAId,
        "citizen",
      );
    });
    await socketContext.test("valid admin receives the database role", async () => {
      await assertSocketIdentity({ token: adminToken }, adminId, "admin");
    });
    await socketContext.test("valid approved responder receives the database role", async () => {
      await assertSocketIdentity({ token: responderToken }, responderId, "responder");
    });
  });

  await context.test("citizens can submit one validated responder application but remain citizens while pending", async () => {
    const noToken = await request("/api/v1/responders/applications", {
      method: "POST", body: responderApplicationPayload(),
    });
    assert.equal(noToken.status, 401);

    const invalid = await request("/api/v1/responders/applications", {
      method: "POST", token: approvalApplicantToken,
      body: responderApplicationPayload({ experienceYears: -1, role: "admin" }),
    });
    assert.equal(invalid.status, 400);

    const submitA = await request("/api/v1/responders/applications", {
      method: "POST", token: approvalApplicantToken,
      body: responderApplicationPayload({ role: "responder" }),
    });
    assert.equal(submitA.status, 201);
    const applicationA = asRecord(submitA.body.data, "submitted Citizen A application");
    assert.equal(applicationA.role, "citizen", "application submission must not assign responder role");
    assert.equal(applicationA.responderApplicationStatus, "pending");
    assert.equal(idFrom(applicationA._id, "approval application"), approvalApplicantId);

    const duplicate = await request("/api/v1/responders/applications", {
      method: "POST", token: approvalApplicantToken, body: responderApplicationPayload(),
    });
    assert.equal(duplicate.status, 409, "one account cannot create multiple applications");

    const submitB = await request("/api/v1/responders/applications", {
      method: "POST", token: rejectionApplicantToken, body: responderApplicationPayload({ organization: "East District Volunteer Unit" }),
    });
    assert.equal(submitB.status, 201);
    const applicationB = asRecord(submitB.body.data, "submitted Citizen B application");
    assert.equal(applicationB.role, "citizen");
    assert.equal(applicationB.responderApplicationStatus, "pending");

    const pendingProfile = await request(`/api/v1/responders/${approvalApplicantId}`, { token: approvalApplicantToken });
    assert.equal(pendingProfile.status, 403, "pending applicants cannot read responder profiles");
    const pendingAvailability = await request(`/api/v1/responders/${approvalApplicantId}/availability`, {
      method: "PATCH", token: approvalApplicantToken, body: { availability: "available" },
    });
    assert.equal(pendingAvailability.status, 403, "pending applicants cannot call responder operations");

    const pendingMe = await request("/api/v1/auth/me", { token: approvalApplicantToken });
    const pendingMeData = asRecord(pendingMe.body.data, "pending applicant profile");
    assert.equal(pendingMeData.role, "citizen");
    assert.equal(pendingMeData.responderApplicationStatus, "pending");
  });

  await context.test("only Admins can approve or reject; approval grants access and rejection does not", async () => {
    const citizenList = await request("/api/v1/responders/applications", { token: approvalApplicantToken });
    assert.equal(citizenList.status, 403, "citizens cannot list responder applications");
    const pendingList = await request("/api/v1/responders/applications", { token: adminToken });
    assert.equal(pendingList.status, 200);
    const pendingApplications = pendingList.body.data as unknown[];
    assert.equal(pendingApplications.length, 2);
    const pendingRecord = asRecord(pendingApplications[0], "pending application");
    assert.equal("password" in pendingRecord, false, "Admin application list must not expose password hashes");

    const nonAdminReview = await request(`/api/v1/responders/applications/${approvalApplicantId}/approve`, {
      method: "PATCH", token: approvalApplicantToken,
    });
    assert.equal(nonAdminReview.status, 403);

    const approved = await request(`/api/v1/responders/applications/${approvalApplicantId}/approve`, {
      method: "PATCH", token: adminToken,
    });
    assert.equal(approved.status, 200);
    const approvedUser = asRecord(approved.body.data, "approved responder");
    assert.equal(approvedUser.role, "responder");
    assert.equal(approvedUser.responderApplicationStatus, "approved");

    const repeatedApproval = await request(`/api/v1/responders/applications/${approvalApplicantId}/approve`, {
      method: "PATCH", token: adminToken,
    });
    assert.equal(repeatedApproval.status, 409, "review decisions can only be made once");

    const approvedMe = await request("/api/v1/auth/me", { token: approvalApplicantToken });
    const approvedMeData = asRecord(approvedMe.body.data, "approved applicant profile");
    assert.equal(approvedMeData.role, "responder", "the server must reflect approved role on existing sessions");
    assert.equal(approvedMeData.responderApplicationStatus, "approved");
    const approvedResponderProfile = await request(`/api/v1/responders/${approvalApplicantId}`, { token: approvalApplicantToken });
    assert.equal(approvedResponderProfile.status, 200);

    const rejected = await request(`/api/v1/responders/applications/${rejectionApplicantId}/reject`, {
      method: "PATCH", token: adminToken,
      body: { reason: "Required certification details were not provided." },
    });
    assert.equal(rejected.status, 200);
    const rejectedUser = asRecord(rejected.body.data, "rejected applicant");
    assert.equal(rejectedUser.role, "citizen");
    assert.equal(rejectedUser.responderApplicationStatus, "rejected");

    const rejectedMe = await request("/api/v1/auth/me", { token: rejectionApplicantToken });
    const rejectedMeData = asRecord(rejectedMe.body.data, "rejected applicant profile");
    assert.equal(rejectedMeData.role, "citizen");
    assert.equal(rejectedMeData.responderApplicationStatus, "rejected");
    assert.equal(rejectedMeData.responderApplicationRejectionReason, "Required certification details were not provided.");
    const rejectedResponderProfile = await request(`/api/v1/responders/${rejectionApplicantId}`, { token: rejectionApplicantToken });
    assert.equal(rejectedResponderProfile.status, 403, "rejected applicants must not access responder functions");

    const pendingAfterReviews = await request("/api/v1/responders/applications", { token: adminToken });
    assert.equal((pendingAfterReviews.body.data as unknown[]).length, 0);
  });

  await context.test("protected emergency APIs reject unauthenticated callers", async () => {
    assert.equal((await request("/api/v1/emergency")).status, 401);
    assert.equal((await request("/api/v1/emergency/not-an-id")).status, 401);
    assert.equal((await request("/api/v1/emergency", { method: "POST", body: emergencyPayload() })).status, 401);
  });

  await context.test("emergency creation validates required fields, category, and GeoJSON location", async () => {
    const missing = await request("/api/v1/emergency", { method: "POST", token: citizenAToken, body: { title: "Missing fields" } });
    assert.equal(missing.status, 400);
    const badCategory = await request("/api/v1/emergency", {
      method: "POST", token: citizenAToken, body: emergencyPayload({ category: "unknown" }),
    });
    assert.equal(badCategory.status, 400);
    const badLocation = await request("/api/v1/emergency", {
      method: "POST", token: citizenAToken,
      body: emergencyPayload({ location: { type: "LineString", coordinates: [77.5] } }),
    });
    assert.equal(badLocation.status, 400);
    const invalidList = await request("/api/v1/emergency", { token: citizenAToken });
    const invalidListData = asRecord(invalidList.body.data, "empty citizen list");
    assert.equal((invalidListData.emergencies as unknown[]).length, 0, "invalid requests must not create records");
  });

  await context.test("citizens can create and read only their own emergency records", async () => {
    const create = await request("/api/v1/emergency", {
      method: "POST",
      token: citizenAToken,
      body: emergencyPayload({ reportedBy: citizenBId }),
    });
    assert.equal(create.status, 201);
    const created = asRecord(create.body.data, "created emergency");
    emergencyId = idFrom(created._id, "created emergency");
    assert.equal(idFrom(created.reportedBy, "emergency reporter"), citizenAId, "request body must not spoof reporter identity");
    assert.equal(created.category, "fire");
    assert.deepEqual(created.location, { type: "Point", coordinates: [77.5946, 12.9716] });

    const ownList = await request("/api/v1/emergency", { token: citizenAToken });
    assert.equal(ownList.status, 200);
    const ownListData = asRecord(ownList.body.data, "Citizen A emergency list");
    assert.equal((ownListData.emergencies as unknown[]).length, 1);

    const otherList = await request("/api/v1/emergency", { token: citizenBToken });
    assert.equal(otherList.status, 200);
    const otherListData = asRecord(otherList.body.data, "Citizen B emergency list");
    assert.equal((otherListData.emergencies as unknown[]).length, 0);

    const ownDetail = await request(`/api/v1/emergency/${emergencyId}`, { token: citizenAToken });
    assert.equal(ownDetail.status, 200);
    const ownData = asRecord(ownDetail.body.data, "Citizen A emergency detail");
    assert.equal(idFrom(ownData.reportedBy, "detail reporter"), citizenAId);

    const otherDetail = await request(`/api/v1/emergency/${emergencyId}`, { token: citizenBToken });
    assert.equal(otherDetail.status, 403, "another citizen must not read the emergency detail");
  });

  await context.test("citizens cannot use admin operations or responder lifecycle routes", async () => {
    const adminOnlyCalls: Array<Promise<ApiResponse>> = [
      request(`/api/v1/emergency/${emergencyId}`, { method: "PATCH", token: citizenAToken, body: { title: "Unauthorized edit" } }),
      request(`/api/v1/emergency/${emergencyId}/status`, { method: "PATCH", token: citizenAToken, body: { status: "completed" } }),
      request(`/api/v1/emergency/${emergencyId}/assign`, { method: "PATCH", token: citizenAToken, body: { responderId } }),
      request(`/api/v1/emergency/${emergencyId}/auto-assign`, { method: "POST", token: citizenAToken }),
      request(`/api/v1/emergency/${emergencyId}`, { method: "DELETE", token: citizenAToken }),
      request(`/api/v1/emergency/${emergencyId}/accept`, { method: "PATCH", token: citizenAToken }),
    ];
    const results = await Promise.all(adminOnlyCalls);
    assert.deepEqual(results.map((result) => result.status), [403, 403, 403, 403, 403, 403]);

    const otherCitizenCancel = await request(`/api/v1/emergency/${emergencyId}/cancel`, { method: "PATCH", token: citizenBToken });
    assert.equal(otherCitizenCancel.status, 403, "only the reporting citizen may cancel their report");
  });

  await context.test("admin authorization and responder lifecycle remain functional", async () => {
    const adminUpdate = await request(`/api/v1/emergency/${emergencyId}`, {
      method: "PATCH", token: adminToken, body: { title: "Admin reviewed test report" },
    });
    assert.equal(adminUpdate.status, 200, "admin emergency update should remain available");

    const adminStatusNoop = await request(`/api/v1/emergency/${emergencyId}/status`, {
      method: "PATCH", token: adminToken, body: { status: "pending" },
    });
    assert.equal(adminStatusNoop.status, 200);
    const adminStatusTransition = await request(`/api/v1/emergency/${emergencyId}/status`, {
      method: "PATCH", token: adminToken, body: { status: "accepted" },
    });
    assert.equal(adminStatusTransition.status, 409, "status transitions remain on dedicated lifecycle operations");

    const assignment = await request(`/api/v1/emergency/${emergencyId}/assign`, {
      method: "PATCH", token: adminToken, body: { responderId },
    });
    assert.equal(assignment.status, 200, "admin responder assignment should remain available");

    const prematureStart = await request(`/api/v1/emergency/${emergencyId}/start`, {
      method: "PATCH", token: responderToken,
    });
    assert.equal(prematureStart.status, 409, "responder cannot start before accepting the assignment");

    const assignedList = await request("/api/v1/emergency", { token: responderToken });
    assert.equal(assignedList.status, 200);
    const assignedData = asRecord(assignedList.body.data, "responder emergency list");
    assert.equal((assignedData.emergencies as unknown[]).length, 1);

    const accept = await request(`/api/v1/emergency/${emergencyId}/accept`, { method: "PATCH", token: responderToken });
    assert.equal(accept.status, 200, "assigned responder should be able to accept the emergency");
    const start = await request(`/api/v1/emergency/${emergencyId}/start`, { method: "PATCH", token: responderToken });
    assert.equal(start.status, 200, "assigned responder should be able to start an accepted emergency");
    const complete = await request(`/api/v1/emergency/${emergencyId}/complete`, { method: "PATCH", token: responderToken });
    assert.equal(complete.status, 200, "assigned responder should be able to complete an in-progress emergency");

    const adminCannotUseResponderLifecycle = await request(`/api/v1/emergency/${emergencyId}/accept`, { method: "PATCH", token: adminToken });
    assert.equal(adminCannotUseResponderLifecycle.status, 403);
  });

  await context.test("emergency realtime events use authorized rooms and follow successful persistence", async (eventContext) => {
    const eventClients = {
      admin: await connectSocket({ token: adminToken }),
      citizenA: await connectSocket({ token: citizenAToken }),
      citizenB: await connectSocket({ token: citizenBToken }),
      responder: await connectSocket({ token: responderToken }),
      otherResponder: await connectSocket({ token: otherResponderToken }),
    };
    const allClients = Object.values(eventClients);
    const eventNames = socketModule.emergencyRealtimeEvents;

    try {
      for (const attempt of allClients) {
        assert.ok(attempt.packet.startsWith("40"), "event test users should authenticate");
      }

      const citizenARooms = socketFromAttempt(eventClients.citizenA).rooms;
      assert.ok(citizenARooms.has(`user:${citizenAId}`));
      assert.equal(citizenARooms.has("role:admin"), false);
      const adminRooms = socketFromAttempt(eventClients.admin).rooms;
      assert.ok(adminRooms.has(`user:${adminId}`));
      assert.ok(adminRooms.has("role:admin"));
      const responderRooms = socketFromAttempt(eventClients.responder).rooms;
      assert.ok(responderRooms.has(`user:${responderId}`));
      assert.equal(responderRooms.has("role:admin"), false);
      assert.equal(responderRooms.has(`user:${otherResponderId}`), false);

      eventClients.citizenB.client.send(`42${JSON.stringify(["room:join", `user:${citizenAId}`])}`);
      await new Promise((resolve) => setTimeout(resolve, 40));
      assert.equal(socketFromAttempt(eventClients.citizenB).rooms.has(`user:${citizenAId}`), false);

      const expectDelivery = async (
        eventName: string,
        emergencyIdValue: string,
        status: string,
        recipients: SocketHandshake[],
        excluded: SocketHandshake[],
      ) => {
        const payloads = await Promise.all(recipients.map((attempt) => waitForSocketEvent(attempt, eventName)));
        for (const payload of payloads) assertRealtimePayload(payload, emergencyIdValue, status);
        await new Promise((resolve) => setTimeout(resolve, 50));
        for (const attempt of recipients) {
          assert.equal(attempt.events.filter((event) => event.name === eventName).length, 1, `${eventName} should be emitted once per recipient`);
        }
        for (const attempt of excluded) await assertNoSocketEvent(attempt, eventName);
        clearSocketEvents(...allClients);
      };

      await eventContext.test("created event is private to the reporter and available to admins", async () => {
        const failedCreateCount = eventClients.admin.events.length;
        const emergencyRepositoryModule = await import("../src/modules/emergency/emergency.repository");
        const originalCreate = emergencyRepositoryModule.EmergencyRepository.prototype.create;
        emergencyRepositoryModule.EmergencyRepository.prototype.create = async () => {
          throw new Error("Simulated emergency create failure");
        };
        let failedCreate: ApiResponse;
        try {
          failedCreate = await request("/api/v1/emergency", {
            method: "POST", token: citizenAToken, body: emergencyPayload({ title: "Must not emit" }),
          });
        } finally {
          emergencyRepositoryModule.EmergencyRepository.prototype.create = originalCreate;
        }
        assert.equal(failedCreate.status, 500);
        await new Promise((resolve) => setTimeout(resolve, 75));
        assert.equal(eventClients.admin.events.length, failedCreateCount, "failed persistence must not emit an event");
        assert.equal(eventClients.citizenA.events.length, 0);

        const created = await request("/api/v1/emergency", {
          method: "POST", token: citizenAToken, body: emergencyPayload({ title: "Realtime event report" }),
        });
        assert.equal(created.status, 201);
        const emergencyIdValue = idFrom(asRecord(created.body.data, "created realtime emergency")._id, "created realtime emergency");
        await expectDelivery(eventNames.created, emergencyIdValue, "pending", [eventClients.admin, eventClients.citizenA], [eventClients.citizenB, eventClients.responder, eventClients.otherResponder]);
      });

      const createdForAssignment = await request("/api/v1/emergency", {
        method: "POST", token: citizenAToken, body: emergencyPayload({ title: "Assignment event report" }),
      });
      assert.equal(createdForAssignment.status, 201);
      const assignmentEmergencyId = idFrom(asRecord(createdForAssignment.body.data, "assignment emergency")._id, "assignment emergency");
      await Promise.all([waitForSocketEvent(eventClients.admin, eventNames.created), waitForSocketEvent(eventClients.citizenA, eventNames.created)]);
      clearSocketEvents(...allClients);

      await eventContext.test("assigned, accepted, started, and completed events follow persisted transitions", async () => {
        const emergencyRepositoryModule = await import("../src/modules/emergency/emergency.repository");
        const originalAssign = emergencyRepositoryModule.EmergencyRepository.prototype.assignResponderSafely;
        emergencyRepositoryModule.EmergencyRepository.prototype.assignResponderSafely = async () => {
          throw new Error("Simulated assignment database failure");
        };
        let failedAssignment: ApiResponse;
        try {
          failedAssignment = await request(`/api/v1/emergency/${assignmentEmergencyId}/assign`, {
            method: "PATCH", token: adminToken, body: { responderId },
          });
        } finally {
          emergencyRepositoryModule.EmergencyRepository.prototype.assignResponderSafely = originalAssign;
        }
        assert.equal(failedAssignment.status, 500);
        await new Promise((resolve) => setTimeout(resolve, 75));
        assert.equal(eventClients.admin.events.length, 0, "failed assignment must not emit an event");
        assert.equal(eventClients.citizenA.events.length, 0);
        assert.equal(eventClients.responder.events.length, 0);

        const assigned = await request(`/api/v1/emergency/${assignmentEmergencyId}/assign`, {
          method: "PATCH", token: adminToken, body: { responderId },
        });
        assert.equal(assigned.status, 200);
        await expectDelivery(eventNames.assigned, assignmentEmergencyId, "pending", [eventClients.admin, eventClients.citizenA, eventClients.responder], [eventClients.citizenB, eventClients.otherResponder]);

        const accepted = await request(`/api/v1/emergency/${assignmentEmergencyId}/accept`, { method: "PATCH", token: responderToken });
        assert.equal(accepted.status, 200);
        await expectDelivery(eventNames.accepted, assignmentEmergencyId, "accepted", [eventClients.admin, eventClients.citizenA, eventClients.responder], [eventClients.citizenB, eventClients.otherResponder]);

        const started = await request(`/api/v1/emergency/${assignmentEmergencyId}/start`, { method: "PATCH", token: responderToken });
        assert.equal(started.status, 200);
        await expectDelivery(eventNames.started, assignmentEmergencyId, "in_progress", [eventClients.admin, eventClients.citizenA, eventClients.responder], [eventClients.citizenB, eventClients.otherResponder]);

        const completed = await request(`/api/v1/emergency/${assignmentEmergencyId}/complete`, { method: "PATCH", token: responderToken });
        assert.equal(completed.status, 200);
        await expectDelivery(eventNames.completed, assignmentEmergencyId, "completed", [eventClients.admin, eventClients.citizenA, eventClients.responder], [eventClients.citizenB, eventClients.otherResponder]);
      });

      await eventContext.test("rejected and cancelled events go only to authorized participants", async () => {
        const rejectionCreate = await request("/api/v1/emergency", {
          method: "POST", token: citizenAToken, body: emergencyPayload({ title: "Rejection event report" }),
        });
        assert.equal(rejectionCreate.status, 201);
        const rejectionId = idFrom(asRecord(rejectionCreate.body.data, "rejection emergency")._id, "rejection emergency");
        await Promise.all([waitForSocketEvent(eventClients.admin, eventNames.created), waitForSocketEvent(eventClients.citizenA, eventNames.created)]);
        clearSocketEvents(...allClients);
        assert.equal((await request(`/api/v1/emergency/${rejectionId}/assign`, { method: "PATCH", token: adminToken, body: { responderId } })).status, 200);
        await Promise.all([waitForSocketEvent(eventClients.admin, eventNames.assigned), waitForSocketEvent(eventClients.citizenA, eventNames.assigned), waitForSocketEvent(eventClients.responder, eventNames.assigned)]);
        clearSocketEvents(...allClients);
        assert.equal((await request(`/api/v1/emergency/${rejectionId}/accept`, { method: "PATCH", token: responderToken })).status, 200);
        await Promise.all([waitForSocketEvent(eventClients.admin, eventNames.accepted), waitForSocketEvent(eventClients.citizenA, eventNames.accepted), waitForSocketEvent(eventClients.responder, eventNames.accepted)]);
        clearSocketEvents(...allClients);
        assert.equal((await request(`/api/v1/emergency/${rejectionId}/reject`, { method: "PATCH", token: responderToken })).status, 200);
        await expectDelivery(eventNames.rejected, rejectionId, "pending", [eventClients.admin, eventClients.citizenA, eventClients.responder], [eventClients.citizenB, eventClients.otherResponder]);

        const cancellationCreate = await request("/api/v1/emergency", {
          method: "POST", token: citizenAToken, body: emergencyPayload({ title: "Cancellation event report" }),
        });
        assert.equal(cancellationCreate.status, 201);
        const cancellationId = idFrom(asRecord(cancellationCreate.body.data, "cancellation emergency")._id, "cancellation emergency");
        await Promise.all([waitForSocketEvent(eventClients.admin, eventNames.created), waitForSocketEvent(eventClients.citizenA, eventNames.created)]);
        clearSocketEvents(...allClients);
        assert.equal((await request(`/api/v1/emergency/${cancellationId}/cancel`, { method: "PATCH", token: citizenAToken })).status, 200);
        await expectDelivery(eventNames.cancelled, cancellationId, "cancelled", [eventClients.admin, eventClients.citizenA], [eventClients.citizenB, eventClients.responder, eventClients.otherResponder]);
      });
    } finally {
      for (const attempt of allClients) closeSocket(attempt.client);
    }
  });
});
