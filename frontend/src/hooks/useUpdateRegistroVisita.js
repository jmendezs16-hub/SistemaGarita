import { useMutation, useQueryClient } from "@tanstack/react-query";
import { putUpdateRegistryVisit } from "../api/visitsApi.js";

const useUpdateRegistroVisita = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (visitData) => putUpdateRegistryVisit(visitData),
    onSuccess: () => {
      queryClient.invalidateQueries(["visitas"]);
    },
  });
};

export default useUpdateRegistroVisita;
