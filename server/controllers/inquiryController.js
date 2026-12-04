import Inquiry from "../models/Inquiry.js";
import InternalNote from "../models/InternalNote.js";
import FollowUp from "../models/FollowUp.js";
import Notification from "../models/Notification.js";
import ActivityLog from "../models/ActivityLog.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  EMAIL_REGEX,
  INQUIRY_SOURCES,
  LEAD_STATUSES,
  PHONE_REGEX,
  asQueryString,
  cleanMultilineString,
  cleanString,
  escapeRegex,
  isValidObjectId,
  normalizeEmail,
  normalizePhoneDigits,
} from "../utils/validators.js";
import { calculateLeadScore } from "../services/leadScoringService.js";
import { findPotentialDuplicates } from "../services/duplicateService.js";
import { recordActivity } from "../services/activityService.js";
import {
  notifyAdminUsers,
  notifyUser,
} from "../services/notificationService.js";
import {
  sendInquiryAcknowledgementEmail,
  sendLeadAssignmentEmail,
  sendSalesNewInquiryEmail,
} from "../services/emailService.js";
import { buildInquiriesCsv } from "../services/csvService.js";

const buildDateRangeFilter = ({ dateRange, dateFrom, dateTo }) => {
  const filter = {};
  const now = new Date();

  if (dateRange && dateRange !== "all" && dateRange !== "custom") {
    const start = new Date(now);
    if (dateRange === "today") {
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === "7d") {
      start.setDate(start.getDate() - 7);
    } else if (dateRange === "30d") {
      start.setDate(start.getDate() - 30);
    } else if (dateRange === "90d") {
      start.setDate(start.getDate() - 90);
    } else if (dateRange === "year") {
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
    }
    filter.$gte = start;
  }

  if (dateFrom) {
    const parsedFrom = new Date(dateFrom);
    if (!Number.isNaN(parsedFrom.getTime())) {
      filter.$gte = parsedFrom;
    }
  }

  if (dateTo) {
    const parsedTo = new Date(dateTo);
    if (!Number.isNaN(parsedTo.getTime())) {
      parsedTo.setHours(23, 59, 59, 999);
      filter.$lte = parsedTo;
    }
  }

  return Object.keys(filter).length > 0 ? filter : null;
};

const buildInquiryQuery = (queryParams, user) => {
  const query = {};

  const assignedTo = asQueryString(queryParams.assignedTo);
  const archived = asQueryString(queryParams.archived);
  const status = asQueryString(queryParams.status);
  const country = asQueryString(queryParams.country);
  const industry = asQueryString(queryParams.industry);
  const companySize = asQueryString(queryParams.companySize);
  const source = asQueryString(queryParams.source);
  const priority = asQueryString(queryParams.priority);
  const tag = asQueryString(queryParams.tag);
  const search = asQueryString(queryParams.search);

  // Sales reps only see active inquiries assigned to them
  if (user.role === "sales_rep") {
    query.assignedTo = user._id;
    query.isArchived = { $ne: true };
  } else {
    if (assignedTo && assignedTo !== "All") {
      if (assignedTo === "unassigned") {
        query.assignedTo = null;
      } else if (isValidObjectId(assignedTo)) {
        query.assignedTo = assignedTo;
      }
    }

    if (archived === "true") {
      query.isArchived = true;
    } else if (archived !== "all") {
      query.isArchived = { $ne: true };
    }
  }

  if (status && status !== "All") {
    query.status = status;
  }

  if (country && country !== "All") {
    query.country = country;
  }

  if (industry && industry !== "All") {
    query.industry = industry;
  }

  if (companySize && companySize !== "All") {
    query.companySize = companySize;
  }

  if (source && source !== "All") {
    query.source = source;
  }

  if (priority && priority !== "All") {
    query.priority = priority;
  }

  if (tag && tag !== "All") {
    query.tags = tag;
  }

  if (queryParams.minScore !== undefined || queryParams.maxScore !== undefined) {
    const scoreFilter = {};
    const minStr = asQueryString(String(queryParams.minScore ?? ""));
    const maxStr = asQueryString(String(queryParams.maxScore ?? ""));
    const min = Number(minStr);
    const max = Number(maxStr);
    if (!Number.isNaN(min) && minStr !== "") {
      scoreFilter.$gte = min;
    }
    if (!Number.isNaN(max) && maxStr !== "") {
      scoreFilter.$lte = max;
    }
    if (Object.keys(scoreFilter).length > 0) {
      query.leadScore = scoreFilter;
    }
  }

  const createdRange = buildDateRangeFilter({
    dateRange: asQueryString(queryParams.dateRange),
    dateFrom: asQueryString(queryParams.dateFrom),
    dateTo: asQueryString(queryParams.dateTo),
  });
  if (createdRange) {
    query.createdAt = createdRange;
  }

  if (search) {
    const safeSearch = escapeRegex(search);
    const regex = new RegExp(safeSearch, "i");
    query.$or = [
      { fullName: regex },
      { companyName: regex },
      { email: regex },
      { phone: regex },
      { referenceId: regex },
    ];
  }

  return query;
};

const getSortOption = (sortBy = "newest") => {
  switch (sortBy) {
    case "oldest":
    case "Oldest":
      return { createdAt: 1 };
    case "name_asc":
    case "A-Z":
      return { fullName: 1 };
    case "name_desc":
    case "Z-A":
      return { fullName: -1 };
    case "company_asc":
      return { companyName: 1 };
    case "company_desc":
      return { companyName: -1 };
    case "score_desc":
      return { leadScore: -1, createdAt: -1 };
    case "score_asc":
      return { leadScore: 1, createdAt: -1 };
    case "updated_desc":
      return { updatedAt: -1 };
    case "newest":
    case "Newest":
    default:
      return { createdAt: -1 };
  }
};

const assertInquiryAccess = (inquiry, user) => {
  if (!inquiry) {
    throw new AppError("Inquiry not found.", 404);
  }

  const assignedId = (inquiry.assignedTo?._id || inquiry.assignedTo)?.toString();
  if (user.role === "sales_rep") {
    if (!assignedId || assignedId !== user._id.toString()) {
      throw new AppError("You do not have access to this inquiry.", 403);
    }
    if (inquiry.isArchived) {
      throw new AppError("Archived inquiries are only accessible to admins.", 403);
    }
  }
};

// POST /api/inquiry & POST /api/inquiries (Public)
export const createInquiry = asyncHandler(async (req, res) => {
  const payload = req.validatedInquiry;

  // Guard against rapid accidental duplicate clicks within 60 seconds
  const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
  const recentDuplicate = await Inquiry.findOne({
    email: payload.email,
    companyName: payload.companyName,
    message: payload.message,
    createdAt: { $gte: oneMinuteAgo },
  }).lean();

  if (recentDuplicate) {
    return res.status(200).json({
      success: true,
      duplicatePrevented: true,
      message: `Your inquiry was already received (Reference: ${recentDuplicate.referenceId}).`,
      data: {
        _id: recentDuplicate._id,
        referenceId: recentDuplicate.referenceId,
        fullName: recentDuplicate.fullName,
        companyName: recentDuplicate.companyName,
        status: recentDuplicate.status || "New",
        createdAt: recentDuplicate.createdAt,
      },
    });
  }

  const scoreInfo = calculateLeadScore(payload);
  const potentialDuplicates = await findPotentialDuplicates({
    email: payload.email,
    phone: payload.phone,
    companyName: payload.companyName,
    fullName: payload.fullName,
  });

  const inquiry = await Inquiry.create({
    ...payload,
    status: "New",
    previousStatus: "New",
    ...scoreInfo,
    duplicateWarning: potentialDuplicates.length > 0,
    lastActivityAt: new Date(),
  });

  // Fire background side effects safely
  await Promise.allSettled([
    recordActivity({
      actor: null,
      action: "inquiry_created",
      entityType: "inquiry",
      entityId: inquiry._id,
      inquiry: inquiry._id,
      summary: `New inquiry ${inquiry.referenceId} submitted by ${inquiry.fullName} (${inquiry.companyName})`,
      changes: {
        source: inquiry.source,
        leadScore: inquiry.leadScore,
        priority: inquiry.priority,
      },
      ipAddress: req.ip,
    }),
    notifyAdminUsers({
      type: "new_inquiry",
      title: `New ${inquiry.priority}-Priority Lead`,
      message: `${inquiry.fullName} from ${inquiry.companyName} submitted an inquiry (Score: ${inquiry.leadScore}).`,
      inquiryId: inquiry._id,
    }),
    sendInquiryAcknowledgementEmail(inquiry),
    sendSalesNewInquiryEmail(inquiry),
  ]);

  res.status(201).json({
    success: true,
    message: "Thank you! Your inquiry has been submitted successfully.",
    data: {
      _id: inquiry._id,
      referenceId: inquiry.referenceId,
      fullName: inquiry.fullName,
      companyName: inquiry.companyName,
      status: inquiry.status,
      createdAt: inquiry.createdAt,
    },
  });
});

// GET /api/inquiries (Protected CRM list with search, filter, sort, pagination)
export const getAllInquiries = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 15));
  const skip = (page - 1) * limit;

  const query = buildInquiryQuery(req.query, req.user);
  const sort = getSortOption(req.query.sortBy);

  const scopeBase =
    req.user.role === "sales_rep" ? { assignedTo: req.user._id } : {};

  const [inquiries, total, countries, industries, companySizes, tags] =
    await Promise.all([
      Inquiry.find(query)
        .populate("assignedTo", "name email role title")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Inquiry.countDocuments(query),
      Inquiry.distinct("country", scopeBase),
      Inquiry.distinct("industry", scopeBase),
      Inquiry.distinct("companySize", scopeBase),
      Inquiry.distinct("tags", scopeBase),
    ]);

  // Normalize legacy records that may not have CRM defaults stored in MongoDB
  const normalized = inquiries.map((inq) => ({
    ...inq,
    status: inq.status || "New",
    leadScore: inq.leadScore ?? 50,
    priority: inq.priority || "Medium",
    tags: Array.isArray(inq.tags) ? inq.tags : [],
    source: inq.source || "Direct",
    isArchived: Boolean(inq.isArchived),
  }));

  res.status(200).json({
    success: true,
    count: normalized.length,
    data: normalized,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    facets: {
      countries: countries.filter(Boolean).sort(),
      industries: industries.filter(Boolean).sort(),
      companySizes: companySizes.filter(Boolean),
      tags: tags.filter(Boolean).sort(),
    },
  });
});

// GET /api/inquiries/:id (Protected full CRM record view)
export const getInquiryById = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid inquiry ID.", 400);
  }

  const inquiry = await Inquiry.findById(req.params.id)
    .populate("assignedTo", "name email role title")
    .populate("archivedBy", "name email")
    .lean();

  assertInquiryAccess(inquiry, req.user);

  const [notes, followUps, activity, duplicates] = await Promise.all([
    InternalNote.find({ inquiry: inquiry._id })
      .populate("author", "name email role")
      .sort({ createdAt: -1 })
      .lean(),
    FollowUp.find({ inquiry: inquiry._id })
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email")
      .populate("completedBy", "name email")
      .sort({ scheduledAt: 1 })
      .lean(),
    ActivityLog.find({ inquiry: inquiry._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    findPotentialDuplicates({
      email: inquiry.email,
      phone: inquiry.phone,
      companyName: inquiry.companyName,
      fullName: inquiry.fullName,
      excludeId: inquiry._id,
    }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      inquiry: {
        ...inquiry,
        status: inquiry.status || "New",
        leadScore: inquiry.leadScore ?? 50,
        priority: inquiry.priority || "Medium",
        tags: Array.isArray(inquiry.tags) ? inquiry.tags : [],
        source: inquiry.source || "Direct",
      },
      notes,
      followUps,
      activity,
      duplicates,
    },
  });
});

// PATCH /api/inquiries/:id (Update permitted contact/lead fields)
export const updateInquiry = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid inquiry ID.", 400);
  }

  const inquiry = await Inquiry.findById(req.params.id);
  assertInquiryAccess(inquiry, req.user);

  const allowedFields = [
    "fullName",
    "companyName",
    "email",
    "phone",
    "country",
    "industry",
    "companySize",
    "message",
    "source",
  ];

  const changes = {};
  for (const field of allowedFields) {
    if (req.body[field] === undefined) continue;
    let nextVal = req.body[field];
    if (field === "email") {
      nextVal = normalizeEmail(cleanString(nextVal, 160));
      if (!EMAIL_REGEX.test(nextVal)) {
        throw new AppError("Invalid email address.", 400);
      }
    } else if (field === "phone") {
      nextVal = cleanString(nextVal, 30);
      const digits = normalizePhoneDigits(nextVal).replace(/\D/g, "");
      if (!PHONE_REGEX.test(nextVal) || digits.length < 7) {
        throw new AppError("Invalid phone number.", 400);
      }
      inquiry.normalizedPhone = normalizePhoneDigits(nextVal);
    } else if (field === "message") {
      nextVal = cleanMultilineString(nextVal, 3000);
      if (nextVal.length < 5) {
        throw new AppError("Message must be at least 5 characters.", 400);
      }
    } else if (field === "source") {
      if (!INQUIRY_SOURCES.includes(nextVal)) {
        throw new AppError("Invalid inquiry source.", 400);
      }
    } else {
      nextVal = cleanString(nextVal, 160);
      if (!nextVal) {
        throw new AppError(`${field} cannot be empty.`, 400);
      }
    }

    if (inquiry[field] !== nextVal) {
      changes[field] = { from: inquiry[field], to: nextVal };
      inquiry[field] = nextVal;
    }
  }

  // Recalculate lead score deterministically
  const scoreInfo = calculateLeadScore(inquiry);
  inquiry.leadScore = scoreInfo.leadScore;
  inquiry.priority = scoreInfo.priority;
  inquiry.scoreBreakdown = scoreInfo.scoreBreakdown;
  inquiry.lastActivityAt = new Date();

  await inquiry.save();
  await inquiry.populate("assignedTo", "name email role title");

  if (Object.keys(changes).length > 0) {
    await recordActivity({
      actor: req.user,
      action: "inquiry_updated",
      entityType: "inquiry",
      entityId: inquiry._id,
      inquiry: inquiry._id,
      summary: `${req.user.name} updated details for ${inquiry.fullName} (${inquiry.referenceId || inquiry._id})`,
      changes,
      ipAddress: req.ip,
    });
  }

  res.status(200).json({
    success: true,
    message: "Inquiry updated successfully.",
    data: inquiry,
  });
});

// PATCH /api/inquiries/:id/status
export const updateInquiryStatus = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid inquiry ID.", 400);
  }

  const nextStatus = req.body?.status;
  if (!LEAD_STATUSES.includes(nextStatus)) {
    throw new AppError("Invalid lead status.", 400);
  }

  const inquiry = await Inquiry.findById(req.params.id);
  assertInquiryAccess(inquiry, req.user);

  const prevStatus = inquiry.status || "New";
  if (prevStatus === nextStatus) {
    await inquiry.populate("assignedTo", "name email role title");
    return res.status(200).json({
      success: true,
      message: "Status unchanged.",
      data: inquiry,
    });
  }

  if (nextStatus === "Archived") {
    if (req.user.role === "sales_rep") {
      throw new AppError("Only admins can archive inquiries.", 403);
    }
    inquiry.previousStatus = prevStatus;
    inquiry.isArchived = true;
    inquiry.archivedAt = new Date();
    inquiry.archivedBy = req.user._id;
  } else if (inquiry.isArchived) {
    inquiry.isArchived = false;
    inquiry.archivedAt = null;
    inquiry.archivedBy = null;
  }

  inquiry.status = nextStatus;
  if (!inquiry.firstRespondedAt && nextStatus !== "New") {
    inquiry.firstRespondedAt = new Date();
  }
  inquiry.lastActivityAt = new Date();

  await inquiry.save();
  await inquiry.populate("assignedTo", "name email role title");

  await recordActivity({
    actor: req.user,
    action: "status_changed",
    entityType: "inquiry",
    entityId: inquiry._id,
    inquiry: inquiry._id,
    summary: `Status changed from "${prevStatus}" to "${nextStatus}"`,
    changes: { status: { from: prevStatus, to: nextStatus } },
    ipAddress: req.ip,
  });

  if (nextStatus === "Converted") {
    await notifyAdminUsers({
      type: "lead_converted",
      title: "Lead Converted!",
      message: `${inquiry.companyName} (${inquiry.fullName}) was marked Converted by ${req.user.name}.`,
      inquiryId: inquiry._id,
      excludeUserId: req.user._id,
    });
  } else if (
    inquiry.assignedTo &&
    inquiry.assignedTo._id.toString() !== req.user._id.toString()
  ) {
    await notifyUser({
      recipientId: inquiry.assignedTo._id,
      type: "status_changed",
      title: "Lead Status Updated",
      message: `${inquiry.companyName} moved from ${prevStatus} to ${nextStatus}.`,
      inquiryId: inquiry._id,
    });
  }

  res.status(200).json({
    success: true,
    message: `Lead status updated to ${nextStatus}.`,
    data: inquiry,
  });
});

// PATCH /api/inquiries/:id/assign (Admin & Super Admin)
export const assignInquiry = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid inquiry ID.", 400);
  }

  const inquiry = await Inquiry.findById(req.params.id).populate(
    "assignedTo",
    "name email",
  );
  if (!inquiry) {
    throw new AppError("Inquiry not found.", 404);
  }

  const { assignedTo } = req.body || {};
  const previousAssigneeName = inquiry.assignedTo?.name || "Unassigned";

  let newAssignee = null;
  if (assignedTo) {
    if (!isValidObjectId(assignedTo)) {
      throw new AppError("Invalid assignee user ID.", 400);
    }
    newAssignee = await User.findById(assignedTo);
    if (!newAssignee || !newAssignee.isActive) {
      throw new AppError("Target team member not found or inactive.", 404);
    }
    inquiry.assignedTo = newAssignee._id;
  } else {
    inquiry.assignedTo = null;
  }

  inquiry.lastActivityAt = new Date();
  await inquiry.save();
  await inquiry.populate("assignedTo", "name email role title");

  const nextAssigneeName = newAssignee ? newAssignee.name : "Unassigned";

  await recordActivity({
    actor: req.user,
    action: "lead_assigned",
    entityType: "inquiry",
    entityId: inquiry._id,
    inquiry: inquiry._id,
    summary: `Assigned lead from ${previousAssigneeName} to ${nextAssigneeName}`,
    changes: {
      assignedTo: { from: previousAssigneeName, to: nextAssigneeName },
    },
    ipAddress: req.ip,
  });

  if (newAssignee && newAssignee._id.toString() !== req.user._id.toString()) {
    await Promise.allSettled([
      notifyUser({
        recipientId: newAssignee._id,
        type: "lead_assigned",
        title: "New Lead Assigned",
        message: `${req.user.name} assigned ${inquiry.fullName} (${inquiry.companyName}) to you.`,
        inquiryId: inquiry._id,
      }),
      sendLeadAssignmentEmail(newAssignee, inquiry),
    ]);
  }

  res.status(200).json({
    success: true,
    message: newAssignee
      ? `Lead assigned to ${newAssignee.name}.`
      : "Lead unassigned.",
    data: inquiry,
  });
});

// PATCH /api/inquiries/:id/tags
export const updateInquiryTags = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid inquiry ID.", 400);
  }

  const inquiry = await Inquiry.findById(req.params.id);
  assertInquiryAccess(inquiry, req.user);

  const rawTags = Array.isArray(req.body?.tags) ? req.body.tags : [];
  const cleanTags = [
    ...new Set(
      rawTags
        .map((t) => cleanString(t, 40))
        .filter(Boolean)
        .slice(0, 12),
    ),
  ];

  const prevTags = inquiry.tags || [];
  inquiry.tags = cleanTags;
  inquiry.lastActivityAt = new Date();
  await inquiry.save();

  await recordActivity({
    actor: req.user,
    action: "tags_updated",
    entityType: "inquiry",
    entityId: inquiry._id,
    inquiry: inquiry._id,
    summary: `Updated tags for ${inquiry.companyName}`,
    changes: { tags: { from: prevTags, to: cleanTags } },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Tags updated.",
    data: inquiry,
  });
});

// PATCH /api/inquiries/:id/archive
export const archiveInquiry = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid inquiry ID.", 400);
  }

  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) {
    throw new AppError("Inquiry not found.", 404);
  }

  if (!inquiry.isArchived) {
    inquiry.previousStatus =
      inquiry.status && inquiry.status !== "Archived" ? inquiry.status : "New";
    inquiry.status = "Archived";
    inquiry.isArchived = true;
    inquiry.archivedAt = new Date();
    inquiry.archivedBy = req.user._id;
    inquiry.lastActivityAt = new Date();
    await inquiry.save();

    await recordActivity({
      actor: req.user,
      action: "inquiry_archived",
      entityType: "inquiry",
      entityId: inquiry._id,
      inquiry: inquiry._id,
      summary: `Archived inquiry ${inquiry.referenceId || inquiry._id} (${inquiry.companyName})`,
      ipAddress: req.ip,
    });
  }

  res.status(200).json({
    success: true,
    message: "Inquiry archived.",
    data: inquiry,
  });
});

// PATCH /api/inquiries/:id/restore
export const restoreInquiry = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid inquiry ID.", 400);
  }

  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) {
    throw new AppError("Inquiry not found.", 404);
  }

  const restoredStatus =
    inquiry.previousStatus && inquiry.previousStatus !== "Archived"
      ? inquiry.previousStatus
      : "New";

  inquiry.isArchived = false;
  inquiry.archivedAt = null;
  inquiry.archivedBy = null;
  inquiry.status = restoredStatus;
  inquiry.lastActivityAt = new Date();
  await inquiry.save();

  await recordActivity({
    actor: req.user,
    action: "inquiry_restored",
    entityType: "inquiry",
    entityId: inquiry._id,
    inquiry: inquiry._id,
    summary: `Restored inquiry ${inquiry.referenceId || inquiry._id} to "${restoredStatus}"`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: `Inquiry restored to ${restoredStatus}.`,
    data: inquiry,
  });
});

// DELETE /api/inquiries/:id & DELETE /api/inquiry/:id (Super Admin only)
export const deleteInquiry = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid inquiry ID.", 400);
  }

  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) {
    throw new AppError("Inquiry not found.", 404);
  }

  const summary = `Permanently deleted inquiry ${inquiry.referenceId || inquiry._id} (${inquiry.fullName} - ${inquiry.companyName})`;

  await Promise.all([
    InternalNote.deleteMany({ inquiry: inquiry._id }),
    FollowUp.deleteMany({ inquiry: inquiry._id }),
    Notification.deleteMany({ inquiry: inquiry._id }),
    inquiry.deleteOne(),
  ]);

  await recordActivity({
    actor: req.user,
    action: "inquiry_deleted",
    entityType: "inquiry",
    entityId: inquiry._id,
    summary,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Inquiry permanently deleted.",
  });
});

// POST /api/inquiries/bulk
export const bulkActionInquiries = asyncHandler(async (req, res) => {
  const { ids, action, payload } = req.body || {};

  if (!Array.isArray(ids) || ids.length === 0) {
    throw new AppError("Please select at least one inquiry.", 400);
  }

  const validIds = ids.filter(isValidObjectId);
  if (validIds.length !== ids.length) {
    throw new AppError("One or more inquiry IDs are invalid.", 400);
  }

  if (validIds.length > 100) {
    throw new AppError("Bulk actions are limited to 100 records at once.", 400);
  }

  const scopeFilter =
    req.user.role === "sales_rep"
      ? { _id: { $in: validIds }, assignedTo: req.user._id, isArchived: { $ne: true } }
      : { _id: { $in: validIds } };

  let modifiedCount = 0;

  if (action === "assign") {
    if (req.user.role === "sales_rep") {
      throw new AppError("Only admins can bulk assign leads.", 403);
    }
    const assigneeId = payload?.assignedTo || null;
    if (assigneeId) {
      if (!isValidObjectId(assigneeId)) {
        throw new AppError("Invalid assignee ID.", 400);
      }
      const targetUser = await User.findById(assigneeId);
      if (!targetUser || !targetUser.isActive) {
        throw new AppError("Target assignee not found or inactive.", 404);
      }
    }
    const result = await Inquiry.updateMany(scopeFilter, {
      $set: { assignedTo: assigneeId, lastActivityAt: new Date() },
    });
    modifiedCount = result.modifiedCount;
  } else if (action === "status") {
    const status = payload?.status;
    if (!LEAD_STATUSES.includes(status)) {
      throw new AppError("Invalid status for bulk update.", 400);
    }
    if (status === "Archived" && req.user.role === "sales_rep") {
      throw new AppError("Only admins can archive inquiries.", 403);
    }
    const updateDoc =
      status === "Archived"
        ? {
            status: "Archived",
            isArchived: true,
            archivedAt: new Date(),
            archivedBy: req.user._id,
            lastActivityAt: new Date(),
          }
        : {
            status,
            lastActivityAt: new Date(),
          };

    const result = await Inquiry.updateMany(scopeFilter, { $set: updateDoc });
    modifiedCount = result.modifiedCount;
  } else if (action === "add_tag") {
    const tag = cleanString(payload?.tag || "", 40);
    if (!tag) {
      throw new AppError("Tag name is required.", 400);
    }
    const result = await Inquiry.updateMany(scopeFilter, {
      $addToSet: { tags: tag },
      $set: { lastActivityAt: new Date() },
    });
    modifiedCount = result.modifiedCount;
  } else if (action === "archive") {
    if (req.user.role === "sales_rep") {
      throw new AppError("Only admins can archive inquiries.", 403);
    }
    const result = await Inquiry.updateMany(scopeFilter, {
      $set: {
        status: "Archived",
        isArchived: true,
        archivedAt: new Date(),
        archivedBy: req.user._id,
        lastActivityAt: new Date(),
      },
    });
    modifiedCount = result.modifiedCount;
  } else if (action === "restore") {
    if (req.user.role === "sales_rep") {
      throw new AppError("Only admins can restore inquiries.", 403);
    }
    const result = await Inquiry.updateMany(scopeFilter, {
      $set: {
        status: "New",
        isArchived: false,
        archivedAt: null,
        archivedBy: null,
        lastActivityAt: new Date(),
      },
    });
    modifiedCount = result.modifiedCount;
  } else if (action === "delete") {
    if (req.user.role !== "super_admin") {
      throw new AppError(
        "Only Super Admins can permanently delete inquiries.",
        403,
      );
    }
    await Promise.all([
      InternalNote.deleteMany({ inquiry: { $in: validIds } }),
      FollowUp.deleteMany({ inquiry: { $in: validIds } }),
      Notification.deleteMany({ inquiry: { $in: validIds } }),
    ]);
    const result = await Inquiry.deleteMany({ _id: { $in: validIds } });
    modifiedCount = result.deletedCount;
  } else {
    throw new AppError("Unsupported bulk action.", 400);
  }

  await recordActivity({
    actor: req.user,
    action: `bulk_${action}`,
    entityType: "inquiry",
    summary: `Bulk action "${action}" applied to ${modifiedCount} inquiries`,
    changes: { count: modifiedCount, action },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: `Bulk action completed (${modifiedCount} records affected).`,
    modifiedCount,
  });
});

// GET /api/inquiries/export (Protected CSV export)
export const exportInquiriesCsv = asyncHandler(async (req, res) => {
  const query = buildInquiryQuery(req.query, req.user);

  if (req.query.ids) {
    const selectedIds = String(req.query.ids)
      .split(",")
      .map((s) => s.trim())
      .filter(isValidObjectId);
    if (selectedIds.length > 0) {
      query._id = { $in: selectedIds };
    }
  }

  const sort = getSortOption(req.query.sortBy);
  const inquiries = await Inquiry.find(query)
    .populate("assignedTo", "name email")
    .sort(sort)
    .limit(5000)
    .lean();

  const csvContent = buildInquiriesCsv(inquiries);

  await recordActivity({
    actor: req.user,
    action: "data_exported",
    entityType: "export",
    summary: `Exported ${inquiries.length} inquiries to CSV`,
    changes: { count: inquiries.length },
    ipAddress: req.ip,
  });

  const stamp = new Date().toISOString().slice(0, 10);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="flowcrm-inquiries-${stamp}.csv"`,
  );
  res.status(200).send(csvContent);
});

// POST /api/inquiries/import (Admin & Super Admin CSV batch import)
export const importInquiries = asyncHandler(async (req, res) => {
  const rows = req.body?.rows;
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new AppError("No inquiry rows provided for import.", 400);
  }

  if (rows.length > 250) {
    throw new AppError("Maximum 250 rows can be imported per batch.", 400);
  }

  const imported = [];
  const errors = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i] || {};
    const fullName = cleanString(row.fullName || "", 120);
    const companyName = cleanString(row.companyName || "", 160);
    const email = normalizeEmail(cleanString(row.email || "", 160));
    const phone = cleanString(row.phone || "", 30);
    const country = cleanString(row.country || "Other", 100);
    const industry = cleanString(row.industry || "Other", 100);
    const companySize = cleanString(row.companySize || "11–50 Employees", 60);
    const message = cleanMultilineString(
      row.message || "Imported via CSV batch tool.",
      3000,
    );

    if (!fullName || !companyName || !email || !EMAIL_REGEX.test(email) || !phone) {
      errors.push({
        row: i + 1,
        email: email || "(missing)",
        reason: "Missing or invalid required contact fields (name, company, valid email, phone).",
      });
      continue;
    }

    const scoreInfo = calculateLeadScore({
      fullName,
      companyName,
      email,
      phone,
      country,
      industry,
      companySize,
      message,
      source: "CSV Import",
    });

    const dupes = await findPotentialDuplicates({
      email,
      phone,
      companyName,
      fullName,
    });

    const doc = await Inquiry.create({
      fullName,
      companyName,
      email,
      phone,
      normalizedPhone: normalizePhoneDigits(phone),
      country,
      industry,
      companySize,
      message,
      source: "CSV Import",
      status: LEAD_STATUSES.includes(row.status) ? row.status : "New",
      ...scoreInfo,
      duplicateWarning: dupes.length > 0,
      lastActivityAt: new Date(),
    });

    imported.push(doc);
  }

  await recordActivity({
    actor: req.user,
    action: "data_imported",
    entityType: "import",
    summary: `Imported ${imported.length} inquiries via CSV (${errors.length} skipped)`,
    changes: { importedCount: imported.length, skippedCount: errors.length },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: `Imported ${imported.length} inquiries (${errors.length} skipped).`,
    data: {
      importedCount: imported.length,
      skippedCount: errors.length,
      errors,
    },
  });
});
