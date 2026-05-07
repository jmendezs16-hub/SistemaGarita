import axiosGateSistemaGarita from "./axiosGateSistemaGarita";

const getAllVisitLogs = async (params) => {
  console.log("Fetching visit logs with params:", params);
  const response = await axiosGateSistemaGarita.get("/logs/search-log-visits", { params });
  return response.data.incidencias || [];
};

export {
  getAllVisitLogs,
};
