import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_BASE_URL;

export const apiClient = axios.create({ baseURL: API_BASE_URL });

export const getUserPublicKey = async (username) => {
  const res = await apiClient.get(`/user/${username}/key`);
  return res.data.publicKey;
};

export const registerUser = async (username, password, publicKey) => {
  return apiClient.post("/api/auth/register", {
    username,
    password,
    publicKey,
  });
};

export const loginUser = async (username, password) => {
  return apiClient.post("/api/auth/login", { username, password });
};
