import mongoose from "mongoose";
import { env } from "./env.js";

const connectDB = async (uri = env.mongoUri) => {
  try {
    if (!uri) {
      throw new Error("MongoDB connection string (MONGO_URI) is missing.");
    }

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    if (env.nodeEnv !== "test") {
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    }

    return conn;
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    if (env.nodeEnv !== "test") {
      process.exit(1);
    }
    throw error;
  }
};

export const getDbStatus = () => {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return states[mongoose.connection.readyState] || "unknown";
};

export default connectDB;
