import Inquiry from "../models/Inquiry.js";
import asyncHandler from "../utils/asyncHandler.js";

// POST /api/inquiry
export const createInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.create(req.body);

  res.status(201).json({
    success: true,
    message: "Inquiry submitted successfully.",
    data: inquiry,
  });
});

// GET /api/inquiry
export const getAllInquiries = asyncHandler(async (req, res) => {
  const inquiries = await Inquiry.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: inquiries.length,
    data: inquiries,
  });
});

// DELETE /api/inquiry/:id
export const deleteInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id);

  if (!inquiry) {
    return res.status(404).json({
      success: false,
      message: "Inquiry not found.",
    });
  }

  await inquiry.deleteOne();

  res.status(200).json({
    success: true,
    message: "Inquiry deleted successfully.",
  });
});
