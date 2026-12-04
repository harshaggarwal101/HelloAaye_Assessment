/**
 * Mitigates CSV/Spreadsheet formula injection (CWE-1236) and formats RFC 4180 CSV cells.
 */
export const escapeCsvCell = (value) => {
  if (value === null || value === undefined) return '""';
  let str = String(value);

  // Prefix formula triggers with a single quote so Excel/Sheets cannot evaluate them
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
};

export const buildInquiriesCsv = (inquiries = []) => {
  const headers = [
    "Reference ID",
    "Full Name",
    "Company Name",
    "Email",
    "Phone",
    "Country",
    "Industry",
    "Company Size",
    "Status",
    "Lead Score",
    "Priority",
    "Source",
    "Assigned To",
    "Tags",
    "Message",
    "Created At",
    "Updated At",
  ];

  const rows = inquiries.map((inq) => [
    inq.referenceId || "",
    inq.fullName || "",
    inq.companyName || "",
    inq.email || "",
    inq.phone || "",
    inq.country || "",
    inq.industry || "",
    inq.companySize || "",
    inq.status || "New",
    inq.leadScore ?? 50,
    inq.priority || "Medium",
    inq.source || "Direct",
    inq.assignedTo?.name || "Unassigned",
    Array.isArray(inq.tags) ? inq.tags.join("; ") : "",
    inq.message || "",
    inq.createdAt ? new Date(inq.createdAt).toISOString() : "",
    inq.updatedAt ? new Date(inq.updatedAt).toISOString() : "",
  ]);

  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];

  // Add UTF-8 BOM for Excel compatibility
  return `\uFEFF${lines.join("\r\n")}`;
};
