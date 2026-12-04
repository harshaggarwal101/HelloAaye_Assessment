import { apiClient } from "./client";

// Internal Notes
export const createNote = (inquiryId, content) =>
  apiClient.post(`/notes/inquiry/${inquiryId}`, { content });

export const updateNote = (noteId, content) =>
  apiClient.patch(`/notes/${noteId}`, { content });

export const deleteNote = (noteId) => apiClient.delete(`/notes/${noteId}`);

// Follow-ups
export const getFollowUps = (params = {}) =>
  apiClient.get("/follow-ups", { params });

export const createFollowUp = (data) => apiClient.post("/follow-ups", data);

export const completeFollowUp = (id, completionNotes = "") =>
  apiClient.patch(`/follow-ups/${id}/complete`, { completionNotes });

export const deleteFollowUp = (id) => apiClient.delete(`/follow-ups/${id}`);

// Analytics
export const getAnalyticsOverview = (params = {}) =>
  apiClient.get("/analytics/overview", { params });

// Notifications
export const getNotifications = () => apiClient.get("/notifications");

export const markNotificationRead = (id) =>
  apiClient.patch(`/notifications/${id}/read`);

export const markAllNotificationsRead = () =>
  apiClient.patch("/notifications/read-all");

// Activity Logs
export const getActivityLogs = (params = {}) =>
  apiClient.get("/activity-logs", { params });

// Saved Views
export const getSavedViews = () => apiClient.get("/saved-views");

export const createSavedView = (data) => apiClient.post("/saved-views", data);

export const deleteSavedView = (id) => apiClient.delete(`/saved-views/${id}`);

// System Health
export const getSystemStatus = () => apiClient.get("/system/status");
