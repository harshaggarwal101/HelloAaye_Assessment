import Inquiry from "../models/Inquiry.js";
import User from "../models/User.js";
import { getDbStatus } from "../config/db.js";
import { isEmailConfigured } from "../services/emailService.js";
import asyncHandler from "../utils/asyncHandler.js";

const APP_VERSION = "2.0.0";

// GET /api/health (Public minimal health check)
export const getHealth = (req, res) => {
  const dbStatus = getDbStatus();
  const isHealthy = dbStatus === "connected";

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? "ok" : "degraded",
    database: dbStatus,
    version: APP_VERSION,
    timestamp: new Date().toISOString(),
  });
};

// GET /api/system/status (Authenticated Admin System Status)
export const getSystemStatus = asyncHandler(async (req, res) => {
  const [totalInquiries, totalUsers] = await Promise.all([
    Inquiry.countDocuments(),
    User.countDocuments({ isActive: true }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      appVersion: APP_VERSION,
      databaseStatus: getDbStatus(),
      emailConfigured: isEmailConfigured(),
      uptimeSeconds: Math.floor(process.uptime()),
      totalInquiries,
      activeUsers: totalUsers,
      checkedAt: new Date().toISOString(),
    },
  });
});

// GET /api/docs (OpenAPI 3.0 specification)
export const getOpenApiSpec = (req, res) => {
  res.status(200).json({
    openapi: "3.0.3",
    info: {
      title: "FlowCRM Full-Stack API",
      version: APP_VERSION,
      description:
        "Production REST API for FlowCRM public lead capture and authenticated Lead Management CRM.",
    },
    paths: {
      "/api/health": {
        get: { summary: "Service and database health check" },
      },
      "/api/inquiry": {
        post: { summary: "Submit a public product/sales inquiry" },
      },
      "/api/auth/login": {
        post: { summary: "Authenticate admin/sales user via HttpOnly JWT cookie" },
      },
      "/api/auth/logout": {
        post: { summary: "Clear authentication cookie" },
      },
      "/api/auth/me": {
        get: { summary: "Fetch current authenticated user profile" },
      },
      "/api/inquiries": {
        get: { summary: "List inquiries with search, multi-filters, sort, and pagination" },
      },
      "/api/inquiries/export": {
        get: { summary: "Export authorized filtered/selected inquiries as formula-safe CSV" },
      },
      "/api/inquiries/import": {
        post: { summary: "Batch import validated inquiries from CSV rows (Admin+)" },
      },
      "/api/inquiries/bulk": {
        post: { summary: "Perform bulk assign, status, tag, archive, restore, or delete" },
      },
      "/api/inquiries/{id}": {
        get: { summary: "Get inquiry record with notes, follow-ups, duplicates, and activity" },
        patch: { summary: "Update permitted inquiry fields and recalculate lead score" },
        delete: { summary: "Permanently delete inquiry (Super Admin only)" },
      },
      "/api/inquiries/{id}/status": {
        patch: { summary: "Update inquiry pipeline stage" },
      },
      "/api/inquiries/{id}/assign": {
        patch: { summary: "Assign inquiry to a sales representative (Admin+)" },
      },
      "/api/notes/inquiry/{inquiryId}": {
        get: { summary: "List internal notes for an inquiry" },
        post: { summary: "Add internal note to an inquiry" },
      },
      "/api/follow-ups": {
        get: { summary: "List pending, overdue, upcoming, or completed follow-ups" },
        post: { summary: "Schedule a follow-up reminder" },
      },
      "/api/analytics/overview": {
        get: { summary: "MongoDB aggregation KPIs, funnel, and chart datasets" },
      },
      "/api/notifications": {
        get: { summary: "List user notifications and unread count" },
      },
      "/api/activity-logs": {
        get: { summary: "Paginated audit trail (Admin+)" },
      },
      "/api/saved-views": {
        get: { summary: "List current user's saved filter views" },
        post: { summary: "Create a saved filter view" },
      },
    },
  });
};
