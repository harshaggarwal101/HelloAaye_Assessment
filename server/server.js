import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";
import { env, validateRequiredEnv } from "./config/env.js";

validateRequiredEnv();
await connectDB();

const server = app.listen(env.port, () => {
  console.log(`FlowCRM server running on port ${env.port} (${env.nodeEnv})`);
});

server.on("error", (err) => {
  console.error("Server error:", err);
  process.exit(1);
});

const shutdown = async (signal) => {
  console.log(`${signal} received. Closing server gracefully...`);
  server.close(async () => {
    await mongoose.connection.close();
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
