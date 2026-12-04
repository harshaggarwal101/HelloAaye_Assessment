import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { env } from "../config/env.js";
import {
  REQUIRED_CONFIRM_TOKEN,
  resetInquiryData,
} from "../services/resetService.js";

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

  if (!env.mongoUri) {
    console.error("Error: MONGO_URI is not configured in server/.env");
    process.exit(1);
  }

  if (args.confirm !== REQUIRED_CONFIRM_TOKEN) {
    console.error(
      `Aborted: Pass --confirm=${REQUIRED_CONFIRM_TOKEN} and --db=<database_name> to execute cleanup.`,
    );
    process.exit(1);
  }

  await connectDB(env.mongoUri);

  const summary = await resetInquiryData({
    confirmToken: args.confirm,
    expectedDbName: args.db,
  });

  console.log("Fresh-launch inquiry cleanup completed:");
  console.log(JSON.stringify(summary, null, 2));

  await mongoose.connection.close();
  process.exit(0);
};

run().catch(async (err) => {
  console.error("Cleanup failed:", err.message);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  process.exit(1);
});
