export const DASHBOARD_MENU_OPTIONS = [
  {
    roles: [1],
    title: "Registro de visitas",
    path: "/sistemaGarita/registroVisita",
  },
  {
    roles: [2],
    title: "Pre-registro de visitas",
    path: "/sistemaGarita/preregistroVisita",
  },
  {
    roles: [4],
    title: "Historial de visitas",
    path: "/sistemaGarita/historialVisitas",
  },
  {
    roles: [8, 9],
    title: "Gestion de usuarios",
    path: "/sistemaGarita/gestionUsuarios",
  },
];

export const MODULE_ROUTE_ROLES = {
  "/sistemaGarita/registroVisita": [1],
  "/sistemaGarita/preregistroVisita": [2],
  "/sistemaGarita/historialVisitas": [4],
  "/sistemaGarita/gestionUsuarios": [8, 9],
};

const toRoleSet = (roles = []) => {
  const normalizedRoles = roles.map(Number);
  return new Set(normalizedRoles.filter((role) => !Number.isNaN(role)));
};

export const getAvailableDashboardOptions = (roles = []) => {
  const roleSet = toRoleSet(roles);

  return DASHBOARD_MENU_OPTIONS.filter((option) =>
    option.roles.some((role) => roleSet.has(role))
  );
};

export const getFirstDashboardPath = (roles = []) => {
  const [firstOption] = getAvailableDashboardOptions(roles);
  return firstOption?.path || "/sistemaGarita";
};

export const getAllowedRolesByPath = (path) => MODULE_ROUTE_ROLES[path] || [];
