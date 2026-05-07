import { useReducer, useMemo } from "react";
import { authReducer } from "./authReducer";
import { AuthContext } from "./AuthContext";
import { logoutRequest } from "../../api/authApi";

import { types } from "../types/types";

const init = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  return {
    logged: !!user,
    user: user,
  };
};

// Funcion para consultar API LOGOUT en SistemaGaritaService.
const logoutSession = async (usercode) => {
  if (!usercode) return;

  try {
    await logoutRequest(usercode);
  } catch (error) {
    console.log(error);
  }
};

export const AuthProvider = ({ children }) => {
  const [authState, dispatch] = useReducer(authReducer, {}, init);

  const onLogin = (
    name = "",
    nombreUsuario = "",
    token = "",
    roles = [],
    codigoUnicoVecino = null
  ) => {
    const user = {
      id: performance.now() * 1000,
      name,
      nombreUsuario,
      token,
      roles,
      codigoUnicoVecino,
    };
    const action = { type: types.login, payload: user };

    localStorage.setItem("user", JSON.stringify(user));

    dispatch(action);
  };

  const logout = async () => {
    const currentUser = authState.user || JSON.parse(localStorage.getItem("user") || "null");
    await logoutSession(currentUser?.name);
    localStorage.removeItem("user");

    const action = { type: types.logout };
    dispatch(action);
  };

  const contextValue = useMemo(
    () => ({
      ...authState,
      login: onLogin,
      logout: logout,
    }),
    [authState, onLogin, logout]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};
