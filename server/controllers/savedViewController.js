import SavedView from "../models/SavedView.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { cleanString, isValidObjectId } from "../utils/validators.js";

// GET /api/saved-views
export const getSavedViews = asyncHandler(async (req, res) => {
  const views = await SavedView.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: views,
  });
});

// POST /api/saved-views
export const createSavedView = asyncHandler(async (req, res) => {
  const name = cleanString(req.body?.name || "", 80);
  if (!name) {
    throw new AppError("View name is required.", 400);
  }

  const view = await SavedView.create({
    user: req.user._id,
    name,
    filters: req.body?.filters || {},
    sortBy: cleanString(req.body?.sortBy || "newest", 30),
  });

  res.status(201).json({
    success: true,
    message: "Saved view created.",
    data: view,
  });
});

// DELETE /api/saved-views/:id
export const deleteSavedView = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError("Invalid saved view ID.", 400);
  }

  const deleted = await SavedView.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!deleted) {
    throw new AppError("Saved view not found.", 404);
  }

  res.status(200).json({
    success: true,
    message: "Saved view removed.",
  });
});
