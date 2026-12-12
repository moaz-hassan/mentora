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
import { createUser, mintToken, bearer } from "./helpers/auth.js";

jest.unstable_mockModule("../src/config/redis.js", makeRedisMock);
jest.unstable_mockModule("../src/config/queue.js", makeQueueMock);

const { default: app } = await import("../src/app.js");
const { default: User } = await import("../src/models/auth/user.model.js");
const { default: InstructorApplication } = await import(
  "../src/models/users/instructor_application.model.js"
);
const { default: Notification } = await import(
  "../src/models/communication/notification.model.js"
);
const { default: AuditLog } = await import("../src/models/admin/auditLog.model.js");

const validApplication = {
  motivation:
    "I have been teaching programming for years and want to structure my material into a professional course.",
  experience:
    "Six years of professional software engineering and two years of mentoring bootcamp students.",
  links: ["https://example.com/portfolio"],
};

const apply = (student, payload = validApplication) =>
  request(app)
    .post("/api/users/become-instructor")
    .set(bearer(mintToken(student)))
    .send(payload);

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

describe("instructor applications (DP-12)", () => {
  test("a student submits one application; duplicates are refused", async () => {
    const student = await createUser();

    const res = await apply(student);
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe("pending");

    const duplicate = await apply(student);
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.code).toBe("APPLICATION_PENDING");

    const doc = await InstructorApplication.findOne({ user_id: student.id });
    expect(doc).not.toBeNull();

    const audit = await AuditLog.findOne({
      action: "instructor_application_submitted",
    });
    expect(audit).not.toBeNull();
  });

  test("the form is validated (short motivation → 400)", async () => {
    const student = await createUser();

    const res = await apply(student, { ...validApplication, motivation: "too short" });

    expect(res.status).toBe(400);
  });

  test("admins can list applications with applicant info; students cannot", async () => {
    const admin = await createUser({ role: "admin" });
    const student = await createUser();
    await apply(student);

    const asStudent = await request(app)
      .get("/api/admin/instructor-applications")
      .set(bearer(mintToken(student)));
    expect(asStudent.status).toBe(403);

    const asAdmin = await request(app)
      .get("/api/admin/instructor-applications")
      .set(bearer(mintToken(admin)));
    expect(asAdmin.status).toBe(200);
    expect(asAdmin.body.data).toHaveLength(1);
    expect(asAdmin.body.data[0].user_id.email).toBe(student.email);
  });

  test("approval flips the role, notifies the applicant and is audited exactly once", async () => {
    const admin = await createUser({ role: "admin" });
    const student = await createUser();
    await apply(student);
    const application = await InstructorApplication.findOne({ user_id: student.id });

    const res = await request(app)
      .patch(`/api/admin/instructor-applications/${application.id}/approve`)
      .set(bearer(mintToken(admin)));

    expect(res.status).toBe(200);
    expect(res.body.data.role_changed).toBe(true);

    const updatedUser = await User.findById(student.id);
    expect(updatedUser.role).toBe("instructor");
    expect(updatedUser.token_version).toBe(1);

    const updatedApp = await InstructorApplication.findById(application.id);
    expect(updatedApp.status).toBe("approved");
    expect(updatedApp.reviewed_by).toBe(admin.id);

    expect(
      await Notification.countDocuments({ user_id: student.id, type: "success" })
    ).toBe(1);
    expect(
      await AuditLog.countDocuments({ action: "instructor_application_approved" })
    ).toBe(1);

    // Second approval attempt → not pending anymore.
    const again = await request(app)
      .patch(`/api/admin/instructor-applications/${application.id}/approve`)
      .set(bearer(mintToken(admin)));
    expect(again.status).toBe(409);
    expect(again.body.code).toBe("APPLICATION_NOT_PENDING");
  });

  test("rejection requires a reason and keeps the student role", async () => {
    const admin = await createUser({ role: "admin" });
    const student = await createUser();
    await apply(student);
    const application = await InstructorApplication.findOne({ user_id: student.id });

    const noReason = await request(app)
      .patch(`/api/admin/instructor-applications/${application.id}/reject`)
      .set(bearer(mintToken(admin)))
      .send({});
    expect(noReason.status).toBe(400);

    const res = await request(app)
      .patch(`/api/admin/instructor-applications/${application.id}/reject`)
      .set(bearer(mintToken(admin)))
      .send({ reason: "Not enough documented teaching experience yet." });

    expect(res.status).toBe(200);

    const updatedUser = await User.findById(student.id);
    expect(updatedUser.role).toBe("student");

    const updatedApp = await InstructorApplication.findById(application.id);
    expect(updatedApp.status).toBe("rejected");
    expect(updatedApp.rejection_reason).toContain("teaching experience");

    expect(
      await Notification.countDocuments({ user_id: student.id, type: "warning" })
    ).toBe(1);
  });

  test("approving an application whose applicant was deleted → 409", async () => {
    const admin = await createUser({ role: "admin" });
    const student = await createUser();
    await apply(student);
    const application = await InstructorApplication.findOne({ user_id: student.id });

    await User.findByIdAndUpdate(student.id, { deleted_at: new Date() });

    const res = await request(app)
      .patch(`/api/admin/instructor-applications/${application.id}/approve`)
      .set(bearer(mintToken(admin)));

    expect(res.status).toBe(409);
    expect(res.body.code).toBe("APPLICANT_UNAVAILABLE");
  });

  test("non-students cannot apply (route is student-only)", async () => {
    const admin = await createUser({ role: "admin" });

    const res = await apply(admin);

    expect(res.status).toBe(403);
  });
});
