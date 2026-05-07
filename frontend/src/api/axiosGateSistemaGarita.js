import axios from "axios";

const axiosGateSistemaGarita = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL_SISTEMAGARITASERVICE,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Accept": "application/json; charset=utf-8",
  },
});

// Interceptor para agregar token y corporativo dinámicamente
axiosGateSistemaGarita.interceptors.request.use(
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

// Interceptor para manejar errores de respuesta
axiosGateSistemaGarita.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      console.error("Error de red o sin respuesta del servidor");
      return Promise.reject(error);
    }

    const { status, data } = error.response;
    const currentPath = globalThis.location.pathname;
    const message = data?.detail || data?.message || "Ocurrio un error inesperado";

    // Permite que una request puntual omita la gestion global.
    if (error.config?.skipGlobalErrorHandler) {
      return Promise.reject(error);
    }

    if (status === 401) {
      console.error("Error 401:", message);
      localStorage.removeItem("user");
      if (currentPath !== "/login") {
        globalThis.location.href = "/login";
      }
    }

    if (status === 403) {
      console.error("Error 403:", message);
      if (currentPath !== "/403") {
        globalThis.location.href = "/403";
      }
    }

    if (status >= 500) {
      console.error("Error servidor:", message);
    }

    return Promise.reject(error);
  }
);

export default axiosGateSistemaGarita;
