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
import { makeQueueMock, makeRedisMock, resetMockState } from "./helpers/mocks.js";
import { connectDb, disconnectDb, clearDb } from "./helpers/db.js";
import { createUser, bearer, TEST_PASSWORD, WRONG_PASSWORD } from "./helpers/auth.js";

jest.unstable_mockModule("../src/config/redis.js", makeRedisMock);
jest.unstable_mockModule("../src/config/queue.js", makeQueueMock);

const { default: app } = await import("../src/app.js");
const { default: User } = await import("../src/models/auth/user.model.js");
const { default: AuditLog } = await import("../src/models/admin/auditLog.model.js");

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

describe("POST /api/auth/login (DP-01..DP-04, DP-10)", () => {
  test("unverified users get 403 EMAIL_NOT_VERIFIED (AUTH-03/09)", async () => {
    const user = await createUser({ is_email_verified: false });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: TEST_PASSWORD });

    expect(res.status).toBe(403);
    expect(res.body.code).toBe("EMAIL_NOT_VERIFIED");
  });

  test("valid credentials return a token that works on /me", async () => {
    const user = await createUser();

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: TEST_PASSWORD });

    expect(res.status).toBe(200);
    const { token, user: userPayload } = res.body.data;
    expect(typeof token).toBe("string");
    expect(userPayload.password).toBeUndefined();

    const me = await request(app).get("/api/auth/me").set(bearer(token));
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe(user.email);
    expect(me.body.data.id).toBe(user.id);
  });

  test("wrong password → 401 INVALID_CREDENTIALS + failed_logins increments", async () => {
    const user = await createUser();

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: WRONG_PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_CREDENTIALS");

    const updated = await User.findById(user.id);
    expect(updated.security.failed_logins).toBe(1);
    expect(updated.security.locked_until).toBeNull();
  });

  test("5 failed attempts lock the account — even the right password is refused afterwards (DP-10)", async () => {
    const user = await createUser();

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await request(app)
        .post("/api/auth/login")
        .send({ email: user.email, password: WRONG_PASSWORD });
    }

    const locked = await User.findById(user.id);
    expect(locked.security.failed_logins).toBe(5);
    expect(locked.security.locked_until).not.toBeNull();

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: TEST_PASSWORD });

    expect(res.status).toBe(429);
    expect(res.body.code).toBe("ACCOUNT_LOCKED");
  });

  test("an expired lockout starts a fresh window instead of instantly re-locking", async () => {
    const user = await createUser();
    await User.findByIdAndUpdate(user.id, {
      security: {
        failed_logins: 5,
        locked_until: new Date(Date.now() - 60 * 1000),
      },
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: WRONG_PASSWORD });

    expect(res.status).toBe(401);

    const updated = await User.findById(user.id);
    expect(updated.security.failed_logins).toBe(1);
    expect(updated.security.locked_until).toBeNull();

    const ok = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: TEST_PASSWORD });
    expect(ok.status).toBe(200);
  });

  test("deactivated accounts get 403 ACCOUNT_DISABLED", async () => {
    const user = await createUser({ is_active: false });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: TEST_PASSWORD });

    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ACCOUNT_DISABLED");
  });

  test("soft-deleted accounts cannot log in (DP-08)", async () => {
    const user = await createUser();
    await User.findByIdAndUpdate(user.id, { deleted_at: new Date() });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: TEST_PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_CREDENTIALS");
  });

  test("success and failure are both recorded in the security trail (DP-14)", async () => {
    const user = await createUser();

    await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: WRONG_PASSWORD });
    await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: TEST_PASSWORD });

    expect(
      await AuditLog.countDocuments({ action: "login_failed", user_id: user.id })
    ).toBe(1);
    expect(
      await AuditLog.countDocuments({ action: "login_success", user_id: user.id })
    ).toBe(1);
  });
});
