import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { env } from "../config/env.js";
import User from "../models/User.js";
import { EMAIL_REGEX, normalizeEmail } from "../utils/validators.js";

/**
 * Safely seeds the initial Super Admin account using environment variables
 * or CLI flags (--name, --email, --password).
 * Never exposes a public registration endpoint.
 */
const parseArgs = () => {
  const args = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--")) {
      const [k, ...rest] = arg.slice(2).split("=");
      args[k] = rest.join("=");
    }
  }
  return args;
};

const run = async () => {
  const args = parseArgs();
  const name = (args.name || process.env.INITIAL_ADMIN_NAME || "System Administrator").trim();
  const email = normalizeEmail(args.email || process.env.INITIAL_ADMIN_EMAIL || "");
  const password = String(args.password || process.env.INITIAL_ADMIN_PASSWORD || "");

  if (!email || !EMAIL_REGEX.test(email)) {
    console.error(
      "Error: Provide a valid email via INITIAL_ADMIN_EMAIL env var or --email=...",
    );
    process.exit(1);
  }

  if (!password || password.length < 8) {
    console.error(
      "Error: Provide a password (>= 8 chars) via INITIAL_ADMIN_PASSWORD env var or --password=...",
    );
    process.exit(1);
  }

  if (!env.mongoUri) {
    console.error("Error: MONGO_URI is not configured in server/.env");
    process.exit(1);
  }

  await connectDB(env.mongoUri);

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin account already exists for ${email} (role: ${existing.role}).`);
    await mongoose.connection.close();
    process.exit(0);
  }

  const passwordHash = await User.hashPassword(password);
  const created = await User.create({
    name,
    email,
    passwordHash,
    role: "super_admin",
    title: "Platform Administrator",
    isActive: true,
  });

  console.log(`Initial Super Admin created: ${created.email} (ID: ${created._id})`);
  await mongoose.connection.close();
  process.exit(0);
};

run().catch(async (err) => {
  console.error("Admin seed failed:", err.message);
  await mongoose.connection.close();
  process.exit(1);
});
