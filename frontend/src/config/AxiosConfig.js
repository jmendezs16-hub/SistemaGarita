import axios from "axios";

// Crear una función para mostrar notificaciones (reemplaza alert)
const showNotification = (message, type = "error") => {
  // Aquí puedes usar tu librería de notificaciones preferida
  // Por ahora uso alert, pero recomiendo react-hot-toast, sonner, etc.
  if (type === "error") {
    console.error(message);
  }
  // Reemplaza con tu sistema de notificaciones
  alert(message);
};

const goBack = () => {
  // Si hay historial, regresa
  if (window.history.length > 1) {
    window.history.back();
  } else {
    // Si no hay historial, va a una página por defecto (dashboard, home, etc.)
    window.location.href = "/dashboard";
  }
};

const logout = () => {
  localStorage.removeItem("user");
  window.location.href = "/login";
};

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    // Error de red/conexión
    if (error.code === "ERR_NETWORK") {
      showNotification(
        "No se pudo conectar con el servidor. Verifica tu conexión o intenta más tarde.",
        "error"
      );
      logout();
      return Promise.reject(error);
    }

    // Si no hay respuesta del servidor
    if (!error.response) {
      showNotification("Error de conexión. Intenta nuevamente.", "error");
      setTimeout(() => goBack(), 2000);
      return Promise.reject(error);
    }

    // Codigo para manejar codigos de error especificos
    // const { status, data } = error.response;
    // const currentPath = window.location.pathname;
    // switch (true) {
    //   // Errores de autenticación - redirigir al login
    //   case status === 401:
    //     if (currentPath !== "/login") {
    //       showNotification(
    //         "Tu sesión ha expirado. Redirigiendo al login...",
    //         "warning"
    //       );
    //       setTimeout(() => logout(), 2000);
    //     }
    //     break;

    //   // Sin permisos - regresar a página anterior
    //   case status === 403:
    //     showNotification(
    //       data?.msg || "No tienes permisos para esta acción. Regresando...",
    //       "error"
    //     );
    //     setTimeout(() => goBack(), 2000);
    //     break;

    //   // Errores del servidor - regresar a página anterior
    //   case status >= 500 && status < 600:
    //     console.log(data);
    //     showNotification(data.detail, "error");
    //     //setTimeout(() => goBack(), 2000);
    //     break;
    // }

    return Promise.reject(error);
  }
);

export default axios;
