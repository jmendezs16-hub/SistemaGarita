import axiosSistemaGaritaService from "./axiosSistemaGaritaService";

/**
 * POST /auth/login
 * @param {string} usercode
 * @param {string} password
 */
export const loginRequest = (usercode, password) =>
  axiosSistemaGaritaService.post("/auth/login", { usercode, password });

/**
 * PUT /auth/logout
 * @param {string} usercode
 */
export const logoutRequest = (usercode) =>
  axiosSistemaGaritaService.put("/auth/logout", { usercode });

/**
 * POST /auth/create-user
 * @param {{ password: string, nombre: string, idRol: number, idTipoMiembro: number }} data
 */
export const createUserRequest = (data) =>
  axiosSistemaGaritaService.post("/auth/create-user", data);

/**
 * POST /auth/validate-token  (usado por Kong)
 * @param {string} token
 * @param {string} usercode
 */
export const validateTokenRequest = (token, usercode) =>
  axiosSistemaGaritaService.post("/auth/validate-token", { token, usercode });
