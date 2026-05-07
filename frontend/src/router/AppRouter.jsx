import { createBrowserRouter } from "react-router-dom";
import { Login, AccessDenied } from "../auth";
import { PublicRoute } from "./PublicRoute";
import { PrivateRoute } from "./PrivateRoute";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { mainAppRouter } from "../SistemaGarita/router/mainAppRouter";

// Obtener el base path dinámicamente desde la variable de entorno
const basename = (import.meta.env.VITE_BASE_PATH || "/").replace(/['"]/g, "");

// Si estamos en el navegador y la URL actual NO empieza con el base declarado,
// redirigimos el navegador fuera del router para que el Router con basename pueda coincidir.
if (
  typeof window !== "undefined" &&
  basename !== "/" &&
  !window.location.pathname.startsWith(basename)
) {
  // redirección inmediata al subpath (evita que el Router muestre advertencias/errors)
  window.location.replace(basename);
}

export const appRouter = createBrowserRouter(
  [
    {
      path: "/login",
      element: (
        <PublicRoute>
          <Login />
        </PublicRoute>
      ),
    },
    {
      path: "/403",
      element: <AccessDenied />,
    },
    {
      path: "/",
      element: (
        <PrivateRoute>
          <DashboardLayout />
        </PrivateRoute>
      ),
      children: [{ path: "sistemaGarita/*", children: mainAppRouter }],
    },
  ],
  { basename }
);
