import api from "../lib/axios";

export const login = async (email, password) => {
  const res = await api.post("/auth/login", { email, password });
  localStorage.setItem("token", res.data.token); // Save token to localStorage
  return res.data;
};

export const register = async (email, password) => {
  const res = await api.post("/auth/register", { email, password });
  return res.data;
};
