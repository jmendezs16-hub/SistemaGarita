import { useQuery } from "@tanstack/react-query";
import { getActiveVisitByNeighbor } from "../api/visitsApi";

export const useRegistroVisitaActivo = (data) => {
  const query = useQuery({
    queryKey: ["registroVisitaActivo", data],
    queryFn: () => getActiveVisitByNeighbor(data),
  });
  return query;
};
