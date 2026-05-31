import { PreregistroVisita } from "../pages/PreregistroVisita";
import { RegistroVisita } from "../pages/RegistroVisita";
import { HistorialVisitas } from "../pages/HistorialVisitas";
import { CrearUsuario } from "../pages/CrearUsuario";
import { Dashboard } from "../pages/Dashboard";
import { RoleRoute } from "../../router/RoleRoute";
import { getAllowedRolesByPath } from "../../helpers/dashboardNavigation";

export const mainAppRouter = [
  {
    children: [
      { index: true, element: <h3>Selecciona un módulo</h3> },
      {
        path: "dashboard",
        element: (
          <RoleRoute
            allowedRoles={getAllowedRolesByPath("/sistemaGarita/dashboard")}
          >
            <Dashboard />
          </RoleRoute>
        ),
      },
      {
        path: "preregistroVisita",
        element: (
          <RoleRoute
            allowedRoles={getAllowedRolesByPath(
              "/sistemaGarita/preregistroVisita"
            )}
          >
            <PreregistroVisita />
          </RoleRoute>
        ),
      },
      {
        path: "registroVisita",
        element: (
          <RoleRoute
            allowedRoles={getAllowedRolesByPath("/sistemaGarita/registroVisita")}
          >
            <RegistroVisita />
          </RoleRoute>
        ),
      },
      {
        path: "historialVisitas",
        element: (
          <RoleRoute
            allowedRoles={getAllowedRolesByPath("/sistemaGarita/historialVisitas")}
          >
            <HistorialVisitas />
          </RoleRoute>
        ),
      },
      {
        path: "gestionUsuarios",
        element: (
          <RoleRoute
            allowedRoles={getAllowedRolesByPath("/sistemaGarita/gestionUsuarios")}
          >
            <CrearUsuario />
          </RoleRoute>
        ),
      },
    ],
  },
];
