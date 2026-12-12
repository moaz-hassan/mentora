import express from "express";
import { body } from "express-validator";
import * as paymentController from "../../controllers/payments/payment.controller.js";
import { createPaymentValidator, updatePaymentValidator, paymentIdValidator, paymentQueryValidator } from "../../validators/payments/payment.validator.js";
import { validateResult } from "../../middlewares/validateResult.middleware.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";

const router = express.Router();

const stripeIntentValidator = [
  body("course_id").trim().notEmpty().withMessage("course_id is required"),
  body("currency").optional().isString().isLength({ min: 3, max: 3 }),
  body("coupon_code").optional().isString().trim().isLength({ max: 64 }),
];

router.get("/", authenticate, authorize("admin"), paymentQueryValidator, validateResult, paymentController.getAllPayments);

router.get("/:id", authenticate, paymentIdValidator, validateResult, paymentController.getPaymentById);

router.post("/", authenticate, createPaymentValidator, validateResult, paymentController.createPayment);

// Stripe payment intent creation (amount computed server-side)
router.post("/stripe-intent", authenticate, stripeIntentValidator, validateResult, paymentController.createStripeIntent);

// Stripe webhook (rawBody captured in app.js express.json verify hook)
router.post("/webhook", paymentController.handleStripeWebhook);

router.put("/:id", authenticate, authorize("admin"), updatePaymentValidator, validateResult, paymentController.updatePayment);

router.delete("/:id", authenticate, authorize("admin"), paymentIdValidator, validateResult, paymentController.deletePayment);

export default router;
