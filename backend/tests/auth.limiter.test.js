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

// NOTE: limiter maxima are read at module import — override BEFORE importing the app.
process.env.AUTH_VERIFY_MAX = "3";
process.env.AUTH_REGISTER_MAX = "2";
process.env.AUTH_LOGIN_MAX = "3";

import { makeQueueMock, makeRedisMock, resetMockState } from "./helpers/mocks.js";
import { connectDb, disconnectDb, clearDb } from "./helpers/db.js";
import { createUser, WRONG_PASSWORD } from "./helpers/auth.js";

jest.unstable_mockModule("../src/config/redis.js", makeRedisMock);
jest.unstable_mockModule("../src/config/queue.js", makeQueueMock);

const { default: app } = await import("../src/app.js");

let counter = 0;
const freshEmail = () => `limit-${++counter}-${Date.now()}@test.dev`;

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

describe("auth rate limiters (DP-10)", () => {
  test("verify-email endpoint is limited per IP", async () => {
    let res;
    for (let i = 0; i < 3; i += 1) {
      res = await request(app)
        .post("/api/auth/verify-email")
        .send({ email: freshEmail(), token: "000000" });
      expect(res.status).toBe(400); // no token exists → invalid
    }

    res = await request(app)
      .post("/api/auth/verify-email")
      .send({ email: freshEmail(), token: "000000" });
    expect(res.status).toBe(429);
    expect(res.body.code).toBe("TOO_MANY_REQUESTS");
  });

  test("register endpoint is limited per IP", async () => {
    const payload = () => ({
      first_name: "Rate",
      last_name: "Limited",
      email: freshEmail(),
      password: "Str0ng!Pass1",
    });

    expect((await request(app).post("/api/auth/register").send(payload())).status).toBe(201);
    expect((await request(app).post("/api/auth/register").send(payload())).status).toBe(201);

    const res = await request(app).post("/api/auth/register").send(payload());
    expect(res.status).toBe(429);
    expect(res.body.code).toBe("TOO_MANY_REQUESTS");
  });

  test("login endpoint is limited after repeated failures", async () => {
    const user = await createUser();

    for (let i = 0; i < 3; i += 1) {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: user.email, password: WRONG_PASSWORD });
      expect(res.status).toBe(401);
    }

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: WRONG_PASSWORD });
    expect(res.status).toBe(429);
    expect(res.body.code).toBe("TOO_MANY_REQUESTS");
  });
});
