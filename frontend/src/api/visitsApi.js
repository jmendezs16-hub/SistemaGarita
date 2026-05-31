import axiosGateSistemaGarita from "./axiosGateSistemaGarita";

const getActiveVisitByNeighbor = async (neighborCode) => {
  const response = await axiosGateSistemaGarita.get(
    `/visits/search-active-visit-by-neighbor/?id_vecino=${neighborCode}`
  );
  return response.data;
};

const getAllVisitsByNeighbor = async (neighborCode) => {
  const response = await axiosGateSistemaGarita.get(
    `/visits/search-all-visits-by-neighbor/?id_vecino=${neighborCode}`
  );
  return response.data;
}

const getPreRegistryVisitByQR = async (codigoQR) => {
  const response = await axiosGateSistemaGarita.get(
    `/visits/search-pre-registry-visit-by-qr/?codigo_qr=${encodeURIComponent(codigoQR)}`
  );
  return response.data;
}

const postCreatePreRegistryVisit = async (visitData) => {
  const response = await axiosGateSistemaGarita.post(
    `/visits/create-pre-registry-visit/`,
    visitData
  );
  return response.data;
};

const putCancelPreRegistryVisit = async (visitData) => {
  const response = await axiosGateSistemaGarita.put(
    `/visits/cancel-pre-registry-visit/`,
    visitData
  );
  return response.data;
};

const postCreateRegistryVisit = async (visitData) => {
  const response = await axiosGateSistemaGarita.post(
    `/visits/create-registry-visit/`,
    visitData
  );
  return response.data;
}

const putUpdateRegistryVisit = async (visitData) => {
  const response = await axiosGateSistemaGarita.put(
    `/visits/update-registry-visit/`,
    visitData
  );
  return response.data;
};

export {
  getActiveVisitByNeighbor,
  getAllVisitsByNeighbor,
  getPreRegistryVisitByQR,
  postCreatePreRegistryVisit,
  putCancelPreRegistryVisit,
  postCreateRegistryVisit,
  putUpdateRegistryVisit,
};
