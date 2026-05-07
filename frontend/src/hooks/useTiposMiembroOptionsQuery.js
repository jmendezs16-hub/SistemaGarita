import { useQuery } from "@tanstack/react-query";
import { getTiposMiembro } from "../api/listasApi";

export const useTiposMiembroOptionsQuery = () => {
  return useQuery({
    queryKey: ["tiposMiembroOptions"],
    queryFn: getTiposMiembro,
  });
};
