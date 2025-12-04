import axios from "axios";

const API_BASE = "https://talkable-unthrifty-temple.ngrok-free.dev";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
    Accept: "application/json",
  },
});

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("access_token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (resp) => resp,
  async (error) => {
    if (error.response?.status === 401) {
      // тут можна викликати refresh token flow
      // наприклад: await auth.refresh();
      // або сповіщення користувача
      // поки просто відхиляємо
    }
    return Promise.reject(error);
  }
);

export default api;
