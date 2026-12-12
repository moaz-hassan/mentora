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
import {
  makeQueueMock,
  makeRedisMock,
  mockState,
  resetMockState,
} from "./helpers/mocks.js";
import { connectDb, disconnectDb, clearDb } from "./helpers/db.js";
import {
  createUser,
  bearer,
  extractCode,
  TEST_PASSWORD,
} from "./helpers/auth.js";

jest.unstable_mockModule("../src/config/redis.js", makeRedisMock);
jest.unstable_mockModule("../src/config/queue.js", makeQueueMock);

const { default: app } = await import("../src/app.js");
const { default: User } = await import("../src/models/auth/user.model.js");
const { default: Token } = await import("../src/models/auth/token.model.js");

let emailCounter = 0;
const freshEmail = (name = "user") =>
  `${name}-${++emailCounter}-${Date.now()}@test.dev`;

const registerPayload = (overrides = {}) => ({
  first_name: "Grace",
  last_name: "Hopper",
  email: freshEmail("grace"),
  password: TEST_PASSWORD,
  ...overrides,
});

const login = (email, password = TEST_PASSWORD) =>
  request(app).post("/api/auth/login").send({ email, password });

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

describe("email verification (DP-06, DP-16)", () => {
  test("full flow: register → verify with the emailed code → login works", async () => {
    const payload = registerPayload();
    await request(app).post("/api/auth/register").send(payload);
    const code = extractCode(mockState.emails[0]);

    const verify = await request(app)
      .post("/api/auth/verify-email")
      .send({ email: payload.email, token: code });
    expect(verify.status).toBe(200);

    const res = await login(payload.email);
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
  });

  test("5 wrong codes burn the token; the correct code stops working (AUTH-05)", async () => {
    const payload = registerPayload();
    await request(app).post("/api/auth/register").send(payload);
    const code = extractCode(mockState.emails[0]);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const res = await request(app)
        .post("/api/auth/verify-email")
        .send({ email: payload.email, token: "000000" });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe("INVALID_TOKEN");
    }

    // Token is burned: even the correct code is refused now.
    const afterBurn = await request(app)
      .post("/api/auth/verify-email")
      .send({ email: payload.email, token: code });
    expect(afterBurn.status).toBe(400);

    expect(await Token.findOne({ email: payload.email })).toBeNull();
  });

  test("resend (public, DP-16): generic for unknown emails, queues for known, cooldown on repeat", async () => {
    const unknown = await request(app)
      .post("/api/auth/resend-verification")
      .send({ email: freshEmail("nobody") });
    expect(unknown.status).toBe(200);
    expect(unknown.body.message).toMatch(/If an account/);
    expect(mockState.emails).toHaveLength(0);

    const user = await createUser({ is_email_verified: false });
    const first = await request(app)
      .post("/api/auth/resend-verification")
      .send({ email: user.email });
    expect(first.status).toBe(200);
    expect(mockState.emails).toHaveLength(1);
    expect(mockState.emails[0].to).toBe(user.email);

    // Within the cooldown window no second email is sent, response stays generic.
    const second = await request(app)
      .post("/api/auth/resend-verification")
      .send({ email: user.email });
    expect(second.status).toBe(200);
    expect(second.body.message).toMatch(/If an account/);
    expect(mockState.emails).toHaveLength(1);
  });
});

describe("password reset (DP-03/04/06)", () => {
  test("forgot-password is enumeration-safe: same generic 200 for unknown emails", async () => {
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: freshEmail("ghost") });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/If an account/);
    expect(mockState.emails).toHaveLength(0);
  });

  test("reset token TTL is 30 minutes and the flow revokes old sessions", async () => {
    const user = await createUser();

    // A session token issued BEFORE the reset must die afterwards.
    const before = await login(user.email);
    const oldToken = before.body.data.token;

    const forgot = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: user.email });
    expect(forgot.status).toBe(200);
    expect(mockState.emails).toHaveLength(1);

    const tokenRecord = await Token.findOne({ email: user.email });
    const ttlMinutes =
      (tokenRecord.expires_at.getTime() - tokenRecord.createdAt.getTime()) / 60000;
    expect(ttlMinutes).toBeGreaterThan(29.5);
    expect(ttlMinutes).toBeLessThan(30.5);

    const code = extractCode(mockState.emails[0]);
    const reset = await request(app)
      .post("/api/auth/reset-password")
      .send({ email: user.email, token: code, newPassword: "N3w!Passw0rd" });
    expect(reset.status).toBe(200);

    const me = await request(app).get("/api/auth/me").set(bearer(oldToken));
    expect(me.status).toBe(401);
    expect(me.body.code).toBe("TOKEN_REVOKED");

    const relogin = await login(user.email, "N3w!Passw0rd");
    expect(relogin.status).toBe(200);
  });

  test("weak new passwords are rejected by the shared policy (DP-05)", async () => {
    const user = await createUser();
    await request(app).post("/api/auth/forgot-password").send({ email: user.email });
    const code = extractCode(mockState.emails[0]);

    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ email: user.email, token: code, newPassword: "weak" });

    expect(res.status).toBe(400);
  });

  test("forgot-password enforces per-email cooldown", async () => {
    const user = await createUser();

    const first = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: user.email });
    expect(first.status).toBe(200);
    expect(mockState.emails).toHaveLength(1);

    const second = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: user.email });
    expect(second.status).toBe(200);
    expect(mockState.emails).toHaveLength(1);
  });
});

describe("change password & logout-all (DP-04, DP-05)", () => {
  test("change-password rejects reusing the current password", async () => {
    const user = await createUser();
    const { body } = await login(user.email);
    const token = body.data.token;

    const res = await request(app)
      .post("/api/auth/change-password")
      .set(bearer(token))
      .send({ currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("SAME_PASSWORD");
  });
  test("change-password enforces the policy and revokes every old session", async () => {
    const user = await createUser();
    const token = (await login(user.email)).body.data.token;

    const weak = await request(app)
      .post("/api/auth/change-password")
      .set(bearer(token))
      .send({ currentPassword: TEST_PASSWORD, newPassword: "weak" });
    expect(weak.status).toBe(400);

    const wrongCurrent = await request(app)
      .post("/api/auth/change-password")
      .set(bearer(token))
      .send({ currentPassword: "Wr0ng!Pass1", newPassword: "N3w!Passw0rd" });
    expect(wrongCurrent.status).toBe(401);

    const changed = await request(app)
      .post("/api/auth/change-password")
      .set(bearer(token))
      .send({ currentPassword: TEST_PASSWORD, newPassword: "N3w!Passw0rd" });
    expect(changed.status).toBe(200);

    const me = await request(app).get("/api/auth/me").set(bearer(token));
    expect(me.status).toBe(401);
    expect(me.body.code).toBe("TOKEN_REVOKED");

    const relogin = await login(user.email, "N3w!Passw0rd");
    expect(relogin.status).toBe(200);
  });

  test("logout-all invalidates the current token", async () => {
    const user = await createUser();
    const token = (await login(user.email)).body.data.token;

    const res = await request(app)
      .post("/api/auth/logout-all")
      .set(bearer(token));
    expect(res.status).toBe(200);

    const me = await request(app).get("/api/auth/me").set(bearer(token));
    expect(me.status).toBe(401);
    expect(me.body.code).toBe("TOKEN_REVOKED");

    const updated = await User.findById(user.id);
    expect(updated.token_version).toBe(1);
  });
});
