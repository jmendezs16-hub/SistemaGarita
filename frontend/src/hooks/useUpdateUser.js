import { useMutation, useQueryClient } from "@tanstack/react-query";
import { putUpdateUser } from "../api/userApi.js";

export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData) => putUpdateUser(userData),
    onSuccess: () => {
      queryClient.invalidateQueries(["usuarios"]);
    },
  });
};

export default useUpdateUser;
