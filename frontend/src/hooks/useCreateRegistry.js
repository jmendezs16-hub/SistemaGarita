import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postCreateRegistryVisit } from "../api/visitsApi.js";

export const useCreateRegistry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (visitData) => postCreateRegistryVisit(visitData),
    onSuccess: () => {
      queryClient.invalidateQueries(["visitas"]);
    },
  });
};

export default useCreateRegistry;
