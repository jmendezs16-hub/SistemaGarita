import { useQuery } from "@tanstack/react-query";
import { getRoles } from "../api/listasApi";

export const useRolesOptionsQuery = () => {
  return useQuery({
    queryKey: ["rolesOptions"],
    queryFn: getRoles,
  });
};
