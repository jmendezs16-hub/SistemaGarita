import axiosGateSistemaGarita from "./axiosGateSistemaGarita";

const getTiposVehiculo = async () => {
  const response = await axiosGateSistemaGarita.get("/lists/tipos-vehiculo");
  return response.data.vehiculos || [];
};

const getEstadosVisita = async () => {
  const response = await axiosGateSistemaGarita.get("/lists/estados-visita");
  return response.data.estados || [];
};

const getRoles = async () => {
  const response = await axiosGateSistemaGarita.get("/lists/roles");
  return response.data.roles || [];
};

const getTiposMiembro = async () => {
  const response = await axiosGateSistemaGarita.get("/lists/tipos-miembro");
  return response.data.tiposMiembro || [];
};

const getEstadosUsuario = async () => {
  const response = await axiosGateSistemaGarita.get("/lists/estados-usuario");
  return response.data.estados || [];
};

export {
  getTiposVehiculo,
  getEstadosVisita,
  getRoles,
  getTiposMiembro,
  getEstadosUsuario,
};
