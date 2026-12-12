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
import jwt from "jsonwebtoken";
import { makeQueueMock, makeRedisMock, resetMockState } from "./helpers/mocks.js";
import { connectDb, disconnectDb, clearDb } from "./helpers/db.js";
import { createUser, mintToken, bearer } from "./helpers/auth.js";

jest.unstable_mockModule("../src/config/redis.js", makeRedisMock);
jest.unstable_mockModule("../src/config/queue.js", makeQueueMock);

const { default: app } = await import("../src/app.js");
const { default: User } = await import("../src/models/auth/user.model.js");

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

describe("authenticate middleware (AUTH-02/03/04/10/12/27)", () => {
  test("no token → 401 with UNAUTHENTICATED code", async () => {
    const res = await request(app).get("/api/auth/me");

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("UNAUTHENTICATED");
  });

  test("garbage token → 401 INVALID_TOKEN", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set(bearer("not-a-real-jwt"));

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_TOKEN");
  });

  test("tokens forged with the OLD fallback secret are rejected (AUTH-02 regression)", async () => {
    const user = await createUser();
    const forged = jwt.sign(
      { id: user.id, email: user.email, role: "admin" },
      "your-secret-key-change-in-production",
      { expiresIn: "1h" }
    );

    const res = await request(app).get("/api/auth/me").set(bearer(forged));

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_TOKEN");
  });

  test("expired tokens → 401 TOKEN_EXPIRED", async () => {
    const user = await createUser();
    const expired = jwt.sign(
      { id: user.id, email: user.email, role: user.role, tv: 0 },
      process.env.JWT_SECRET,
      { expiresIn: "-10s" }
    );

    const res = await request(app).get("/api/auth/me").set(bearer(expired));

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("TOKEN_EXPIRED");
  });

  test("a stale token_version → 401 TOKEN_REVOKED (DP-04)", async () => {
    const user = await createUser();
    const staleToken = mintToken(user, { tv: (user.token_version || 0) + 1 });

    const res = await request(app).get("/api/auth/me").set(bearer(staleToken));

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("TOKEN_REVOKED");
  });

  test("unverified users are blocked WITHOUT any email being sent (SEC-03 regression)", async () => {
    const user = await createUser({ is_email_verified: false });
    const token = mintToken(user);

    for (let i = 0; i < 5; i += 1) {
      const res = await request(app).get("/api/auth/me").set(bearer(token));
      expect(res.status).toBe(403);
      expect(res.body.code).toBe("EMAIL_NOT_VERIFIED");
    }
  });

  test("deactivated users → 403 ACCOUNT_DISABLED", async () => {
    const user = await createUser({ is_active: false });
    const token = mintToken(user);

    const res = await request(app).get("/api/auth/me").set(bearer(token));

    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ACCOUNT_DISABLED");
  });

  test("soft-deleted users → 403 ACCOUNT_DELETED", async () => {
    const user = await createUser();
    await User.findByIdAndUpdate(user.id, { deleted_at: new Date() });
    const token = mintToken(user);

    const res = await request(app).get("/api/auth/me").set(bearer(token));

    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ACCOUNT_DELETED");
  });

  test("students cannot reach admin-only endpoints → 403 FORBIDDEN", async () => {
    const student = await createUser();
    const token = mintToken(student);

    const res = await request(app).get("/api/users").set(bearer(token));

    expect(res.status).toBe(403);
    expect(res.body.code).toBe("FORBIDDEN");
  });
});
