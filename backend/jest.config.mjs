/** @type {import('jest').Config} */
export default {
  testEnvironment: "node",
  testMatch: ["<rootDir>/tests/**/*.test.js"],
  setupFiles: ["<rootDir>/tests/setup/env.js"],
  transform: {},
  testTimeout: 180000,
  maxWorkers: 1,
  verbose: true,
};
