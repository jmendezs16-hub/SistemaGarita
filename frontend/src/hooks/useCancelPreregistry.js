import { putCancelPreRegistryVisit } from "../api/visitsApi";
import { useMutation } from "@tanstack/react-query";

export const useCancelPreregistry = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await putCancelPreRegistryVisit(data);
      return response;
    },
  });
};
