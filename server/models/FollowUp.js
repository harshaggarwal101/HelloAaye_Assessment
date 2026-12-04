import mongoose from "mongoose";

const followUpSchema = new mongoose.Schema(
  {
    inquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inquiry",
      required: true,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Follow-up title is required"],
      trim: true,
      maxlength: [160, "Title cannot exceed 160 characters"],
    },
    type: {
      type: String,
      enum: ["Call", "Email", "Demo", "Proposal Review", "Check-in"],
      default: "Call",
    },
    scheduledAt: {
      type: Date,
      required: [true, "Scheduled date and time is required"],
      index: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [1500, "Note cannot exceed 1500 characters"],
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled"],
      default: "pending",
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    completionNotes: {
      type: String,
      trim: true,
      maxlength: [1000, "Completion notes cannot exceed 1000 characters"],
      default: "",
    },
    overdueNotifiedAt: {
      type: Date,
      default: null,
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

followUpSchema.index({ status: 1, scheduledAt: 1 });
followUpSchema.index({ assignedTo: 1, status: 1, scheduledAt: 1 });

const FollowUp = mongoose.model("FollowUp", followUpSchema);

export default FollowUp;
