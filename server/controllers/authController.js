import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { env } from "../config/env.js";
import {
  EMAIL_REGEX,
  USER_ROLES,
  cleanString,
  isValidObjectId,
  normalizeEmail,
} from "../utils/validators.js";
import { recordActivity } from "../services/activityService.js";
import { isEmailConfigured } from "../services/emailService.js";

const signToken = (user) => {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction || env.cookieSameSite === "none",
  sameSite: env.cookieSameSite,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email || "");
  const password = String(req.body?.password || "");

  if (!email || !EMAIL_REGEX.test(email) || !password) {
    throw new AppError("Please provide a valid email and password.", 400);
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  if (!user.isActive) {
    throw new AppError(
      "Your account is inactive. Please contact a Super Admin.",
      403,
    );
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError("Invalid email or password.", 401);
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);
  res.cookie(env.cookieName, token, getCookieOptions());

  await recordActivity({
    actor: user,
    action: "user_login",
    entityType: "auth",
    entityId: user._id,
    summary: `${user.name} signed in to the CRM`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Signed in successfully.",
    data: {
      user: user.toJSON(),
      capabilities: {
        emailConfigured: isEmailConfigured(),
      },
    },
  });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  let actor = req.user || null;
  if (!actor && req.cookies?.[env.cookieName]) {
    try {
      const decoded = jwt.verify(req.cookies[env.cookieName], env.jwtSecret);
      actor = await User.findById(decoded.sub);
    } catch {
      actor = null;
    }
  }

  const { maxAge: _, ...clearOptions } = getCookieOptions();
  res.clearCookie(env.cookieName, clearOptions);

  if (actor) {
    await recordActivity({
      actor,
      action: "user_logout",
      entityType: "auth",
      entityId: actor._id,
      summary: `${actor.name} signed out`,
      ipAddress: req.ip,
    });
  }

  res.status(200).json({
    success: true,
    message: "Signed out successfully.",
  });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toJSON(),
      capabilities: {
        emailConfigured: isEmailConfigured(),
      },
    },
  });
});

// PATCH /api/auth/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, title, preferences } = req.body || {};
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  if (typeof name === "string" && cleanString(name, 100).length >= 2) {
    user.name = cleanString(name, 100);
  }

  if (typeof title === "string") {
    user.title = cleanString(title, 80);
  }

  if (preferences && typeof preferences === "object") {
    const allowedRanges = ["today", "7d", "30d", "90d", "year", "all"];
    if (allowedRanges.includes(preferences.defaultDateRange)) {
      user.preferences.defaultDateRange = preferences.defaultDateRange;
    }
    const pageSize = Number(preferences.pageSize);
    if (!Number.isNaN(pageSize) && pageSize >= 5 && pageSize <= 100) {
      user.preferences.pageSize = pageSize;
    }
    if (typeof preferences.defaultSort === "string") {
      user.preferences.defaultSort = cleanString(preferences.defaultSort, 30);
    }
    if (typeof preferences.emailNotifications === "boolean") {
      user.preferences.emailNotifications = preferences.emailNotifications;
    }
  }

  await user.save();

  await recordActivity({
    actor: user,
    action: "profile_updated",
    entityType: "user",
    entityId: user._id,
    summary: `${user.name} updated their profile settings`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Profile updated successfully.",
    data: user.toJSON(),
  });
});

// PATCH /api/auth/password
export const changePassword = asyncHandler(async (req, res) => {
  const currentPassword = String(req.body?.currentPassword || "");
  const newPassword = String(req.body?.newPassword || "");

  if (!currentPassword || !newPassword) {
    throw new AppError("Current and new password are required.", 400);
  }

  if (newPassword.length < 8) {
    throw new AppError("New password must be at least 8 characters long.", 400);
  }

  const user = await User.findById(req.user._id).select("+passwordHash");
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError("Current password is incorrect.", 401);
  }

  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();

  await recordActivity({
    actor: user,
    action: "password_changed",
    entityType: "auth",
    entityId: user._id,
    summary: `${user.name} changed their account password`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Password changed successfully.",
  });
});

// GET /api/users/team (available to all authenticated CRM users for assignment labels)
export const getTeamMembers = asyncHandler(async (req, res) => {
  const users = await User.find({ isActive: true })
    .select("_id name email role title")
    .sort({ name: 1 })
    .lean();

  res.status(200).json({
    success: true,
    data: users,
  });
});

// GET /api/users (super_admin and admin)
export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

// POST /api/users (super_admin only)
export const createUser = asyncHandler(async (req, res) => {
  const name = cleanString(req.body?.name || "", 100);
  const email = normalizeEmail(cleanString(req.body?.email || "", 150));
  const password = String(req.body?.password || "");
  const role = USER_ROLES.includes(req.body?.role) ? req.body.role : "sales_rep";
  const title = cleanString(req.body?.title || "", 80);

  if (!name || name.length < 2) {
    throw new AppError("Name must be at least 2 characters.", 400);
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    throw new AppError("Please enter a valid email address.", 400);
  }
  if (!password || password.length < 8) {
    throw new AppError("Password must be at least 8 characters.", 400);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError("An account with this email already exists.", 409);
  }

  const passwordHash = await User.hashPassword(password);
  const created = await User.create({
    name,
    email,
    passwordHash,
    role,
    title,
    isActive: true,
  });

  await recordActivity({
    actor: req.user,
    action: "user_created",
    entityType: "user",
    entityId: created._id,
    summary: `Created team member ${created.name} (${created.role})`,
    changes: { role: created.role, email: created.email },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: "Team member created successfully.",
    data: created.toJSON(),
  });
});

// PATCH /api/users/:id (super_admin only)
export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError("Invalid user ID.", 400);
  }

  const target = await User.findById(id);
  if (!target) {
    throw new AppError("User not found.", 404);
  }

  const { name, title, role, isActive, newPassword } = req.body || {};
  const changes = {};

  if (typeof name === "string" && cleanString(name, 100).length >= 2) {
    target.name = cleanString(name, 100);
    changes.name = target.name;
  }

  if (typeof title === "string") {
    target.title = cleanString(title, 80);
    changes.title = target.title;
  }

  if (role && USER_ROLES.includes(role)) {
    if (
      target._id.toString() === req.user._id.toString() &&
      role !== "super_admin"
    ) {
      throw new AppError("You cannot downgrade your own Super Admin role.", 400);
    }
    changes.role = { from: target.role, to: role };
    target.role = role;
  }

  if (typeof isActive === "boolean") {
    if (target._id.toString() === req.user._id.toString() && !isActive) {
      throw new AppError("You cannot deactivate your own account.", 400);
    }
    changes.isActive = { from: target.isActive, to: isActive };
    target.isActive = isActive;
  }

  if (typeof newPassword === "string" && newPassword.length > 0) {
    if (newPassword.length < 8) {
      throw new AppError("New password must be at least 8 characters.", 400);
    }
    target.passwordHash = await User.hashPassword(newPassword);
    changes.passwordReset = true;
  }

  await target.save();

  await recordActivity({
    actor: req.user,
    action: "user_updated",
    entityType: "user",
    entityId: target._id,
    summary: `Updated team member ${target.name}`,
    changes,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "User updated successfully.",
    data: target.toJSON(),
  });
});
