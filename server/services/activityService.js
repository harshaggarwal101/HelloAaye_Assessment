import ActivityLog from "../models/ActivityLog.js";

export const recordActivity = async ({
  actor = null,
  action,
  entityType,
  entityId = null,
  inquiry = null,
  summary,
  changes = null,
  ipAddress = "",
}) => {
  try {
    await ActivityLog.create({
      actor: actor?._id || null,
      actorName: actor?.name || "Public Visitor",
      actorRole: actor?.role || "visitor",
      action,
      entityType,
      entityId,
      inquiry,
      summary,
      changes,
      ipAddress,
    });
  } catch (error) {
    // Audit logging should not crash the primary operation if transient failure occurs
    console.error("ActivityLog write failed:", error.message);
  }
};
