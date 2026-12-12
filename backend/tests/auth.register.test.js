import {
  jest,
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";
import request from "supertest";
import crypto from "crypto";
import {
  makeQueueMock,
  makeRedisMock,
  mockState,
  resetMockState,
} from "./helpers/mocks.js";
import { connectDb, disconnectDb, clearDb } from "./helpers/db.js";
import { extractCode } from "./helpers/auth.js";

jest.unstable_mockModule("../src/config/redis.js", makeRedisMock);
jest.unstable_mockModule("../src/config/queue.js", makeQueueMock);

const { default: app } = await import("../src/app.js");
const { default: User } = await import("../src/models/auth/user.model.js");
const { default: Token } = await import("../src/models/auth/token.model.js");
const { default: AuditLog } = await import("../src/models/admin/auditLog.model.js");

let emailCounter = 0;
const validPayload = (overrides = {}) => ({
  first_name: "Ada",
  last_name: "Lovelace",
  email: `ada-${++emailCounter}-${Date.now()}@test.dev`,
  password: "Str0ng!Pass1",
  ...overrides,
});

beforeAll(async () => {
  await connectDb();
});
afterAll(async () => {
  await disconnectDb();
});
beforeEach(async () => {
  await clearDb();
  resetMockState();
});

describe("POST /api/auth/register (DP-01, DP-05, DP-06, DP-13, DP-14)", () => {
  test("role in the request body is ignored; the account is always a student", async () => {
    const payload = validPayload({ role: "admin" });

    const res = await request(app).post("/api/auth/register").send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const user = await User.findOne({ email: payload.email });
    expect(user).not.toBeNull();
    expect(user.role).toBe("student");
    expect(user.is_email_verified).toBe(false);
  });

  test("the verification email is queued (Bull), never sent inline", async () => {
    const payload = validPayload();

    await request(app).post("/api/auth/register").send(payload);

    expect(mockState.emails).toHaveLength(1);
    expect(mockState.emails[0].to).toBe(payload.email);
    expect(extractCode(mockState.emails[0])).toMatch(/^\d{6}$/);
  });

  test("only the sha256 of the code is stored; verify-email TTL is 24h", async () => {
    const payload = validPayload();

    await request(app).post("/api/auth/register").send(payload);

    const code = extractCode(mockState.emails[0]);
    const token = await Token.findOne({ email: payload.email });

    expect(token).not.toBeNull();
    expect(token.purpose).toBe("verify-email");
    expect(token.token_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(token.token_hash).not.toBe(code);
    expect(token.token_hash).toBe(
      crypto.createHash("sha256").update(code).digest("hex")
    );

    const ttlHours =
      (token.expires_at.getTime() - token.createdAt.getTime()) / 3600000;
    expect(ttlHours).toBeGreaterThan(23.9);
    expect(ttlHours).toBeLessThan(24.1);
  });

  test("weak passwords are rejected with 400 and the value is never echoed (AUTH-19)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send(validPayload({ password: "short" }));

    expect(res.status).toBe(400);
    const passwordError = res.body.errors.find((e) => e.field === "password");
    expect(passwordError).toBeDefined();
    expect(passwordError.value).toBeUndefined();
    expect(
      res.body.errors.some((e) => e.message.includes("8 characters"))
    ).toBe(true);
  });

  test("duplicate email → 409 DUPLICATE_ENTRY (AUTH-24)", async () => {
    const payload = validPayload();

    await request(app).post("/api/auth/register").send(payload);
    const res = await request(app).post("/api/auth/register").send(payload);

    expect(res.status).toBe(409);
    expect(res.body.code).toBe("DUPLICATE_ENTRY");
  });

  test("registration leaves a security audit trail (DP-14)", async () => {
    const payload = validPayload();

    await request(app).post("/api/auth/register").send(payload);

    const log = await AuditLog.findOne({
      category: "security",
      action: "user_registered",
    });
    expect(log).not.toBeNull();

    const user = await User.findOne({ email: payload.email });
    expect(log.user_id).toBe(user.id);
    expect(log.status).toBe("success");
  });
});
