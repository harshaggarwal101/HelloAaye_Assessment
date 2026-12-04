import mongoose from "mongoose";

export const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
export const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Negotiation",
  "Converted",
  "Lost",
  "Archived",
];

export const INQUIRY_SOURCES = [
  "Direct",
  "Organic Search",
  "Referral",
  "Social Media",
  "Campaign",
  "CSV Import",
  "Other",
];

export const COMPANY_SIZES = [
  "1–10 Employees",
  "11–50 Employees",
  "51–200 Employees",
  "201–1000 Employees",
  "1000+ Employees",
];

export const INDUSTRIES = [
  "Technology",
  "SaaS & Software",
  "Finance & FinTech",
  "Healthcare",
  "Education",
  "E-commerce & Retail",
  "Manufacturing",
  "Consulting & Agency",
  "Real Estate",
  "Logistics & Supply Chain",
  "Other",
];

export const USER_ROLES = ["super_admin", "admin", "sales_rep"];

export const isValidObjectId = (value) =>
  typeof value === "string" && mongoose.Types.ObjectId.isValid(value);

export const normalizeEmail = (email = "") =>
  String(email).trim().toLowerCase();

export const normalizePhoneDigits = (phone = "") =>
  String(phone).replace(/[^\d+]/g, "");

export const cleanString = (value = "", maxLength = 500) =>
  String(value)
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);

export const cleanMultilineString = (value = "", maxLength = 3000) =>
  String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);

export const escapeRegex = (str = "") =>
  String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const asQueryString = (value, maxLength = 200) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

export const generateReferenceId = () => {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `INQ-${y}${m}${d}-${rand}`;
};
