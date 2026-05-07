import { postCreatePreRegistryVisit } from "../api/visitsApi";
import { useMutation } from "@tanstack/react-query";

export const useCreatePreregistry = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await postCreatePreRegistryVisit(data);
      return response.data;
    },
  });
};
