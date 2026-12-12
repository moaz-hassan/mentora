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
import mongoose from "mongoose";
import { makeQueueMock, makeRedisMock, resetMockState } from "./helpers/mocks.js";
import { connectDb, disconnectDb, clearDb } from "./helpers/db.js";
import { createUser, mintToken, bearer } from "./helpers/auth.js";

jest.unstable_mockModule("../src/config/redis.js", makeRedisMock);
jest.unstable_mockModule("../src/config/queue.js", makeQueueMock);

const { default: app } = await import("../src/app.js");

const withAuth = (student) => bearer(mintToken(student));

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

describe("profile (DP-09 embedded-only, DP-17 canonical routes)", () => {
  test("GET /api/profile reads the embedded profile", async () => {
    const user = await createUser({ profile: { bio: "Hello", headline: "Mentor" } });

    const res = await request(app).get("/api/profile").set(withAuth(user));

    expect(res.status).toBe(200);
    expect(res.body.data.user_id).toBe(user.id);
    expect(res.body.data.bio).toBe("Hello");
    expect(res.body.data.headline).toBe("Mentor");
  });

  test("PUT /api/profile updates user + profile fields in one call", async () => {
    const user = await createUser();

    const res = await request(app)
      .put("/api/profile")
      .set(withAuth(user))
      .send({ first_name: "Updated", bio: "New bio", social_links: { github: "https://github.com/x" } });

    expect(res.status).toBe(200);

    const me = await request(app).get("/api/auth/me").set(withAuth(user));
    expect(me.body.data.first_name).toBe("Updated");
    expect(me.body.data.profile.bio).toBe("New bio");
    expect(me.body.data.profile.social_links.github).toBe("https://github.com/x");
  });

  test("invalid social links are rejected", async () => {
    const user = await createUser();

    const res = await request(app)
      .put("/api/profile")
      .set(withAuth(user))
      .send({ social_links: { github: "not a url at all" } });

    expect(res.status).toBe(400);
  });

  test("the standalone profiles collection no longer exists (AUTH-23)", async () => {
    const user = await createUser();
    await request(app).get("/api/profile").set(withAuth(user));

    expect(mongoose.connection.collections.profiles).toBeUndefined();
  });

  test("frontend's old non-canonical paths are not aliases (DP-17 — frontend refactor later)", async () => {
    const user = await createUser();
    const token = withAuth(user);

    // PUT /api/users/profile is shadowed by the admin-only PUT /:id route.
    const put = await request(app)
      .put("/api/users/profile")
      .set(token)
      .send({ bio: "x" });
    expect(put.status).toBe(403);
    expect(put.body.code).toBe("FORBIDDEN");

    // POST /api/users/change-password does not exist at all.
    const post = await request(app)
      .post("/api/users/change-password")
      .set(token)
      .send({ currentPassword: "a", newPassword: "b" });
    expect(post.status).toBe(404);
  });
});
