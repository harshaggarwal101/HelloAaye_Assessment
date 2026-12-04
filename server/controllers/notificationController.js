import Notification from "../models/Notification.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { isValidObjectId } from "../utils/validators.js";
import { syncOverdueFollowUpNotifications } from "../services/notificationService.js";

// GET /api/notifications
export const getNotifications = asyncHandler(async (req, res) => {
  await syncOverdueFollowUpNotifications(req.user._id);

  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipient: req.user._id })
      .populate("inquiry", "referenceId companyName fullName")
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);

  res.status(200).json({
    success: true,
    unreadCount,
    data: notifications,
  });
});

// PATCH /api/notifications/:id/read
export const markNotificationRead = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid notification ID.", 400);
  }

  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { $set: { isRead: true, readAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!notification) {
    throw new AppError("Notification not found.", 404);
  }

  res.status(200).json({
    success: true,
    data: notification,
  });
});

// PATCH /api/notifications/read-all
export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { $set: { isRead: true, readAt: new Date() } },
  );

  res.status(200).json({
    success: true,
    message: "All notifications marked as read.",
  });
});
