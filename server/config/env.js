import dotenv from "dotenv";

dotenv.config();

const parseAllowedOrigins = () => {
  const raw =
    process.env.ALLOWED_ORIGINS ||
    process.env.CLIENT_URL ||
    "http://localhost:5173,https://hello-aaye-assessment.vercel.app";

  return raw
    .split(",")
    .map((origin) =>
      origin
        .trim()
        .replace(/^["']|["']$/g, "")
        .replace(/\/+$/, ""),
    )
    .filter(Boolean);
};

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 8000,
  mongoUri: process.env.MONGO_URI || "",
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === "test"
      ? "test-only-jwt-secret-key-at-least-32-chars"
      : ""),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  cookieName: "flowcrm_token",
  cookieSameSite:
    process.env.COOKIE_SAME_SITE ||
    (process.env.NODE_ENV === "production" ? "none" : "lax"),
  allowedOrigins: parseAllowedOrigins(),
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || "FlowCRM <noreply@flowcrm.example>",
    salesEmail: process.env.SALES_NOTIFICATION_EMAIL || "",
  },
};

export const validateRequiredEnv = () => {
  if (!env.mongoUri && env.nodeEnv !== "test") {
    throw new Error("MONGO_URI environment variable is required.");
  }
  if (!env.jwtSecret) {
    throw new Error(
      "JWT_SECRET environment variable is required. Set a strong random secret in server/.env.",
    );
  }
};
