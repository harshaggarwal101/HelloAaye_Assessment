import Inquiry from "../models/Inquiry.js";
import InternalNote from "../models/InternalNote.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { cleanMultilineString, isValidObjectId } from "../utils/validators.js";
import { recordActivity } from "../services/activityService.js";
import { notifyUser } from "../services/notificationService.js";

const checkInquiryPermission = async (inquiryId, user) => {
  if (!isValidObjectId(inquiryId)) {
    throw new AppError("Invalid inquiry ID.", 400);
  }
  const inquiry = await Inquiry.findById(inquiryId);
  if (!inquiry) {
    throw new AppError("Inquiry not found.", 404);
  }
  if (
    user.role === "sales_rep" &&
    (!inquiry.assignedTo ||
      inquiry.assignedTo.toString() !== user._id.toString())
  ) {
    throw new AppError("You do not have access to this inquiry.", 403);
  }
  return inquiry;
};

// GET /api/notes/inquiry/:inquiryId
export const getNotesForInquiry = asyncHandler(async (req, res) => {
  const inquiry = await checkInquiryPermission(req.params.inquiryId, req.user);
  const notes = await InternalNote.find({ inquiry: inquiry._id })
    .populate("author", "name email role")
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: notes,
  });
});

// POST /api/notes/inquiry/:inquiryId
export const createNote = asyncHandler(async (req, res) => {
  const inquiry = await checkInquiryPermission(req.params.inquiryId, req.user);
  const content = cleanMultilineString(req.body?.content || "", 3000);

  if (!content) {
    throw new AppError("Note content cannot be empty.", 400);
  }

  const note = await InternalNote.create({
    inquiry: inquiry._id,
    author: req.user._id,
    content,
  });

  await note.populate("author", "name email role");

  inquiry.lastActivityAt = new Date();
  if (!inquiry.firstRespondedAt) {
    inquiry.firstRespondedAt = new Date();
  }
  await inquiry.save();

  await recordActivity({
    actor: req.user,
    action: "note_added",
    entityType: "note",
    entityId: note._id,
    inquiry: inquiry._id,
    summary: `${req.user.name} added an internal note`,
    ipAddress: req.ip,
  });

  if (
    inquiry.assignedTo &&
    inquiry.assignedTo.toString() !== req.user._id.toString()
  ) {
    await notifyUser({
      recipientId: inquiry.assignedTo,
      type: "new_note",
      title: "New Note on Assigned Lead",
      message: `${req.user.name} commented on ${inquiry.companyName}.`,
      inquiryId: inquiry._id,
    });
  }

  res.status(201).json({
    success: true,
    message: "Internal note added.",
    data: note,
  });
});

// PATCH /api/notes/:noteId
export const updateNote = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.noteId)) {
    throw new AppError("Invalid note ID.", 400);
  }

  const note = await InternalNote.findById(req.params.noteId);
  if (!note) {
    throw new AppError("Note not found.", 404);
  }

  await checkInquiryPermission(note.inquiry.toString(), req.user);

  const isAuthor = note.author.toString() === req.user._id.toString();
  if (!isAuthor && req.user.role !== "super_admin") {
    throw new AppError("You can only edit your own notes.", 403);
  }

  const content = cleanMultilineString(req.body?.content || "", 3000);
  if (!content) {
    throw new AppError("Note content cannot be empty.", 400);
  }

  note.content = content;
  note.isEdited = true;
  note.editedAt = new Date();
  await note.save();
  await note.populate("author", "name email role");

  await recordActivity({
    actor: req.user,
    action: "note_updated",
    entityType: "note",
    entityId: note._id,
    inquiry: note.inquiry,
    summary: `${req.user.name} edited an internal note`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Note updated.",
    data: note,
  });
});

// DELETE /api/notes/:noteId
export const deleteNote = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.noteId)) {
    throw new AppError("Invalid note ID.", 400);
  }

  const note = await InternalNote.findById(req.params.noteId);
  if (!note) {
    throw new AppError("Note not found.", 404);
  }

  await checkInquiryPermission(note.inquiry.toString(), req.user);

  const isAuthor = note.author.toString() === req.user._id.toString();
  if (!isAuthor && req.user.role !== "super_admin") {
    throw new AppError("You can only delete your own notes.", 403);
  }

  const inquiryId = note.inquiry;
  await note.deleteOne();

  await recordActivity({
    actor: req.user,
    action: "note_deleted",
    entityType: "note",
    entityId: note._id,
    inquiry: inquiryId,
    summary: `${req.user.name} deleted an internal note`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Note deleted.",
  });
});
