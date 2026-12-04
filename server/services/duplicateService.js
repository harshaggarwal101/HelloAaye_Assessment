import Inquiry from "../models/Inquiry.js";
import {
  escapeRegex,
  normalizeEmail,
  normalizePhoneDigits,
} from "../utils/validators.js";

/**
 * Finds potential duplicate inquiries by normalized email, phone digits,
 * or matching company + contact name.
 */
export const findPotentialDuplicates = async ({
  email,
  phone,
  companyName,
  fullName,
  excludeId = null,
}) => {
  const orConditions = [];

  const cleanEmail = normalizeEmail(email);
  if (cleanEmail) {
    orConditions.push({ email: cleanEmail });
  }

  const cleanPhone = normalizePhoneDigits(phone);
  if (cleanPhone && cleanPhone.replace(/\D/g, "").length >= 7) {
    orConditions.push({ normalizedPhone: cleanPhone });
  }

  if (companyName && fullName) {
    orConditions.push({
      companyName: new RegExp(`^${escapeRegex(companyName.trim())}$`, "i"),
      fullName: new RegExp(`^${escapeRegex(fullName.trim())}$`, "i"),
    });
  }

  if (orConditions.length === 0) return [];

  const query = { $or: orConditions };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Inquiry.find(query)
    .select(
      "_id referenceId fullName companyName email phone status createdAt isArchived",
    )
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();
};
