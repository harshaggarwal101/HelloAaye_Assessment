import Notification from "../models/Notification.js";
import FollowUp from "../models/FollowUp.js";
import User from "../models/User.js";

export const notifyUser = async ({
  recipientId,
  type,
  title,
  message,
  inquiryId = null,
}) => {
  if (!recipientId) return null;
  try {
    return await Notification.create({
      recipient: recipientId,
      type,
      title,
      message,
      inquiry: inquiryId,
    });
  } catch (error) {
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

export const notifyAdminUsers = async ({
  type,
  title,
  message,
  inquiryId = null,
  excludeUserId = null,
}) => {
  try {
    const admins = await User.find({
      role: { $in: ["super_admin", "admin"] },
      isActive: true,
      ...(excludeUserId ? { _id: { $ne: excludeUserId } } : {}),
    }).select("_id");

    if (admins.length === 0) return;

    await Notification.insertMany(
      admins.map((admin) => ({
        recipient: admin._id,
        type,
        title,
        message,
        inquiry: inquiryId,
      })),
    );
  } catch (error) {
    console.error("Admin notification broadcast failed:", error.message);
  }
};

/**
 * Idempotently promotes overdue pending follow-ups into in-app notifications once each.
 * Uses atomic overdueNotifiedAt updates so concurrent requests never create duplicates.
 */
export const syncOverdueFollowUpNotifications = async (recipientId = null) => {
  try {
    const now = new Date();
    const filter = {
      status: "pending",
      scheduledAt: { $lt: now },
      overdueNotifiedAt: null,
      ...(recipientId ? { assignedTo: recipientId } : {}),
    };

    const overdueDocs = await FollowUp.find(filter)
      .populate("inquiry", "companyName referenceId")
      .limit(25)
      .lean();

    if (overdueDocs.length === 0) return 0;

    let createdCount = 0;
    for (const fu of overdueDocs) {
      const claimed = await FollowUp.findOneAndUpdate(
        { _id: fu._id, overdueNotifiedAt: null },
        { $set: { overdueNotifiedAt: now } },
        { returnDocument: "after" },
      );

      if (!claimed || !fu.assignedTo) continue;

      await Notification.create({
        recipient: fu.assignedTo,
        type: "follow_up_overdue",
        title: "Overdue Follow-up Reminder",
        message: `"${fu.title}" for ${fu.inquiry?.companyName || "a lead"} was due ${new Date(fu.scheduledAt).toLocaleDateString()}.`,
        inquiry: fu.inquiry?._id || fu.inquiry || null,
      });
      createdCount += 1;
    }

    return createdCount;
  } catch (error) {
    console.error("Overdue follow-up notification sync failed:", error.message);
    return 0;
  }
};
