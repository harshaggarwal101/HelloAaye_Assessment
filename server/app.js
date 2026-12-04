import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import AppError from "./utils/AppError.js";
import { sanitizeInput } from "./middleware/sanitizeInput.js";
import { verifyMutationOrigin } from "./middleware/authMiddleware.js";
import { apiRateLimiter } from "./middleware/rateLimiter.js";
import errorHandler from "./middleware/errorMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import inquiryRoutes from "./routes/inquiryRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import followUpRoutes from "./routes/followUpRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import activityLogRoutes from "./routes/activityLogRoutes.js";
import savedViewRoutes from "./routes/savedViewRoutes.js";
import systemRoutes from "./routes/systemRoutes.js";

const app = express();

// Required behind Render/Vercel reverse proxies for accurate rate-limiting IP & secure cookies
app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, server-to-server, tests) with no Origin header
      if (!origin) return callback(null, true);
      if (env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new AppError(`Origin ${origin} is not allowed by CORS.`, 403));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "256kb" }));
app.use(express.urlencoded({ extended: false, limit: "256kb" }));
app.use(cookieParser());
app.use(sanitizeInput);
app.use(verifyMutationOrigin);

if (env.nodeEnv !== "test") {
  app.use("/api", apiRateLimiter);
}

// Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/inquiry", inquiryRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/follow-ups", followUpRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/dashboard", analyticsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/activity-logs", activityLogRoutes);
app.use("/api/saved-views", savedViewRoutes);
app.use("/api", systemRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    name: "FlowCRM API",
    version: "2.0.0",
    docs: "/api/docs",
    health: "/api/health",
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

app.use(errorHandler);

export default app;
