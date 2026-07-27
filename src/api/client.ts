import axios from "axios";

// En développement, l'API tourne sur http://localhost:3000 (voir bebe-moda-style-api).
// Modifie cette valeur (ou utilise un fichier .env avec VITE_API_URL) une fois en production.
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("utilisateur");
      window.location.href = "/connexion";
    }
    return Promise.reject(error);
  }
);
