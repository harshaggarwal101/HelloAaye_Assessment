const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "zoho.com",
  "mail.com",
  "gmx.com",
  "yandex.com",
]);

const HIGH_FIT_INDUSTRIES = new Set([
  "Technology",
  "SaaS & Software",
  "Finance & FinTech",
  "Healthcare",
  "E-commerce & Retail",
  "Consulting & Agency",
]);

const INTENT_KEYWORDS = [
  "demo",
  "pricing",
  "enterprise",
  "team",
  "users",
  "seats",
  "crm",
  "pipeline",
  "migration",
  "contract",
  "annual",
  "onboarding",
  "integration",
  "api",
];

/**
 * Deterministic rule-based lead scoring (0-100) with transparent breakdown.
 */
export const calculateLeadScore = (inquiry) => {
  const breakdown = [];
  let score = 0;

  // 1. Business email vs generic webmail (max 25)
  const email = String(inquiry.email || "").trim().toLowerCase();
  const domain = email.split("@")[1] || "";
  if (domain && !FREE_EMAIL_DOMAINS.has(domain)) {
    score += 25;
    breakdown.push({
      factor: "Business Email Domain",
      points: 25,
      reason: `Corporate domain (${domain}) verified`,
    });
  } else {
    score += 5;
    breakdown.push({
      factor: "Email Domain",
      points: 5,
      reason: "Generic webmail domain",
    });
  }

  // 2. Company size (max 25)
  const size = String(inquiry.companySize || "");
  let sizePoints = 5;
  if (size.includes("1000+")) sizePoints = 25;
  else if (size.includes("201–1000") || size.includes("201-1000")) sizePoints = 20;
  else if (size.includes("51–200") || size.includes("51-200")) sizePoints = 15;
  else if (size.includes("11–50") || size.includes("11-50")) sizePoints = 10;

  score += sizePoints;
  breakdown.push({
    factor: "Company Size",
    points: sizePoints,
    reason: size || "Not specified",
  });

  // 3. Industry alignment (max 15)
  const industry = String(inquiry.industry || "");
  const industryPoints = HIGH_FIT_INDUSTRIES.has(industry) ? 15 : 8;
  score += industryPoints;
  breakdown.push({
    factor: "Industry Fit",
    points: industryPoints,
    reason: industry || "General industry",
  });

  // 4. Message detail & buying intent (max 20)
  const msg = String(inquiry.message || "").trim();
  let msgPoints = 5;
  if (msg.length >= 120) msgPoints = 12;
  else if (msg.length >= 50) msgPoints = 9;

  const lowerMsg = msg.toLowerCase();
  const matchedIntent = INTENT_KEYWORDS.some((kw) => lowerMsg.includes(kw));
  if (matchedIntent) {
    msgPoints += 8;
  }

  score += msgPoints;
  breakdown.push({
    factor: "Inquiry Detail & Intent",
    points: msgPoints,
    reason: matchedIntent
      ? `Detailed message (${msg.length} chars) with high-intent keywords`
      : `Message length (${msg.length} chars)`,
  });

  // 5. Profile completeness (max 5)
  const hasCompanyAndPhone =
    Boolean(String(inquiry.companyName || "").trim()) &&
    Boolean(String(inquiry.phone || "").trim());
  const completenessPoints = hasCompanyAndPhone ? 5 : 0;
  score += completenessPoints;
  breakdown.push({
    factor: "Contact Completeness",
    points: completenessPoints,
    reason: hasCompanyAndPhone
      ? "Company name and phone provided"
      : "Incomplete company/phone details",
  });

  // 6. Acquisition source (max 10)
  const source = String(inquiry.source || "Direct");
  let sourcePoints = 4;
  if (source === "Referral") sourcePoints = 10;
  else if (source === "Organic Search" || source === "Campaign") sourcePoints = 7;
  else if (source === "Direct") sourcePoints = 5;

  score += sourcePoints;
  breakdown.push({
    factor: "Inquiry Source",
    points: sourcePoints,
    reason: `Originated from ${source}`,
  });

  const finalScore = Math.max(0, Math.min(100, score));
  let priority = "Low";
  if (finalScore >= 70) priority = "High";
  else if (finalScore >= 45) priority = "Medium";

  return {
    leadScore: finalScore,
    priority,
    scoreBreakdown: breakdown,
  };
};
