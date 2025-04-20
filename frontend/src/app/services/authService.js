import api from "../lib/axios";

export const login = async (username, password) => {
  const res = await api.post("/auth/login", { username, password });
  localStorage.setItem("token", res?.data?.token);
  return res.data;
};

export const register = async (username, email, password) => {
  const res = await api.post("/auth/register", { username, email, password });
  return res?.data;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
