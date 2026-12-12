import paymentRepository from "../../repositories/payments/payment.repository.js";
import paymentEventRepository from "../../repositories/payments/paymentEvent.repository.js";
import courseRepository from "../../repositories/courses/course.repository.js";
import couponRepository from "../../repositories/payments/coupon.repository.js";
import enrollmentRepository from "../../repositories/courses/enrollment.repository.js";
import auditLogRepository from "../../repositories/admin/auditLog.repository.js";
import statsDailyRepository from "../../repositories/admin/statsDaily.repository.js";
import * as stripeService from "./stripe.service.js";
import { runInTransaction } from "../../utils/transaction.util.js";
import { createError } from "../../utils/appError.js";

/**
 * Compute authoritative server-side price for a course (never trust client `amount`).
 */
export const computeCoursePrice = async (course, couponCode = null) => {
  let basePrice =
    course.have_discount && course.discount_price != null && Number(course.discount_price) >= 0
      ? Number(course.discount_price)
      : Number(course.price || 0);

  if (basePrice < 0) basePrice = 0;

  let appliedCoupon = null;
  if (couponCode) {
    const coupon = await couponRepository.findActiveCoupon(couponCode, course.id || course._id);
    if (!coupon) {
      throw createError("Invalid or expired coupon code", 400, "INVALID_COUPON");
    }
    if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
      throw createError("Coupon usage limit reached", 400, "COUPON_EXHAUSTED");
    }
    if (coupon.discount_type === "percentage") {
      basePrice = Math.max(0, basePrice * (1 - Number(coupon.discount_value) / 100));
    } else if (coupon.discount_type === "fixed") {
      basePrice = Math.max(0, basePrice - Number(coupon.discount_value));
    }
    appliedCoupon = coupon;
  }

  return {
    amount: Math.round(basePrice * 100) / 100,
    coupon: appliedCoupon,
  };
};

export const getAllPayments = async (filters = {}) => {
  const filter = {};
  if (filters.user_id) filter.user_id = filters.user_id;
  if (filters.course_id) filter.course_id = filters.course_id;
  if (filters.status) filter.status = filters.status;
  return await paymentRepository.findAll(filter);
};

export const getPaymentById = async (paymentId, requester = null) => {
  const payment = await paymentRepository.findById(paymentId);

  if (!payment) {
    throw createError("Payment not found", 404, "PAYMENT_NOT_FOUND");
  }

  if (
    requester &&
    requester.role !== "admin" &&
    String(payment.user_id) !== String(requester.id)
  ) {
    throw createError("You are not authorized to view this payment", 403, "FORBIDDEN");
  }

  return payment;
};

export const createPayment = async (paymentData, userId) => {
  const { course_id, currency, payment_method, coupon_code } = paymentData;

  const course = await courseRepository.findById(course_id);
  if (!course) {
    throw createError("Course not found", 404, "COURSE_NOT_FOUND");
  }

  const { amount, coupon } = await computeCoursePrice(course, coupon_code);

  return await paymentRepository.create({
    user_id: userId,
    course_id,
    amount,
    currency: currency || "USD",
    payment_method: payment_method || "card",
    status: "pending",
    ...(coupon ? { coupon_id: coupon.id || coupon._id } : {}),
  });
};

export const createStripeIntent = async (
  { course_id, currency = "USD", payment_method = "stripe", coupon_code },
  userId
) => {
  if (!process.env.STRIPE_SECRET) {
    throw createError("Stripe is not configured on this server", 503, "STRIPE_UNCONFIGURED");
  }

  const course = await courseRepository.findById(course_id);
  if (!course) {
    throw createError("Course not found", 404, "COURSE_NOT_FOUND");
  }

  const { amount } = await computeCoursePrice(course, coupon_code);
  if (amount <= 0) {
    throw createError(
      "This course is free; use the enrollment endpoint directly",
      400,
      "FREE_COURSE"
    );
  }

  const payment = await paymentRepository.create({
    user_id: userId,
    course_id,
    amount,
    currency,
    payment_method,
    status: "pending",
  });

  const intent = await stripeService.createPaymentIntent({
    amount,
    currency,
    metadata: {
      paymentId: payment.id,
      userId: String(userId),
      courseId: String(course_id),
      ...(coupon_code ? { couponCode: coupon_code } : {}),
    },
    idempotencyKey: `pi_${payment.id}`,
  });

  return { payment, client_secret: intent.client_secret };
};

export const handleStripeWebhook = async (rawBody, signature) => {
  const event = stripeService.constructEvent(rawBody, signature);

  // Idempotency guard: if this Stripe event ID was already processed, exit cleanly.
  if (event.id) {
    const alreadyProcessed = await paymentEventRepository.findByProviderEventId(event.id);
    if (alreadyProcessed) {
      return { received: true, duplicate: true, eventType: event.type };
    }
  }

  switch (event.type) {
    case "payment_intent.succeeded": {
      const intent = event.data.object;
      const paymentId = intent.metadata?.paymentId;

      await runInTransaction(async (session) => {
        if (event.id) {
          await paymentEventRepository.create(
            {
              provider: "stripe",
              provider_event_id: event.id,
              event_type: event.type,
              payment_id: paymentId || null,
              status: "processed",
              payload_summary: { intentId: intent.id, amount: intent.amount },
            },
            { session }
          );
        }

        if (!paymentId) return;

        const existing = await paymentRepository.findById(paymentId, { session });
        if (!existing || existing.status === "completed") return;

        await paymentRepository.updateById(paymentId, { status: "completed" }, { session });

        if (existing.coupon_id) {
          await couponRepository.claimUsage(existing.coupon_id, { session });
        }

        const existingEnrollment = await enrollmentRepository.findByStudentAndCourse(
          existing.user_id,
          existing.course_id,
          { session }
        );
        if (!existingEnrollment) {
          await enrollmentRepository.create(
            {
              student_id: existing.user_id,
              course_id: existing.course_id,
            },
            { session }
          );
        }

        await statsDailyRepository.incrementToday(
          {
            completed_payments: 1,
            gross_revenue: Number(existing.amount || 0),
            new_enrollments: existingEnrollment ? 0 : 1,
          },
          { session }
        );

        await auditLogRepository.create(
          {
            category: "enrollment",
            user_id: existing.user_id,
            action: "payment_fulfilled",
            resource_type: "payment",
            resource_id: paymentId,
            status: "success",
            details: {
              course_id: existing.course_id,
              amount: existing.amount,
              stripe_event_id: event.id,
            },
          },
          { session }
        );
      });
      break;
    }
    case "payment_intent.payment_failed": {
      const intent = event.data.object;
      const paymentId = intent.metadata?.paymentId;
      await runInTransaction(async (session) => {
        if (event.id) {
          await paymentEventRepository.create(
            {
              provider: "stripe",
              provider_event_id: event.id,
              event_type: event.type,
              payment_id: paymentId || null,
              status: "failed",
            },
            { session }
          );
        }
        if (paymentId) {
          await paymentRepository.updateById(paymentId, { status: "failed" }, { session });
        }
      });
      break;
    }
    default:
      break;
  }

  return { received: true, eventType: event.type };
};

export const updatePayment = async (paymentId, updateData) => {
  const payment = await paymentRepository.findById(paymentId);

  if (!payment) {
    throw createError("Payment not found", 404, "PAYMENT_NOT_FOUND");
  }

  return await paymentRepository.updateById(paymentId, updateData);
};

export const deletePayment = async (paymentId) => {
  const payment = await paymentRepository.findById(paymentId);

  if (!payment) {
    throw createError("Payment not found", 404, "PAYMENT_NOT_FOUND");
  }

  await paymentRepository.deleteById(paymentId);

  return { message: "Payment deleted successfully" };
};

export default {
  computeCoursePrice,
  getAllPayments,
  getPaymentById,
  createPayment,
  createStripeIntent,
  handleStripeWebhook,
  updatePayment,
  deletePayment,
};
