import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { env } from "../config/env.js";

export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.cookieName];

  if (!token) {
    throw new AppError("Authentication required. Please sign in.", 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError("Session expired or invalid. Please sign in again.", 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError("User account no longer exists.", 401);
  }

  if (!user.isActive) {
    throw new AppError(
      "Your account has been deactivated. Contact a Super Admin.",
      403,
    );
  }

  req.user = user;
  next();
});

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required.", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          "You do not have permission to perform this action.",
          403,
        ),
      );
    }

    return next();
  };
};

/**
 * Defense-in-depth CSRF protection for cookie-authenticated state-changing requests.
 * Rejects browser cross-origin mutations whose Origin/Referer is not in allowedOrigins.
 */
export const verifyMutationOrigin = (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  const origin = req.get("origin");
  if (origin && !env.allowedOrigins.includes(origin)) {
    return next(new AppError("Cross-origin request blocked.", 403));
  }

  const referer = req.get("referer");
  if (!origin && referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!env.allowedOrigins.includes(refOrigin)) {
        return next(new AppError("Cross-origin referer blocked.", 403));
      }
    } catch {
      return next(new AppError("Invalid referer header.", 403));
    }
  }

  return next();
};
