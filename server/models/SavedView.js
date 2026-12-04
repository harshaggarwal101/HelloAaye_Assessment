import mongoose from "mongoose";

const savedViewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "View name is required"],
      trim: true,
      maxlength: [80, "View name cannot exceed 80 characters"],
    },
    filters: {
      search: { type: String, default: "" },
      status: { type: String, default: "All" },
      country: { type: String, default: "All" },
      industry: { type: String, default: "All" },
      companySize: { type: String, default: "All" },
      assignedTo: { type: String, default: "All" },
      source: { type: String, default: "All" },
      priority: { type: String, default: "All" },
      tag: { type: String, default: "All" },
      archived: { type: Boolean, default: false },
    },
    sortBy: {
      type: String,
      default: "newest",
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

savedViewSchema.index({ user: 1, createdAt: -1 });

const SavedView = mongoose.model("SavedView", savedViewSchema);

export default SavedView;
