import { apiClient, buildApiUrl } from "./client";

// Public submission (backward compatible with /api/inquiry)
export const submitInquiry = (data) => apiClient.post("/inquiry", data);

// Protected CRM inquiry operations
export const getInquiries = (params = {}) =>
  apiClient.get("/inquiries", { params });

export const getInquiryById = (id) => apiClient.get(`/inquiries/${id}`);

export const updateInquiry = (id, data) =>
  apiClient.patch(`/inquiries/${id}`, data);

export const updateInquiryStatus = (id, status) =>
  apiClient.patch(`/inquiries/${id}/status`, { status });

export const assignInquiry = (id, assignedTo) =>
  apiClient.patch(`/inquiries/${id}/assign`, { assignedTo });

export const updateInquiryTags = (id, tags) =>
  apiClient.patch(`/inquiries/${id}/tags`, { tags });

export const archiveInquiry = (id) =>
  apiClient.patch(`/inquiries/${id}/archive`);

export const restoreInquiry = (id) =>
  apiClient.patch(`/inquiries/${id}/restore`);

export const deleteInquiry = (id) => apiClient.delete(`/inquiries/${id}`);

export const bulkActionInquiries = (ids, action, payload = {}) =>
  apiClient.post("/inquiries/bulk", { ids, action, payload });

export const importInquiriesCsv = (rows) =>
  apiClient.post("/inquiries/import", { rows });

export const exportInquiriesCsv = async (params = {}) => {
  const response = await apiClient.get("/inquiries/export", {
    params,
    responseType: "blob",
  });

  const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute("download", `flowcrm-inquiries-${stamp}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const getExportEndpointUrl = (params = {}) => {
  const search = new URLSearchParams(params).toString();
  return buildApiUrl(`/inquiries/export${search ? `?${search}` : ""}`);
};
