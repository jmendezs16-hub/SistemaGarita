// Todos los módulos pueden ver el dashboard (cada gráfica se filtra internamente por módulo).
const ALL_MODULES = [1, 2, 3, 4, 5, 6, 7, 8, 9];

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
  {
    roles: ALL_MODULES,
    title: "Dashboard",
    path: "/sistemaGarita/dashboard",
  },
];

export const MODULE_ROUTE_ROLES = {
  "/sistemaGarita/registroVisita": [1],
  "/sistemaGarita/preregistroVisita": [2],
  "/sistemaGarita/historialVisitas": [4],
  "/sistemaGarita/gestionUsuarios": [8, 9],
  "/sistemaGarita/dashboard": ALL_MODULES,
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

// Perfil administrador = tiene módulos de gestión (8 Gestión vecinos / 9 Gestión seguridad).
const ADMIN_MODULES = [8, 9];
export const isAdministrator = (roles = []) => {
  const roleSet = toRoleSet(roles);
  return ADMIN_MODULES.some((m) => roleSet.has(m));
};

export const getFirstDashboardPath = (roles = []) => {
  // Un administrador aterriza directo en el Dashboard.
  if (isAdministrator(roles)) {
    return "/sistemaGarita/dashboard";
  }
  const [firstOption] = getAvailableDashboardOptions(roles);
  return firstOption?.path || "/sistemaGarita";
};

export const getAllowedRolesByPath = (path) => MODULE_ROUTE_ROLES[path] || [];
