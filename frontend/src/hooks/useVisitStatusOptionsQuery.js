import { useQuery } from "@tanstack/react-query";
import { getEstadosVisita } from "../api/listasApi";

export const useVisitStatusOptionsQuery = () => {
  return useQuery({
    queryKey: ["visitStatusOptions"],
    queryFn: getEstadosVisita,
  });
};
