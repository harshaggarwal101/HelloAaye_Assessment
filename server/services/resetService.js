import mongoose from "mongoose";
import Inquiry from "../models/Inquiry.js";
import InternalNote from "../models/InternalNote.js";
import FollowUp from "../models/FollowUp.js";
import Notification from "../models/Notification.js";
import ActivityLog from "../models/ActivityLog.js";
import User from "../models/User.js";

export const REQUIRED_CONFIRM_TOKEN = "DELETE_ALL_INQUIRIES";

/**
 * Controlled, explicitly confirmed fresh-launch cleanup of legacy inquiry data.
 * Deletes only inquiries and inquiry-linked records (notes, follow-ups, notifications,
 * and inquiry/note/follow-up activity logs) without dropping the database or touching users.
 */
export const resetInquiryData = async ({ confirmToken, expectedDbName }) => {
  if (confirmToken !== REQUIRED_CONFIRM_TOKEN) {
    throw new Error(
      `Explicit confirmation required. Pass --confirm=${REQUIRED_CONFIRM_TOKEN}`,
    );
  }

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("MongoDB connection is not active.");
  }

  const actualDbName = db.databaseName;
  if (!expectedDbName || expectedDbName !== actualDbName) {
    throw new Error(
      `Target database verification failed. Connected to "${actualDbName}". Pass --db=${actualDbName} to confirm.`,
    );
  }

  const [
    beforeInquiries,
    beforeNotes,
    beforeFollowUps,
    beforeNotifications,
    beforeActivityLogs,
    preservedUsers,
  ] = await Promise.all([
    Inquiry.countDocuments(),
    InternalNote.countDocuments(),
    FollowUp.countDocuments(),
    Notification.countDocuments(),
    ActivityLog.countDocuments({
      $or: [
        { inquiry: { $ne: null } },
        { entityType: { $in: ["inquiry", "note", "follow_up", "export", "import"] } },
      ],
    }),
    User.countDocuments(),
  ]);

  const [
    inquiriesRes,
    notesRes,
    followUpsRes,
    notificationsRes,
    activityRes,
  ] = await Promise.all([
    Inquiry.deleteMany({}),
    InternalNote.deleteMany({}),
    FollowUp.deleteMany({}),
    Notification.deleteMany({}),
    ActivityLog.deleteMany({
      $or: [
        { inquiry: { $ne: null } },
        { entityType: { $in: ["inquiry", "note", "follow_up", "export", "import"] } },
      ],
    }),
  ]);

  return {
    databaseName: actualDbName,
    before: {
      inquiries: beforeInquiries,
      notes: beforeNotes,
      followUps: beforeFollowUps,
      notifications: beforeNotifications,
      inquiryActivityLogs: beforeActivityLogs,
      preservedUsers,
    },
    deleted: {
      inquiries: inquiriesRes.deletedCount,
      notes: notesRes.deletedCount,
      followUps: followUpsRes.deletedCount,
      notifications: notificationsRes.deletedCount,
      inquiryActivityLogs: activityRes.deletedCount,
    },
    preservedUsersAfter: await User.countDocuments(),
  };
};
