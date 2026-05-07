import axios from "axios";

const axiosSistemaGaritaService = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL_SISTEMAGARITASERVICE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para agregar token y corporativo dinámicamente
axiosSistemaGaritaService.interceptors.request.use(
  (config) => {
    try {
      const userStorage = localStorage.getItem("user");
      if (userStorage) {
        const user = JSON.parse(userStorage);

        // Agregar token
        if (user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }

        // Agregar corporativo
        if (user.name) {
          config.headers.Corporativo = user.name;
        }
      }
    } catch (error) {
      console.error("Error al obtener datos del usuario:", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosSistemaGaritaService;
