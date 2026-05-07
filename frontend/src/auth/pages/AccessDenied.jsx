import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import BlockIcon from "@mui/icons-material/Block";
import "../../Public/styles/normalize.css";
import "./styles/accessDenied.css";

export const AccessDenied = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate("/SistemaGarita");
    }
  };

  const handleGoHome = () => {
    navigate("/SistemaGarita");
  };

  return (
    <Box className="access-denied-container">
      <Box className="access-denied-content">
        <BlockIcon className="access-denied-icon" />

        <Typography variant="h3" className="access-denied-title">
          Acceso Denegado
        </Typography>

        <Typography variant="h6" className="access-denied-subtitle">
          Error 403
        </Typography>

        <Typography variant="body1" className="access-denied-message">
          No tienes los permisos necesarios para acceder a esta página o
          realizar esta acción.
        </Typography>

        <Typography variant="body2" className="access-denied-help">
          Si crees que esto es un error, por favor contacta al administrador del
          sistema.
        </Typography>

        <Box className="access-denied-buttons">
          <Button
            variant="contained"
            onClick={handleGoBack}
            className="btn-primary"
          >
            Volver Atrás
          </Button>

          <Button
            variant="outlined"
            onClick={handleGoHome}
            className="btn-secondary"
          >
            Ir al Inicio
          </Button>
        </Box>
      </Box>
    </Box>
  );
};
