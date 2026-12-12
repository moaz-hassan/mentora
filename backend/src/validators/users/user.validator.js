import { body, param, query } from "express-validator";

/**
 * Admin user-management validators (DP-11).
 * Writes are whitelisted at the service layer too (AUTH-26 defense in depth):
 * only canonical profile fields + role can ever be updated.
 */

export const listUsersValidator = [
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

  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("search must not exceed 100 characters"),
];

export const updateUserValidator = [
  param("id").notEmpty().withMessage("User ID is required"),

  body("first_name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage("First name must be between 2 and 255 characters"),

  body("last_name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage("Last name must be between 2 and 255 characters"),

  body("role")
    .optional()
    .isIn(["student", "instructor", "admin"])
    .withMessage("Role must be student, instructor, or admin"),
];

export const userIdValidator = [
  param("id").notEmpty().withMessage("User ID is required"),
];
