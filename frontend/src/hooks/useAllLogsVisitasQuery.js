import { useQuery } from "@tanstack/react-query";
import { getAllVisitLogs } from "../api/logsApi";

/**
 * Hook para consultar el historial de visitas.
 *
 * Los parámetros quemados (forcedUsercode, forceIdVecino) se usan cuando el
 * usuario no tiene módulos que le permitan ver datos de otros usuarios/vecinos.
 * Cuando vienen informados, ignoran los valores del formulario.
 *
 * @param {object} params
 * @param {string|undefined} params.usercode      - Usercode del usuario logueado (solo si es vecino puro; omitido cuando se requiere ver todos los registros)
 * @param {string|null} params.fechaIngreso       - Filtro fecha ingreso (YYYY-MM-DD) o null
 * @param {string|null} params.fechaSalida        - Filtro fecha salida (YYYY-MM-DD) o null
 * @param {string|null} params.placa              - Filtro placa parcial o null (solo si canViewPlaca)
 * @param {string|null} params.estadoVisita       - Filtro estado visita o null (solo si canViewEstadoVisita)
 * @param {number|null} params.idVecino           - Filtro idVecino o null (solo si canViewCodigoVecino)
 * @param {boolean}     params.enabled            - Habilitar la query (se lanza cuando el usuario presiona Buscar)
 */
export const useAllLogsVisitasQuery = ({
  usercode = undefined,
  fechaIngreso = null,
  fechaSalida = null,
  placa = null,
  estadoVisita = null,
  idVecino = null,
  enabled = true,
}) => {
  const params = {};

  // Solo incluir usercode si está definido (vecinos puros)
  if (usercode) params.usercode = usercode;

  if (fechaIngreso) params.fechaIngreso = fechaIngreso;
  if (fechaSalida) params.fechaSalida = fechaSalida;
  if (placa) params.placa = placa;
  if (estadoVisita) params.estadoVisita = estadoVisita;
  if (idVecino != null) params.idVecino = idVecino;

  return useQuery({
    queryKey: ["logsVisitas", params],
    queryFn: () => getAllVisitLogs(params),
    enabled: enabled,
  });
};
