import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000/api",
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
