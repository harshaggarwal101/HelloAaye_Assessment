import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export const submitInquiry = (data) => {
  return API.post("/inquiry", data);
};

export const getAllInquiries = () => {
  return API.get("/inquiry");
};

export const deleteInquiry = (id) => {
  return API.delete(`/inquiry/${id}`);
};
