import { useContext, useState } from "react";
import { Box } from "@mui/material";
import "../../Public/styles/normalize.css";
import "./styles/login.css";
import { useStylesSXLogin } from "../../main/stylesSX";
import { AuthContext } from "../context/AuthContext";
import { loginRequest } from "../../api/authApi";
import { useNavigate } from "react-router-dom";
import { useForm } from "../../hooks/useForm";

import { InputTextPrefab } from "../../main/components/InputTextPrefab";
import { InputPasswordPrefab } from "../../main/components/InputPasswordPrefab";
import { ButtonSubmitPrefab } from "../../main/components/ButtonSubmitPrefab";
import {
  formCheckPassword,
  formCheckAlfaNum,
  formCheckNumbers,
} from "../../helpers/validacionesCampos";
import { getFirstDashboardPath } from "../../helpers/dashboardNavigation";

export const Login = () => {
  const { login } = useContext(AuthContext);
  const { usuario, password, onInputChange } = useForm({
    usuario: "",
    password: "",
  });
  const stylesLogin = useStylesSXLogin();
  const communityName = import.meta.env.VITE_COMMUNITY_NAME;

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const [moduleErrors, setModuleErrors] = useState({});
  const [submitResponse, setSubmitResponse] = useState("");
  const addModuleError = (keyName) => {
    setModuleErrors((prev) => ({
      ...prev,
      [keyName]: "",
    }));
  };

  const deleteModuleError = (keyName) => {
    setModuleErrors((prev) => {
      const copy = { ...prev };
      delete copy[keyName];
      return copy;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitResponse("");
    if (usuario == "" || password == "") {
      setSubmitResponse("Campos Vacios");
      return;
    }

    if (Object.keys(moduleErrors).length != 0) {
      setSubmitResponse("Campos con errores");
      return;
    }

    setIsLoading(true);

    try {
      const response = await loginRequest(usuario, password);
      const userRoles = response.data.roles || [];
      const firstPath = getFirstDashboardPath(userRoles);
      const neighborCode =
        response.data.codigoUnicoVecino ??
        response.data.codigoUnico ??
        response.data?.usuario?.codigoUnico ??
        null;

      login(
        usuario,
        response.data.nombre,
        response.data.token,
        userRoles,
        neighborCode
      );
      navigate(firstPath, {
        replace: true,
      });
    } catch (error) {
      if (error.response) {
        const detail = error.response.data?.detail;
        setSubmitResponse(
          typeof detail === "string" ? detail : "Credenciales o datos inválidos"
        );
      } else {
        setSubmitResponse("No se pudo conectar con el servidor");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box className="main--module">
      <Box className="login-sideLeft">
        <Box
          component="img"
          src="/assets/bannerLogin.png"
          alt={`Bienvenido a ${communityName}`}
          sx={stylesLogin.bannerLogin}
        ></Box>
      </Box>
      <Box className="login-sideRight">
        <Box className="login-sideRight-container">
          <Box
            className="login-sideRight-logo"
            component="img"
            src="/assets/webLogoMain.png"
            alt="Logo"
          ></Box>

          <Box
            component="form"
            className="login-sideRight-form"
            onSubmit={handleSubmit}
            onKeyDown={function (e) {
              if (e.key == "Enter") {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          >
            <h1 className="login-title">Bienvenido a {communityName}</h1>
            <InputTextPrefab
              defaultValue={usuario}
              expresion={formCheckNumbers}
              maxLength={10}
              onInputChange={(e) => onInputChange(e)}
              onAddErrors={addModuleError}
              onDelErrors={deleteModuleError}
              placeholder={"Usuario"}
              id="usuario"
              titulo=""
              full
              requerido
            ></InputTextPrefab>
            <InputPasswordPrefab
              defaultValue={password}
              expresion={formCheckPassword}
              maxLength={100}
              onInputChange={(e) => onInputChange(e)}
              onAddErrors={addModuleError}
              onDelErrors={deleteModuleError}
              placeholder={"Contraseña"}
              id="password"
              titulo=""
              full
              requerido
            ></InputPasswordPrefab>
            <ButtonSubmitPrefab
              full
              titulo={"Ingresar"}
              onSubmit={handleSubmit}
              submitResponse={submitResponse}
              isLoading={isLoading}
            ></ButtonSubmitPrefab>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
