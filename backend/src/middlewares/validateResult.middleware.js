import { validationResult } from "express-validator";

export const validateResult = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((err) => {
        const field = err.path || err.param;
        // AUTH-19: never echo submitted values for sensitive fields.
        const entry = { field, message: err.msg };
        if (!/password|token|secret/i.test(String(field))) {
          entry.value = err.value;
        }
        return entry;
      }),
    });
  }

  next();
};
