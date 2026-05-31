import axiosGateSistemaGarita from "./axiosGateSistemaGarita";

const getAllVisitLogs = async (params) => {
  const response = await axiosGateSistemaGarita.get("/logs/search-log-visits", { params });
  return response.data.incidencias || [];
};

export {
  getAllVisitLogs,
};
