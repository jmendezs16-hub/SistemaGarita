import { useQuery } from "@tanstack/react-query";
import { getEstadosUsuario } from "../api/listasApi";

export const useEstadosUsuarioOptionsQuery = () => {
  return useQuery({
    queryKey: ["estadosUsuarioOptions"],
    queryFn: getEstadosUsuario,
  });
};
