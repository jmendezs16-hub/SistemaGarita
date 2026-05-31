import { postCreatePreRegistryVisit } from "../api/visitsApi";
import { useMutation } from "@tanstack/react-query";

export const useCreatePreregistry = () => {
  return useMutation({
    mutationFn: async (data) => {
      // postCreatePreRegistryVisit ya devuelve response.data (incluye dataQr/qrImageUrl).
      const response = await postCreatePreRegistryVisit(data);
      return response;
    },
  });
};
