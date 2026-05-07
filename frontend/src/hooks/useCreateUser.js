import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postCreateUser } from "../api/userApi.js";

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData) => postCreateUser(userData),
    onSuccess: () => {
      queryClient.invalidateQueries(["usuarios"]);
    },
  });
};

export default useCreateUser;
