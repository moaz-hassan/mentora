/**
 * Create an Error carrying the HTTP envelope metadata used by
 * `error.middleware.js` (`statusCode` + optional `code`).
 */
export const createError = (message, statusCode = 500, code = "ERROR", extra = {}) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  Object.assign(error, extra);
  return error;
};

export default createError;
