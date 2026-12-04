import ActivityLog from "../models/ActivityLog.js";
import asyncHandler from "../utils/asyncHandler.js";
import { asQueryString, escapeRegex } from "../utils/validators.js";

// GET /api/activity-logs (Super Admin & Admin)
export const getActivityLogs = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const skip = (page - 1) * limit;

  const entityType = asQueryString(req.query.entityType);
  const action = asQueryString(req.query.action);
  const search = asQueryString(req.query.search);

  const query = {};
  if (entityType && entityType !== "All") {
    query.entityType = entityType;
  }
  if (action && action !== "All") {
    query.action = action;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [
      { summary: regex },
      { actorName: regex },
      { action: regex },
    ];
  }

  const [logs, total] = await Promise.all([
    ActivityLog.find(query)
      .populate("inquiry", "referenceId companyName fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ActivityLog.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});
