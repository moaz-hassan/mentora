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
import bcrypt from "bcryptjs";
import { makeQueueMock, makeRedisMock, resetMockState } from "./helpers/mocks.js";
import { connectDb, disconnectDb, clearDb } from "./helpers/db.js";
import { createUser, mintToken, bearer, TEST_PASSWORD } from "./helpers/auth.js";

jest.unstable_mockModule("../src/config/redis.js", makeRedisMock);
jest.unstable_mockModule("../src/config/queue.js", makeQueueMock);

const { default: app } = await import("../src/app.js");
const { default: User } = await import("../src/models/auth/user.model.js");
const { default: AuditLog } = await import("../src/models/admin/auditLog.model.js");

const createAdmin = async () => createUser({ role: "admin" });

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

describe("admin user management (DP-07/08/11, AUTH-26)", () => {
  test("GET /api/users paginates with a real total (no more silent 20-row cap)", async () => {
    const admin = await createAdmin();
    for (let i = 0; i < 25; i += 1) {
      await createUser();
    }

    const page1 = await request(app).get("/api/users").set(bearer(mintToken(admin)));
    expect(page1.status).toBe(200);
    expect(page1.body.data).toHaveLength(20);
    expect(page1.body.pagination.total).toBe(26);
    expect(page1.body.pagination.totalPages).toBe(2);

    const page2 = await request(app)
      .get("/api/users?page=2&limit=10")
      .set(bearer(mintToken(admin)));
    expect(page2.status).toBe(200);
    expect(page2.body.data).toHaveLength(10);
    expect(page2.body.pagination.page).toBe(2);
  });

  test("search filters by name/email", async () => {
    const admin = await createAdmin();
    await createUser({ email: "findme@test.dev" });
    await createUser();

    const res = await request(app)
      .get("/api/users?search=findme")
      .set(bearer(mintToken(admin)));

    expect(res.status).toBe(200);
    expect(res.body.pagination.total).toBe(1);
    expect(res.body.data[0].email).toBe("findme@test.dev");
  });

  test("GET /api/users/:id is admin-only (DP-07)", async () => {
    const admin = await createAdmin();
    const student = await createUser();

    const asStudent = await request(app)
      .get(`/api/users/${student.id}`)
      .set(bearer(mintToken(student)));
    expect(asStudent.status).toBe(403);

    const asAdmin = await request(app)
      .get(`/api/users/${student.id}`)
      .set(bearer(mintToken(admin)));
    expect(asAdmin.status).toBe(200);
    expect(asAdmin.body.data.email).toBe(student.email);
  });

  test("PUT /api/users/:id ignores privileged fields (mass assignment blocked)", async () => {
    const admin = await createAdmin();
    const target = await createUser();

    const res = await request(app)
      .put(`/api/users/${target.id}`)
      .set(bearer(mintToken(admin)))
      .send({
        first_name: "Changed",
        is_email_verified: false,
        is_active: false,
        password: "Hacked!Pass9",
        role: "student",
      });

    expect(res.status).toBe(200);

    const updated = await User.findById(target.id).select("+password");
    expect(updated.first_name).toBe("Changed");
    expect(updated.is_email_verified).toBe(true);
    expect(updated.is_active).toBe(true);
    expect(await bcrypt.compare(TEST_PASSWORD, updated.password)).toBe(true);
  });

  test("role change is audited and revokes the target's sessions", async () => {
    const admin = await createAdmin();
    const target = await createUser();

    const res = await request(app)
      .put(`/api/users/${target.id}`)
      .set(bearer(mintToken(admin)))
      .send({ role: "instructor" });

    expect(res.status).toBe(200);

    const updated = await User.findById(target.id);
    expect(updated.role).toBe("instructor");
    expect(updated.token_version).toBe(1);

    const audit = await AuditLog.findOne({ action: "role_changed" });
    expect(audit).not.toBeNull();
    expect(audit.category).toBe("security");
    expect(audit.details.target_user_id).toBe(target.id);
    expect(audit.details.to).toBe("instructor");
  });

  test("the last admin cannot demote themselves (AUTH-13)", async () => {
    const admin = await createAdmin();

    const res = await request(app)
      .put(`/api/users/${admin.id}`)
      .set(bearer(mintToken(admin)))
      .send({ role: "student" });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("LAST_ADMIN");
  });

  test("an admin cannot demote themselves even when another admin exists", async () => {
    const admin1 = await createAdmin();
    await createAdmin();

    const res = await request(app)
      .put(`/api/users/${admin1.id}`)
      .set(bearer(mintToken(admin1)))
      .send({ role: "student" });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("CANNOT_DEMOTE_SELF");
  });

  test("an inactive admin can be deleted when 1 active admin remains", async () => {
    const activeAdmin = await createAdmin();
    const inactiveAdmin = await createUser({ role: "admin", is_active: false });

    const res = await request(app)
      .delete(`/api/users/${inactiveAdmin.id}`)
      .set(bearer(mintToken(activeAdmin)));

    expect(res.status).toBe(200);
  });

  test("DELETE is a guarded soft delete; the account can no longer log in (DP-08)", async () => {
    const admin = await createAdmin();
    const target = await createUser();

    const res = await request(app)
      .delete(`/api/users/${target.id}`)
      .set(bearer(mintToken(admin)));
    expect(res.status).toBe(200);

    const deleted = await User.findById(target.id);
    expect(deleted.deleted_at).not.toBeNull();
    expect(deleted.is_active).toBe(false);

    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: target.email, password: TEST_PASSWORD });
    expect(login.status).toBe(401);

    const list = await request(app).get("/api/users").set(bearer(mintToken(admin)));
    expect(list.body.pagination.total).toBe(1); // only the admin remains
  });

  test("admins cannot delete themselves", async () => {
    const admin = await createAdmin();

    const res = await request(app)
      .delete(`/api/users/${admin.id}`)
      .set(bearer(mintToken(admin)));

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("CANNOT_DELETE_SELF");
  });

  test("the broken admin create-user endpoint is gone (DP-03)", async () => {
    const admin = await createAdmin();

    const res = await request(app)
      .post("/api/users")
      .set(bearer(mintToken(admin)))
      .send({ full_name: "Ghost User", email: "ghost@test.dev", password: "Str0ng!Pass1" });

    expect(res.status).toBe(404);
  });

  test("status toggle is guarded, audited and revokes sessions", async () => {
    const admin = await createAdmin();
    const target = await createUser();

    const self = await request(app)
      .patch(`/api/admin/users/${admin.id}/status`)
      .set(bearer(mintToken(admin)));
    expect(self.status).toBe(400);
    expect(self.body.code).toBe("CANNOT_TOGGLE_SELF");

    const res = await request(app)
      .patch(`/api/admin/users/${target.id}/status`)
      .set(bearer(mintToken(admin)));
    expect(res.status).toBe(200);
    expect(res.body.data.is_active).toBe(false);

    const updated = await User.findById(target.id);
    expect(updated.token_version).toBe(1);
    expect(await AuditLog.countDocuments({ action: "status_changed" })).toBe(1);
  });
});
