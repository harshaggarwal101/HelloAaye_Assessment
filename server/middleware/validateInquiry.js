import {
  EMAIL_REGEX,
  PHONE_REGEX,
  INQUIRY_SOURCES,
  cleanString,
  cleanMultilineString,
  normalizeEmail,
  normalizePhoneDigits,
} from "../utils/validators.js";

const validateInquiry = (req, res, next) => {
  const body = req.body || {};

  // Honeypot spam trap: automated bots often fill hidden fields like website or companyWebsite
  if (
    (typeof body.website === "string" && body.website.trim().length > 0) ||
    (typeof body._honeypot === "string" && body._honeypot.trim().length > 0)
  ) {
    return res.status(400).json({
      success: false,
      message: "Submission rejected by spam protection.",
    });
  }

  const fullName = cleanString(body.fullName || "", 120);
  const companyName = cleanString(body.companyName || "", 160);
  const email = normalizeEmail(cleanString(body.email || "", 160));
  const phone = cleanString(body.phone || "", 30);
  const country = cleanString(body.country || "", 100);
  const industry = cleanString(body.industry || "", 100);
  const companySize = cleanString(body.companySize || "", 60);
  const message = cleanMultilineString(body.message || "", 3000);

  const errors = {};

  if (!fullName || fullName.length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }

  if (!companyName || companyName.length < 2) {
    errors.companyName = "Company name must be at least 2 characters.";
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = "Please provide a valid email address.";
  }

  const phoneDigits = normalizePhoneDigits(phone).replace(/\D/g, "");
  if (!phone || !PHONE_REGEX.test(phone) || phoneDigits.length < 7) {
    errors.phone = "Please provide a valid phone number (at least 7 digits).";
  }

  if (!country || country === "Select Country") {
    errors.country = "Please select a valid country.";
  }

  if (!industry || industry === "Select Industry") {
    errors.industry = "Please select a valid industry.";
  }

  if (!companySize || companySize === "Select Company Size") {
    errors.companySize = "Please select a valid company size.";
  }

  if (!message || message.length < 15) {
    errors.message = "Message must be at least 15 characters.";
  }

  if (body.consentAccepted === false) {
    errors.consentAccepted =
      "Please accept the privacy policy to submit your inquiry.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: Object.values(errors)[0],
      details: errors,
    });
  }

  const source = INQUIRY_SOURCES.includes(body.source) ? body.source : "Direct";

  const utmParams = {
    source: cleanString(body.utmParams?.source || "", 80),
    medium: cleanString(body.utmParams?.medium || "", 80),
    campaign: cleanString(body.utmParams?.campaign || "", 120),
  };

  req.validatedInquiry = {
    fullName,
    companyName,
    email,
    phone,
    normalizedPhone: normalizePhoneDigits(phone),
    country,
    industry,
    companySize,
    message,
    source,
    utmParams,
    consentAccepted: body.consentAccepted !== false,
  };

  return next();
};

export default validateInquiry;
