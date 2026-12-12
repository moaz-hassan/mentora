// Runs before every test file (and before any src module is imported).
process.env.NODE_ENV = "test";
process.env.JWT_SECRET =
  process.env.JWT_SECRET || "jest-test-secret-0123456789abcdef0123456789abcdef";
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
process.env.CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";
process.env.REDIS_HOST = process.env.REDIS_HOST || "127.0.0.1";
process.env.REDIS_PORT = process.env.REDIS_PORT || "6379";

// Rate-limiter maxima are env-configurable (AUTH_*_MAX). Effectively disabled
// for functional suites; the dedicated limiter suite overrides them before it
// imports the app.
process.env.AUTH_LOGIN_MAX = process.env.AUTH_LOGIN_MAX || "1000";
process.env.AUTH_REGISTER_MAX = process.env.AUTH_REGISTER_MAX || "1000";
process.env.AUTH_RESET_MAX = process.env.AUTH_RESET_MAX || "1000";
process.env.AUTH_VERIFY_MAX = process.env.AUTH_VERIFY_MAX || "1000";
process.env.AUTH_RESEND_MAX = process.env.AUTH_RESEND_MAX || "1000";
process.env.AUTH_CHANGE_PASSWORD_MAX = process.env.AUTH_CHANGE_PASSWORD_MAX || "1000";
