import mongoose from "mongoose";
import {
  LEAD_STATUSES,
  INQUIRY_SOURCES,
  generateReferenceId,
  normalizePhoneDigits,
} from "../utils/validators.js";

const scoreFactorSchema = new mongoose.Schema(
  {
    factor: { type: String, required: true },
    points: { type: Number, required: true },
    reason: { type: String, required: true },
  },
  { _id: false },
);

const inquirySchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: [120, "Full name cannot exceed 120 characters"],
    },
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [160, "Company name cannot exceed 160 characters"],
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      lowercase: true,
      maxlength: [160, "Email cannot exceed 160 characters"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      maxlength: [30, "Phone number cannot exceed 30 characters"],
    },
    normalizedPhone: {
      type: String,
      trim: true,
      default: "",
    },
    country: {
      type: String,
      required: [true, "Country is required"],
      trim: true,
      maxlength: [100, "Country cannot exceed 100 characters"],
    },
    industry: {
      type: String,
      required: [true, "Industry is required"],
      trim: true,
      maxlength: [100, "Industry cannot exceed 100 characters"],
    },
    companySize: {
      type: String,
      required: [true, "Company size is required"],
      trim: true,
      maxlength: [60, "Company size cannot exceed 60 characters"],
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [3000, "Message cannot exceed 3000 characters"],
    },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: "New",
    },
    previousStatus: {
      type: String,
      enum: LEAD_STATUSES,
      default: "New",
    },
    leadScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 50,
    },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Medium",
    },
    scoreBreakdown: {
      type: [scoreFactorSchema],
      default: [],
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    source: {
      type: String,
      enum: INQUIRY_SOURCES,
      default: "Direct",
    },
    utmParams: {
      source: { type: String, trim: true, default: "" },
      medium: { type: String, trim: true, default: "" },
      campaign: { type: String, trim: true, default: "" },
    },
    consentAccepted: {
      type: Boolean,
      default: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    archivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    firstRespondedAt: {
      type: Date,
      default: null,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
    duplicateWarning: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  },
);

inquirySchema.pre("validate", function () {
  if (!this.referenceId) {
    this.referenceId = generateReferenceId();
  }
  if (this.phone && !this.normalizedPhone) {
    this.normalizedPhone = normalizePhoneDigits(this.phone);
  }
});

inquirySchema.index({ createdAt: -1 });
inquirySchema.index({ isArchived: 1, status: 1, createdAt: -1 });
inquirySchema.index({ assignedTo: 1, isArchived: 1, status: 1 });
inquirySchema.index({ email: 1 });
inquirySchema.index({ normalizedPhone: 1 });
inquirySchema.index({ country: 1, industry: 1, companySize: 1 });
inquirySchema.index({ leadScore: -1 });
inquirySchema.index({ tags: 1 });
inquirySchema.index({ source: 1 });

const Inquiry = mongoose.model("Inquiry", inquirySchema);

export default Inquiry;
