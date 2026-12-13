import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import User from "../src/models/auth/user.model.js";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      args[key] = val;
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const email = (args.email || process.env.ADMIN_EMAIL || "admin@mentora.com").trim().toLowerCase();
  const password = args.password || process.env.ADMIN_PASSWORD || "Admin@123456";
  const firstName = (args.first || "Mentora").trim();
  const lastName = (args.last || "Admin").trim();

  await connectDB();

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const existing = await User.findOne({ email }).exec();
  if (existing) {
    existing.role = "admin";
    existing.is_email_verified = true;
    existing.is_active = true;
    existing.deleted_at = null;
    existing.password = hashedPassword;
    existing.token_version = (existing.token_version || 0) + 1;
    await existing.save();

    console.log("✅ Existing user updated to Admin:");
    console.log(`   ID:       ${existing._id}`);
    console.log(`   Email:    ${existing.email}`);
    console.log(`   Password: ${password}`);
    console.log(`   Role:     ${existing.role}`);
  } else {
    const admin = await User.create({
      first_name: firstName,
      last_name: lastName,
      email,
      password: hashedPassword,
      role: "admin",
      is_email_verified: true,
      is_active: true,
    });

    console.log("✅ Admin account created successfully:");
    console.log(`   ID:       ${admin._id}`);
    console.log(`   Email:    ${admin.email}`);
    console.log(`   Password: ${password}`);
    console.log(`   Role:     ${admin.role}`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Failed to create admin account:", err.message);
  process.exit(1);
});
