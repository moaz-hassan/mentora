import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import User from "../../src/models/auth/user.model.js";

export const TEST_PASSWORD = "Str0ng!Pass1";
export const WRONG_PASSWORD = "Wr0ng!Pass1";

export const hashPassword = (password = TEST_PASSWORD) =>
  bcrypt.hash(password, 4); // low cost for test speed

export const createUser = async (overrides = {}) => {
  const { password = TEST_PASSWORD, ...rest } = overrides;

  return await User.create({
    first_name: "Test",
    last_name: "User",
    email: `user-${uuidv4()}@test.dev`,
    password: await hashPassword(password),
    role: "student",
    is_email_verified: true,
    is_active: true,
    ...rest,
  });
};

export const mintToken = (user, overrides = {}) =>
  jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      tv: user.token_version || 0,
      ...overrides,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

export const bearer = (token) => ({ Authorization: `Bearer ${token}` });

/** Pull the 6-digit code back out of a captured email job's HTML. */
export const extractCode = (emailJob) => {
  const html = emailJob?.html || "";
  const match = html.match(/token=(\d{6})/);
  return match ? match[1] : null;
};
