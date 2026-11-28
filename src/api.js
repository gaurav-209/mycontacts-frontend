import axios from "axios";

// Live API by default; set VITE_API_URL in .env.local to use a local backend.
const url = import.meta.env.VITE_API_URL || 'https://mycontacts-backend-lmk6.onrender.com/api'

export const API = axios.create({
  baseURL: url,
});

// Add JWT token automatically
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});
