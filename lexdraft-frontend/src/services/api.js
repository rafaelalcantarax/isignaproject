// src/services/api.js
import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:3001",
  // ❌ NÃO fixe Content-Type aqui
  // Axios define automaticamente:
  // - application/json para objetos
  // - multipart/form-data (com boundary) para FormData
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  // garante headers
  config.headers = config.headers || {};

  // 🔐 JWT
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  // 🧠 Content-Type inteligente
  // - JSON → application/json
  // - FormData → deixa o browser/axios definir
  if (!(config.data instanceof FormData)) {
    config.headers["Content-Type"] = "application/json";
  } else {
    delete config.headers["Content-Type"];
  }

  return config;
});
