import { env } from "../config/env.js";

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";
  let details = err.details || undefined;

  if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request payload exceeds maximum allowed size.";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Malformed JSON request payload.";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid identifier for ${err.path}.`;
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    const fieldErrors = {};
    for (const [key, val] of Object.entries(err.errors || {})) {
      fieldErrors[key] = val.message;
    }
    message = Object.values(fieldErrors)[0] || "Validation failed.";
    details = fieldErrors;
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    message = `A record with that ${field} already exists.`;
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication session expired. Please sign in again.";
  }

  if (statusCode >= 500 && env.isProduction) {
    message = "Internal server error.";
    details = undefined;
  }

  if (env.nodeEnv !== "test") {
    console.error(`[${req.method} ${req.originalUrl}] ${statusCode}: ${message}`);
    if (statusCode >= 500) {
      console.error(err);
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
};

export default errorHandler;
