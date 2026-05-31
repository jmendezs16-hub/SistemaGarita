import axiosGateSistemaGarita from "./axiosGateSistemaGarita";

const getUserById = async (idUsuario) => {
  const response = await axiosGateSistemaGarita.get(`/users/search-user-by-id`, {
    params: { idUsuario },
  });
  return response.data;
};

const postCreateUser = async (userData) => {
  const response = await axiosGateSistemaGarita.post(
    `/users/create-user/`,
    userData
  );
  return response.data;
};

const putUpdateUser = async (userData) => {
  const response = await axiosGateSistemaGarita.put(
    `/users/update-user/`,
    userData
  );
  return response.data;
};

export {
  getUserById,
  postCreateUser,
  putUpdateUser,
};
