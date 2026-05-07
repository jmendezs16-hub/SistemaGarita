import { useContext, useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../auth/context/AuthContext";
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import { useInactivityTimer } from "../hooks/useInactivityTimer";

import { Box, IconButton } from "@mui/material";
import { TextLinkPrefab } from "../main/components/TextLinkPrefab";
import { getUserById } from "../api/userApi";

import { useNavigate, Outlet, useLocation } from "react-router-dom";
import {
  getAvailableDashboardOptions,
  getFirstDashboardPath,
} from "../helpers/dashboardNavigation";
import "./DashboardLayout.css";

export const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useContext(AuthContext);
  const [neighborUniqueCode, setNeighborUniqueCode] = useState(
    user?.codigoUnicoVecino || null
  );
  const isNeighbor = Boolean(neighborUniqueCode);
  const menuOptions = useMemo(
    () => getAvailableDashboardOptions(user?.roles || []),
    [user?.roles]
  );
  const firstPath = useMemo(
    () => getFirstDashboardPath(user?.roles || []),
    [user?.roles]
  );
  const communityName = import.meta.env.VITE_COMMUNITY_NAME;
  const communityTypeName = import.meta.env.VITE_COMMUNITY_TYPE_NAME;
  const inactivityMinutes = Math.max(
    1,
    Number(import.meta.env.VITE_INACTIVITY_MINUTES)
  );

  const handleInactivityTimeout = useCallback(async () => {
    await logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  useInactivityTimer(inactivityMinutes * 60 * 1000, handleInactivityTimeout);

  useEffect(() => {
    const isLandingPath =
      location.pathname === "/" || location.pathname === "/sistemaGarita";

    if (isLandingPath && firstPath) {
      navigate(firstPath, { replace: true });
    }
  }, [location.pathname, firstPath, navigate]);

  useEffect(() => {
    let isMounted = true;

    const hydrateNeighborUniqueCode = async () => {
      if (!user?.name) return;

      if (user?.codigoUnicoVecino) {
        setNeighborUniqueCode(user.codigoUnicoVecino);
        return;
      }

      try {
        const response = await getUserById(Number(user.name));
        const fetchedCode = response?.usuario?.codigoUnico || null;

        if (!isMounted || !fetchedCode) return;

        setNeighborUniqueCode(fetchedCode);

        // Persistir en localStorage para próximos renders/sesiones.
        const storageUser = JSON.parse(localStorage.getItem("user") || "null");
        if (storageUser) {
          storageUser.codigoUnicoVecino = fetchedCode;
          localStorage.setItem("user", JSON.stringify(storageUser));
        }
      } catch (error) {
        // Si falla, simplemente no mostramos el codigo unico.
      }
    };

    hydrateNeighborUniqueCode();

    return () => {
      isMounted = false;
    };
  }, [user?.name, user?.codigoUnicoVecino]);

  const navigateReport = (path) => {
    navigate(path);
  };

  const onLogout = () => {
    logout();
    navigate("/login", {
      replace: true,
    });
  };

  return (
    <>
      <Box className="smart-panel">
        <Box className="smart-panel-left">
          <Box className="smart-panel-left-logo">
            <Box component="img" src="/assets/logoComunidad.png"></Box>
          </Box>
          <Box sx={{ marginRight: "4%" }}>
            <label style={{ marginBottom: "-10%" }}>{communityTypeName}</label>
            <label>{communityName}</label>
          </Box>
          {menuOptions.map((option) => (
            <TextLinkPrefab
              key={`${option.title}-${option.path}`}
              titulo={option.title}
              onSubmit={() => navigateReport(option.path)}
            ></TextLinkPrefab>
          ))}
        </Box>
        <Box className="smart-panel-right">
          <Box className="smart-panel-user-card">
            <label className="smart-panel-right-name">
              {(user?.nombreUsuario || "").toUpperCase()}
            </label>
            <label className="smart-panel-user-row">
              <span className="smart-panel-user-key">Id. Usuario:</span>
              <span className="smart-panel-user-value">{user?.name || "-"}</span>
            </label>
            {isNeighbor && (
              <label className="smart-panel-user-row">
                <span className="smart-panel-user-key">Codigo unico:</span>
                <span className="smart-panel-user-value smart-panel-user-code">
                  {neighborUniqueCode}
                </span>
              </label>
            )}
          </Box>
          <Box className="smart-panel-right-exit">
            <IconButton onClick={onLogout}>
              <ExitToAppIcon className="smart-panel-right-exit-icon" />
            </IconButton>
          </Box>
        </Box>        
      </Box>

      {/* Área principal */}
        <div className="main-content">
          <Outlet />
        </div>
    </>
  );
};
