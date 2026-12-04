import FollowUp from "../models/FollowUp.js";
import Inquiry from "../models/Inquiry.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { asQueryString, cleanMultilineString, cleanString, isValidObjectId } from "../utils/validators.js";
import { recordActivity } from "../services/activityService.js";
import { notifyUser } from "../services/notificationService.js";

// GET /api/follow-ups
export const getFollowUps = asyncHandler(async (req, res) => {
  const status = asQueryString(req.query.status) || "all";
  const assignedTo = asQueryString(req.query.assignedTo);
  const inquiryId = asQueryString(req.query.inquiryId);
  const query = {};

  if (req.user.role === "sales_rep") {
    query.assignedTo = req.user._id;
  } else if (assignedTo && assignedTo !== "All" && isValidObjectId(assignedTo)) {
    query.assignedTo = assignedTo;
  }

  if (inquiryId && isValidObjectId(inquiryId)) {
    query.inquiry = inquiryId;
  }

  const now = new Date();
  if (status === "pending") {
    query.status = "pending";
  } else if (status === "overdue") {
    query.status = "pending";
    query.scheduledAt = { $lt: now };
  } else if (status === "upcoming") {
    query.status = "pending";
    query.scheduledAt = { $gte: now };
  } else if (status === "completed") {
    query.status = "completed";
  }

  const followUps = await FollowUp.find(query)
    .populate("inquiry", "referenceId fullName companyName email status priority")
    .populate("assignedTo", "name email role")
    .populate("createdBy", "name email")
    .populate("completedBy", "name email")
    .sort({ scheduledAt: status === "completed" ? -1 : 1 })
    .limit(200)
    .lean();

  res.status(200).json({
    success: true,
    count: followUps.length,
    data: followUps,
  });
});

// POST /api/follow-ups
export const createFollowUp = asyncHandler(async (req, res) => {
  const { inquiryId, assignedTo, title, type, scheduledAt, note } = req.body || {};

  if (!isValidObjectId(inquiryId)) {
    throw new AppError("Valid inquiry ID is required.", 400);
  }

  const inquiry = await Inquiry.findById(inquiryId);
  if (!inquiry) {
    throw new AppError("Inquiry not found.", 404);
  }

  if (
    req.user.role === "sales_rep" &&
    (!inquiry.assignedTo ||
      inquiry.assignedTo.toString() !== req.user._id.toString())
  ) {
    throw new AppError("You can only schedule follow-ups for assigned leads.", 403);
  }

  const targetUserId =
    req.user.role === "sales_rep"
      ? req.user._id
      : assignedTo || inquiry.assignedTo || req.user._id;

  if (!isValidObjectId(String(targetUserId))) {
    throw new AppError("Invalid assigned representative.", 400);
  }

  const assignee = await User.findById(targetUserId);
  if (!assignee || !assignee.isActive) {
    throw new AppError("Assigned representative not found or inactive.", 404);
  }

  const parsedDate = new Date(scheduledAt);
  if (!scheduledAt || Number.isNaN(parsedDate.getTime())) {
    throw new AppError("A valid follow-up date and time is required.", 400);
  }

  const cleanTitle = cleanString(title || "", 160);
  if (!cleanTitle) {
    throw new AppError("Follow-up title is required.", 400);
  }

  const allowedTypes = ["Call", "Email", "Demo", "Proposal Review", "Check-in"];
  const followUp = await FollowUp.create({
    inquiry: inquiry._id,
    assignedTo: assignee._id,
    createdBy: req.user._id,
    title: cleanTitle,
    type: allowedTypes.includes(type) ? type : "Call",
    scheduledAt: parsedDate,
    note: cleanMultilineString(note || "", 1500),
    status: "pending",
  });

  await followUp.populate([
    { path: "inquiry", select: "referenceId fullName companyName email status" },
    { path: "assignedTo", select: "name email role" },
    { path: "createdBy", select: "name email" },
  ]);

  inquiry.lastActivityAt = new Date();
  await inquiry.save();

  await recordActivity({
    actor: req.user,
    action: "follow_up_scheduled",
    entityType: "follow_up",
    entityId: followUp._id,
    inquiry: inquiry._id,
    summary: `Scheduled ${followUp.type} follow-up "${followUp.title}" for ${parsedDate.toISOString().slice(0, 10)}`,
    ipAddress: req.ip,
  });

  if (assignee._id.toString() !== req.user._id.toString()) {
    await notifyUser({
      recipientId: assignee._id,
      type: "follow_up_scheduled",
      title: "Follow-up Assigned",
      message: `${req.user.name} scheduled "${followUp.title}" for ${inquiry.companyName}.`,
      inquiryId: inquiry._id,
    });
  }

  res.status(201).json({
    success: true,
    message: "Follow-up scheduled successfully.",
    data: followUp,
  });
});

// PATCH /api/follow-ups/:id/complete
export const completeFollowUp = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid follow-up ID.", 400);
  }

  const followUp = await FollowUp.findById(req.params.id);
  if (!followUp) {
    throw new AppError("Follow-up not found.", 404);
  }

  if (
    req.user.role === "sales_rep" &&
    followUp.assignedTo.toString() !== req.user._id.toString()
  ) {
    throw new AppError("You can only update your own follow-ups.", 403);
  }

  followUp.status = "completed";
  followUp.completedAt = new Date();
  followUp.completedBy = req.user._id;
  if (req.body?.completionNotes) {
    followUp.completionNotes = cleanMultilineString(req.body.completionNotes, 1000);
  }

  await followUp.save();
  await followUp.populate([
    { path: "inquiry", select: "referenceId fullName companyName email status" },
    { path: "assignedTo", select: "name email role" },
    { path: "completedBy", select: "name email" },
  ]);

  await recordActivity({
    actor: req.user,
    action: "follow_up_completed",
    entityType: "follow_up",
    entityId: followUp._id,
    inquiry: followUp.inquiry?._id || followUp.inquiry,
    summary: `Completed follow-up "${followUp.title}"`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Follow-up marked as completed.",
    data: followUp,
  });
});

// DELETE /api/follow-ups/:id
export const deleteFollowUp = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid follow-up ID.", 400);
  }

  const followUp = await FollowUp.findById(req.params.id);
  if (!followUp) {
    throw new AppError("Follow-up not found.", 404);
  }

  if (
    req.user.role === "sales_rep" &&
    followUp.assignedTo.toString() !== req.user._id.toString()
  ) {
    throw new AppError("You can only delete your own follow-ups.", 403);
  }

  const title = followUp.title;
  const inquiryId = followUp.inquiry;
  await followUp.deleteOne();

  await recordActivity({
    actor: req.user,
    action: "follow_up_deleted",
    entityType: "follow_up",
    entityId: followUp._id,
    inquiry: inquiryId,
    summary: `Removed follow-up "${title}"`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Follow-up deleted.",
  });
});
