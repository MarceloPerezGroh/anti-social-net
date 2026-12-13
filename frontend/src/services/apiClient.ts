import axios from "axios";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  // Render gratis duerme el servidor tras un rato sin uso: el primer pedido puede tardar casi un minuto
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor de Request: agrega el token (si hay sesión) a cada pedido
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de Response: si el token venció o es inválido, cierra la sesión
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  }
);
