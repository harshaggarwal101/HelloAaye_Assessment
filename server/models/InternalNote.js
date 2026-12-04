import mongoose from "mongoose";

const internalNoteSchema = new mongoose.Schema(
  {
    inquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inquiry",
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: [true, "Note content is required"],
      trim: true,
      maxlength: [3000, "Note cannot exceed 3000 characters"],
    },
    isEdited: {
      type: Boolean,
      default: false,
    },
    editedAt: {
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

internalNoteSchema.index({ inquiry: 1, createdAt: -1 });

const InternalNote = mongoose.model("InternalNote", internalNoteSchema);

export default InternalNote;
