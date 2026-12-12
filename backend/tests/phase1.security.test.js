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
const { default: Course } = await import("../src/models/courses/course.model.js");
const { default: Payment } = await import("../src/models/payments/payment.model.js");
const { default: Enrollment } = await import("../src/models/courses/enrollment.model.js");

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

const createCourse = async (instructorId, overrides = {}) =>
  Course.create({
    instructor_id: instructorId,
    title: "Node.js Mastery",
    subtitle: "Production backend",
    description: "Deep dive into Node.js and MongoDB",
    category: "Development",
    subcategory: "Backend",
    level: "intermediate",
    language: "English",
    price: 99,
    status: "approved",
    ...overrides,
  });

describe("Phase 1 P0 Security Regressions", () => {
  test("POST /api/enrollments blocks unpaid enrollment in a paid course (402)", async () => {
    const instructor = await createUser({ role: "instructor" });
    const student = await createUser({ role: "student" });
    const paidCourse = await createCourse(instructor.id, { price: 79 });

    const res = await request(app)
      .post("/api/enrollments")
      .set(bearer(mintToken(student)))
      .send({ course_id: paidCourse.id });

    expect(res.status).toBe(402);
    expect(res.body.code).toBe("PAYMENT_REQUIRED");
  });

  test("POST /api/enrollments allows free courses and paid courses with completed payment", async () => {
    const instructor = await createUser({ role: "instructor" });
    const student = await createUser({ role: "student" });
    const freeCourse = await createCourse(instructor.id, { price: 0 });
    const paidCourse = await createCourse(instructor.id, { price: 50 });

    const freeRes = await request(app)
      .post("/api/enrollments")
      .set(bearer(mintToken(student)))
      .send({ course_id: freeCourse.id });
    expect(freeRes.status).toBe(201);

    await Payment.create({
      user_id: student.id,
      course_id: paidCourse.id,
      amount: 50,
      currency: "USD",
      payment_method: "stripe",
      status: "completed",
    });

    const paidRes = await request(app)
      .post("/api/enrollments")
      .set(bearer(mintToken(student)))
      .send({ course_id: paidCourse.id });
    expect(paidRes.status).toBe(201);
  });

  test("POST /api/payments ignores client-tampered amount and uses authoritative course price", async () => {
    const instructor = await createUser({ role: "instructor" });
    const student = await createUser({ role: "student" });
    const course = await createCourse(instructor.id, { price: 149 });

    const res = await request(app)
      .post("/api/payments")
      .set(bearer(mintToken(student)))
      .send({
        course_id: course.id,
        amount: 0.01, // tampered client value
        currency: "USD",
        payment_method: "card",
      });

    expect(res.status).toBe(201);
    expect(res.body.data.amount).toBe(149);
  });

  test("GET /api/payments/:id and GET /api/enrollments/:id block cross-user IDOR (403)", async () => {
    const instructor = await createUser({ role: "instructor" });
    const studentA = await createUser({ role: "student" });
    const studentB = await createUser({ role: "student" });
    const course = await createCourse(instructor.id, { price: 49 });

    const payment = await Payment.create({
      user_id: studentA.id,
      course_id: course.id,
      amount: 49,
      currency: "USD",
      payment_method: "stripe",
      status: "completed",
    });

    const enrollment = await Enrollment.create({
      student_id: studentA.id,
      course_id: course.id,
    });

    const payIdor = await request(app)
      .get(`/api/payments/${payment.id}`)
      .set(bearer(mintToken(studentB)));
    expect(payIdor.status).toBe(403);

    const enrIdor = await request(app)
      .get(`/api/enrollments/${enrollment.id}`)
      .set(bearer(mintToken(studentB)));
    expect(enrIdor.status).toBe(403);
  });

  test("/api/ai/chat requires auth and /api/materials/upload + /api/cloudinary/video-signature reject students", async () => {
    const student = await createUser({ role: "student" });

    const aiUnauth = await request(app)
      .post("/api/ai/chat")
      .send({ message: "hello" });
    expect(aiUnauth.status).toBe(401);

    const matUpload = await request(app)
      .post("/api/materials/upload")
      .set(bearer(mintToken(student)));
    expect(matUpload.status).toBe(403);

    const vidSig = await request(app)
      .post("/api/cloudinary/video-signature")
      .set(bearer(mintToken(student)));
    expect(vidSig.status).toBe(403);
  });
});
