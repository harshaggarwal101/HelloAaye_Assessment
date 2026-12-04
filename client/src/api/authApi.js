import { apiClient } from "./client";

export const loginUser = (credentials) =>
  apiClient.post("/auth/login", credentials);

export const logoutUser = () => apiClient.post("/auth/logout");

export const fetchCurrentUser = () => apiClient.get("/auth/me");

export const updateProfile = (data) => apiClient.patch("/auth/profile", data);

export const changePassword = (data) =>
  apiClient.patch("/auth/password", data);

export const getTeamMembers = () => apiClient.get("/users/team");

export const getAllUsers = () => apiClient.get("/users");

export const createTeamUser = (data) => apiClient.post("/users", data);

export const updateTeamUser = (id, data) => apiClient.patch(`/users/${id}`, data);
