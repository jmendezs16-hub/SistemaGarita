import { useQuery } from "@tanstack/react-query";
import { getAllVisitsByNeighbor } from "../api/visitsApi";

export const useAllVisitasVecino = (data) => {
  const query = useQuery({
    queryKey: ["allVisitasVecino", data],
    queryFn: () => getAllVisitsByNeighbor(data),
  });
  return query;
};
