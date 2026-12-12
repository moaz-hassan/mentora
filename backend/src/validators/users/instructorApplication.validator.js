import { body, param, query } from "express-validator";

/** DP-12: instructor application form + admin review validators. */

export const submitInstructorApplicationValidator = [
  body("motivation")
    .trim()
    .isLength({ min: 50, max: 2000 })
    .withMessage("Motivation must be between 50 and 2000 characters"),

  body("experience")
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage("Experience must be between 20 and 2000 characters"),

  body("links")
    .optional()
    .isArray({ max: 5 })
    .withMessage("Links must be an array of up to 5 URLs"),

  body("links.*")
    .optional()
    .trim()
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Each link must be a valid http(s) URL"),
];

export const listApplicationsValidator = [
  query("status")
    .optional()
    .isIn(["pending", "approved", "rejected"])
    .withMessage("status must be pending, approved, or rejected"),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be a positive integer")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("limit must be between 1 and 100")
    .toInt(),
];

export const applicationIdValidator = [
  param("id").notEmpty().withMessage("Application ID is required"),
];

export const rejectApplicationValidator = [
  param("id").notEmpty().withMessage("Application ID is required"),
  body("reason")
    .trim()
    .notEmpty()
    .withMessage("Rejection reason is required")
    .isLength({ min: 10, max: 500 })
    .withMessage("Rejection reason must be between 10 and 500 characters"),
];
