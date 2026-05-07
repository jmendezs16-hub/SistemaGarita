import { useQuery } from "@tanstack/react-query";
import { getTiposVehiculo } from "../api/listasApi";

export const useVehicleOptionsQuery = () => {
  return useQuery({
    queryKey: ["vehicleOptions"],
    queryFn: getTiposVehiculo,
  });
};
