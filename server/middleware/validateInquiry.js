const validateInquiry = (req, res, next) => {
  const {
    fullName,
    companyName,
    email,
    phone,
    country,
    industry,
    companySize,
    message,
  } = req.body;

  if (
    !fullName ||
    !companyName ||
    !email ||
    !phone ||
    !country ||
    !industry ||
    !companySize ||
    !message
  ) {
    return res.status(400).json({
      success: false,
      message: "Please fill all required fields.",
    });
  }

  next();
};

export default validateInquiry;
