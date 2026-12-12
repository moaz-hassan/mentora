import { body } from "express-validator";

/**
 * DP-05: ONE password policy everywhere — min 8 + complexity.
 * DP-01: no `role` field is accepted on public registration.
 * DP-06: 6-digit numeric codes, exactly as the frontend produces/consumes.
 */

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;
const PASSWORD_MESSAGE =
  "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character";

const withPasswordPolicy = (chain, label) =>
  chain
    .isLength({ min: 8 })
    .withMessage(`${label} must be at least 8 characters long`)
    .matches(PASSWORD_PATTERN)
    .withMessage(PASSWORD_MESSAGE);

export const registerValidator = [
  body("first_name")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ min: 2, max: 255 })
    .withMessage("First name must be between 2 and 255 characters"),

  body("last_name")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ min: 2, max: 255 })
    .withMessage("Last name must be between 2 and 255 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email"),

  withPasswordPolicy(body("password").notEmpty().withMessage("Password is required"), "Password"),
];

export const loginValidator = [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email"),

  body("password").notEmpty().withMessage("Password is required"),
];

export const verifyEmailValidator = [
  body("email").isEmail().withMessage("Please enter a valid email"),
  body("token")
    .notEmpty()
    .withMessage("Token is required")
    .isLength({ min: 6, max: 6 })
    .withMessage("Token must be a 6-digit code")
    .isNumeric()
    .withMessage("Token must be a 6-digit code"),
];

export const forgotPasswordValidator = [
  body("email").isEmail().withMessage("Please enter a valid email"),
];

export const resetPasswordValidator = [
  body("email").isEmail().withMessage("Please enter a valid email"),
  body("token")
    .notEmpty()
    .withMessage("Token is required")
    .isLength({ min: 6, max: 6 })
    .withMessage("Token must be a 6-digit code")
    .isNumeric()
    .withMessage("Token must be a 6-digit code"),
  withPasswordPolicy(
    body("newPassword").notEmpty().withMessage("New password is required"),
    "New password"
  ),
];

export const changePasswordValidator = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  withPasswordPolicy(
    body("newPassword").notEmpty().withMessage("New password is required"),
    "New password"
  ),
];

export const resendVerificationValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email"),
];
