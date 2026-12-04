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

export const PIPELINE_STAGES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Negotiation",
  "Converted",
  "Lost",
];

export const STATUS_STYLES = {
  New: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/20",
  Contacted:
    "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/20",
  Qualified:
    "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20",
  "Proposal Sent":
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
  Negotiation:
    "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/20",
  Converted:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
  Lost: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20",
  Archived:
    "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700",
};

export const PRIORITY_STYLES = {
  High: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
  Medium:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
  Low: "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700",
};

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

export const COMPANY_SIZES = [
  "1–10 Employees",
  "11–50 Employees",
  "51–200 Employees",
  "201–1000 Employees",
  "1000+ Employees",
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

export const SUGGESTED_TAGS = [
  "Enterprise",
  "High Priority",
  "Interested in Demo",
  "Follow-up Required",
  "Existing Customer",
  "Partnership",
];

export const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  sales_rep: "Sales Rep",
};

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "score_desc", label: "Highest Lead Score" },
  { value: "score_asc", label: "Lowest Lead Score" },
  { value: "name_asc", label: "Name A–Z" },
  { value: "name_desc", label: "Name Z–A" },
  { value: "company_asc", label: "Company A–Z" },
  { value: "company_desc", label: "Company Z–A" },
];

export const DATE_RANGE_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "year", label: "This year" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Custom range" },
];
