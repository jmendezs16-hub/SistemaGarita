import {
  Box,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import { useContext, useEffect, useMemo, useState } from "react";
import { useStylesTableSX } from "../../main/stylesTableSX";
import { AuthContext } from "../../auth/context/AuthContext";
import { useAllLogsVisitasQuery } from "../../hooks/useAllLogsVisitasQuery";
import { useVehicleOptionsQuery } from "../../hooks/useVehicleOptionsQuery";
import { useVisitStatusOptionsQuery } from "../../hooks/useVisitStatusOptionsQuery";
import useUpdateRegistroVisita from "../../hooks/useUpdateRegistroVisita";
import { ActionButton } from "../../main/components/ActionButton";
import { InputTextPrefab } from "../../main/components/InputTextPrefab";
import { SelectPrefab } from "../../main/components/SelectPrefab";
import { DatePrefab } from "../../main/components/DatePrefab";
import { fixUTF8 } from "../../helpers/funciones";
import { getTipoVisitaLabel } from "../constants/tiposVisitaMap";
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';


const INITIAL_SPECIFIC_FILTERS = {
  fechaIngreso: "",
  fechaSalida: "",
  placa: "",
  estadoVisita: "",
  codigoVecino: "",
};

const INITIAL_ALL_FILTERS = {
  fechaHoraIngreso: "",
  fechaHoraSalida: "",
  codigoVecino: "",
  nombreVecino: "",
  nombreVisitante: "",  
  tipoVehiculo: "",
  placa: "",
  tipoDeVisita: "",
  direccionVisita: "",
  nombreUsuarioSeguridad: "",
  descripcionEstadoVisita: "",
};

export const HistorialVisitas = () => {
  const styles = useStylesTableSX();
  const { user } = useContext(AuthContext);
  const updateRegistroVisitaMutation = useUpdateRegistroVisita();
  const canViewPlaca = useMemo(
    () => (user?.roles || []).map(Number).includes(3),
    [user?.roles]
  );
  const canViewEstadoVisita = useMemo(
    () => (user?.roles || []).map(Number).includes(5),
    [user?.roles]
  );
  const canViewCodigoVecino = useMemo(
    () => (user?.roles || []).map(Number).includes(6),
    [user?.roles]
  );
  const canUseDarSalida = useMemo(
    () => (user?.roles || []).map(Number).includes(7),
    [user?.roles]
  );

  // Determinar si el usuario es un vecino puro (sin roles administrativos)
  // Los roles 3, 5, 6, 7 son administrativos/de seguridad.
  // Solo los vecinos puros (que no tengan estos roles) deben enviar su usercode para filtrase por rol.
  const isVecinoPuro = useMemo(
    () => ![3, 5, 6, 7].some(role => (user?.roles || []).map(Number).includes(role)),
    [user?.roles]
  );

  // Construir parametros para el endpoint segun modulos activos.
  // Si no tiene modulo 3 (placas): no se envia placa.
  // Si no tiene modulo 5 (estadoVisita): no se envia estadoVisita.
  // Si no tiene modulo 6 (codigoVecino): no se envia codigoVecino y el backend restringe por rol.
  const [appliedSpecificFilters, setAppliedSpecificFilters] = useState(INITIAL_SPECIFIC_FILTERS);

  // Inicializar consulta con filtros por defecto al cargar - SOLO UNA VEZ
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0]; // Formato YYYY-MM-DD
    const initialFilters = {
      fechaIngreso: today,
      fechaSalida: "",
      placa: "",
      estadoVisita: "2",
      codigoVecino: canViewCodigoVecino ? "" : (user?.name || ""),
    };
    setSpecificFilters(initialFilters);
    setAppliedSpecificFilters(initialFilters);
  }, []); // SOLO al montar el componente

  const queryFilters = useMemo(() => {
    const filters = {};
    
    // Solo enviar usercode si eres un vecino puro (sin módulos administrativos).
    // Los usuarios administrativos o con historialCompleto no envían usercode para ver todos los registros.
    if (isVecinoPuro) {
      filters.usercode = String(user?.name || "");
    }
    
    if (appliedSpecificFilters.fechaIngreso) filters.fechaIngreso = appliedSpecificFilters.fechaIngreso;
    if (appliedSpecificFilters.fechaSalida) filters.fechaSalida = appliedSpecificFilters.fechaSalida;
    if (canViewPlaca && appliedSpecificFilters.placa) filters.placa = appliedSpecificFilters.placa;
    if (canViewEstadoVisita && appliedSpecificFilters.estadoVisita) filters.estadoVisita = appliedSpecificFilters.estadoVisita;
    if (canViewCodigoVecino && appliedSpecificFilters.codigoVecino?.trim()) {
      filters.codigoVecino = appliedSpecificFilters.codigoVecino.trim();
    }
    return filters;
  }, [appliedSpecificFilters, canViewCodigoVecino, canViewPlaca, canViewEstadoVisita, isVecinoPuro, user?.name]);

  const { data: rawVisitas = [], isLoading, isError } = useAllLogsVisitasQuery(queryFilters);

  // Normalizar campos del API al esquema que usa la tabla
  const visitas = useMemo(
    () =>
      rawVisitas.map((row) => ({
        ...row,
        descripcionEstadoVisita: row.estadoVisita ?? "",
        nombreUsuarioSeguridad: row.nombreUsuarioRegistro ?? "",
        tipoDeVisita: getTipoVisitaLabel(row.idTipoVisita),
      })),
    [rawVisitas]
  );

  const headers = useMemo(() => {
    const base = [
      "Fecha y hora ingreso",
      "Fecha y hora salida",
      "Nombre visitante",
      "Tipo vehículo",
    ];
    if (canViewCodigoVecino) {
      base.splice(2, 0, "Código vecino", "Nombre vecino");
    }
    if (canViewPlaca) base.push("Placa");
    base.push(
      "Tipo de visita",
      "Dirección visita",
      "Personal que dio acceso"
    );
    if (canViewEstadoVisita) {
      base.push("Estado visita");
    }
    if (canUseDarSalida) {
      base.push("Acciones");
    }
    return base;
  }, [canViewPlaca, canViewEstadoVisita, canViewCodigoVecino, canUseDarSalida]);
  const [specificFilters, setSpecificFilters] = useState(INITIAL_SPECIFIC_FILTERS);
  const [allFilters, setAllFilters] = useState(INITIAL_ALL_FILTERS);
  const [showSpecificFilters, setShowSpecificFilters] = useState(false);
  const [showAllFilters, setShowAllFilters] = useState(false);
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  const noop = () => {};
  const noopDateErrors = () => {};

  const onSpecificInputChange = (event) => {
    const { name, value } = event.target;
    setSpecificFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const onAllFilterInputChange = (event) => {
    const { name, value } = event.target;
    setAllFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
    setPage(0);
  };

  const handleSearch = () => {
    setAppliedSpecificFilters(specificFilters);
    setPage(0);
  };

  const handleDarSalida = async (row) => {
    const isFinalizado =
      String(row?.descripcionEstadoVisita || "").trim().toLowerCase() === "finalizada";

    if (isFinalizado) {
      return;
    }

    if (!row?.idRegistroVisita || !row?.idDatosVisita) {
      return;
    }

    await updateRegistroVisitaMutation.mutateAsync({
      usercode: String(user?.name || ""),
      idRegistryVisit: Number(row.idRegistroVisita),
      idDatosVisita: Number(row.idDatosVisita),
      fechaFinVisita: new Date().toISOString(),
      idEstadoVisita: 3,
    });
  };

  const { data: vehicleOptionsData = [] } = useVehicleOptionsQuery();
  const { data: visitStatusOptionsData = [] } = useVisitStatusOptionsQuery();

  const tipoVehiculoOptions = useMemo(() => {
    return vehicleOptionsData.map((vehiculo) => ({
      value: String(vehiculo.idVehiculos),
      label: fixUTF8(vehiculo.descripcion),
    }));
  }, [vehicleOptionsData]);

  const tipoDeVisitaOptions = useMemo(() => {
    return [
      { value: "Preregistro", label: "Preregistro" },
      { value: "Registro Normal", label: "Registro Normal" },
    ];
  }, []);

  const estadoVisitaOptions = useMemo(() => {
    return [
      ...visitStatusOptionsData.map((estado) => ({
        value: String(estado.idEstadoVisita),
        label: estado.descripcion,
      })),
      { value: "", label: "Cualquier estado" },
    ];
  }, [visitStatusOptionsData]);

  // Filtrado local sobre los datos ya traidos del backend (allFilters = filtros avanzados)
  const filteredVisitas = useMemo(() => {
    const normalizeDateTime = (value) =>
      String(value || "")
        .trim()
        .toLowerCase()
        .replace("t", " ");

    return visitas.filter((row) => {
      return (
        (!allFilters.fechaHoraIngreso ||
          normalizeDateTime(row.fechaHoraIngreso).includes(
            normalizeDateTime(allFilters.fechaHoraIngreso)
          )) &&
        (!allFilters.fechaHoraSalida ||
          normalizeDateTime(row.fechaHoraSalida).includes(
            normalizeDateTime(allFilters.fechaHoraSalida)
          )) &&
        (!canViewCodigoVecino ||
          !allFilters.codigoVecino ||
          (row.codigoVecino ?? "").toLowerCase().includes(allFilters.codigoVecino.toLowerCase())) &&
        (!canViewCodigoVecino ||
          !allFilters.nombreVecino ||
          (row.nombreVecino ?? "").toLowerCase().includes(allFilters.nombreVecino.toLowerCase())) &&
        (!allFilters.nombreVisitante ||
          (row.nombreVisitante ?? "").toLowerCase().includes(allFilters.nombreVisitante.toLowerCase())) &&
        (!canViewPlaca ||
          !allFilters.placa ||
          (row.placa ?? "").toLowerCase().includes(allFilters.placa.toLowerCase())) &&
        (!allFilters.tipoVehiculo ||
          (row.tipoVehiculo ?? "").toLowerCase() === allFilters.tipoVehiculo.toLowerCase()) &&
        (!allFilters.tipoDeVisita ||
          (row.tipoDeVisita ?? "").toLowerCase() === allFilters.tipoDeVisita.toLowerCase()) &&
        (!allFilters.direccionVisita ||
          (row.direccionVisita ?? "").toLowerCase().includes(allFilters.direccionVisita.toLowerCase())) &&
        (!allFilters.nombreUsuarioSeguridad ||
          (row.nombreUsuarioSeguridad ?? "").toLowerCase() ===
            allFilters.nombreUsuarioSeguridad.toLowerCase()) &&
        (!canViewEstadoVisita ||
          !allFilters.descripcionEstadoVisita ||
          (row.descripcionEstadoVisita ?? "").toLowerCase() ===
            allFilters.descripcionEstadoVisita.toLowerCase())
      );
    });
  }, [visitas, allFilters, canViewEstadoVisita, canViewCodigoVecino, canViewPlaca]);

  const paginatedVisitas = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredVisitas.slice(start, start + rowsPerPage);
  }, [filteredVisitas, page]);

  const emptyRows = Math.max(0, rowsPerPage - paginatedVisitas.length);
  const emptyRowIds = useMemo(
    () => Array.from({ length: emptyRows }, (_, slot) => `empty-row-${page}-${slot + 1}`),
    [emptyRows, page]
  );

  return (
    <Box>
      <Paper sx={styles.paperFilterContainer}>
        <Typography
          variant="h4"
          gutterBottom
          fontWeight={700}
          color="#1F2937"
          sx={{
            textAlign: "center",
            letterSpacing: "0.4px",
            fontSize: { md: "2rem", sm: "1.7rem", xs: "1.45rem" },
            marginBottom: "20px",
          }}
        >
          Historial de Visitas
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "12px",
          }}
        >
          <IconButton
            aria-label="mostrar u ocultar busqueda especifica"
            onClick={() => setShowSpecificFilters((prev) => !prev)}
            sx={{
              backgroundColor: showSpecificFilters ? "#D8F0E6" : "#F2F4F7",
              border: "1px solid #D0D7DE",
              borderRadius: "10px",
            }}
          >
            <SearchIcon sx={{ color: showSpecificFilters ? "#1F7A5B" : "#6B7280" }} />
          </IconButton>

          <IconButton
            aria-label="mostrar u ocultar filtros"
            onClick={() => setShowAllFilters((prev) => !prev)}
            sx={{
              backgroundColor: showAllFilters ? "#D8F0E6" : "#F2F4F7",
              border: "1px solid #D0D7DE",
              borderRadius: "10px",
            }}
          >
            <FilterListIcon sx={{ color: showAllFilters ? "#1F7A5B" : "#6B7280" }} />
          </IconButton>
        </Box>

        {showSpecificFilters && (
          <Grid container spacing={1.5} sx={{ marginBottom: "16px" }}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={700}>
                Busqueda especifica
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <DatePrefab
                full
                id="fechaIngreso"
                titulo="Fecha ingreso"
                defaultValue={specificFilters.fechaIngreso}
                onInputChange={onSpecificInputChange}
                onErrors={noopDateErrors}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <DatePrefab
                full
                id="fechaSalida"
                titulo="Fecha salida"
                defaultValue={specificFilters.fechaSalida}
                onInputChange={onSpecificInputChange}
                onErrors={noopDateErrors}
              />
            </Grid>
            {canViewPlaca && (
              <Grid item xs={12} md={3}>
                <InputTextPrefab
                  full
                  id="placa"
                  titulo="Placa"
                  defaultValue={specificFilters.placa}
                  onInputChange={onSpecificInputChange}
                  onAddErrors={noop}
                  onDelErrors={noop}
                />
              </Grid>
            )}
            {canViewEstadoVisita && (
              <Grid item xs={12} md={3}>
                <SelectPrefab
                  full
                  id="estadoVisita"
                  titulo="Estado visita"
                  placeholder="Todos"
                  defaultValue={specificFilters.estadoVisita}
                  onInputChange={onSpecificInputChange}
                  onAddErrors={noop}
                  onDelErrors={noop}
                  options={estadoVisitaOptions}
                />
              </Grid>
            )}
            {canViewCodigoVecino && (
              <Grid item xs={12} md={3}>
                <InputTextPrefab
                  full
                  id="codigoVecino"
                  titulo="Codigo vecino"
                  defaultValue={specificFilters.codigoVecino}
                  onInputChange={onSpecificInputChange}
                  onAddErrors={noop}
                  onDelErrors={noop}
                />
              </Grid>
            )}
            <Grid item xs={12}>
              <ActionButton
                text="Buscar"
                color="primary"
                onClick={handleSearch}
                type="button"
                className="btn-preregistro-visit"
                style={{ height: "50px" }}
              />
            </Grid>
          </Grid>
        )}

        {showAllFilters && (
          <Grid container spacing={1.5} sx={{ marginBottom: "16px" }}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={700}>
                Filtrar contenido
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <DatePrefab
                full
                id="fechaHoraIngreso"
                titulo="Fecha y hora ingreso"
                defaultValue={allFilters.fechaHoraIngreso}
                onInputChange={onAllFilterInputChange}
                onErrors={noopDateErrors}
                includeTime
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <DatePrefab
                full
                id="fechaHoraSalida"
                titulo="Fecha y hora salida"
                defaultValue={allFilters.fechaHoraSalida}
                onInputChange={onAllFilterInputChange}
                onErrors={noopDateErrors}
                includeTime
              />
            </Grid>
            {canViewCodigoVecino && (
              <Grid item xs={12} md={3}>
                <InputTextPrefab
                  full
                  id="codigoVecino"
                  titulo="Codigo vecino"
                  defaultValue={allFilters.codigoVecino}
                  onInputChange={onAllFilterInputChange}
                  onAddErrors={noop}
                  onDelErrors={noop}
                />
              </Grid>
            )}
            {canViewCodigoVecino && (
              <Grid item xs={12} md={3}>
                <InputTextPrefab
                  full
                  id="nombreVecino"
                  titulo="Nombre vecino"
                  defaultValue={allFilters.nombreVecino}
                  onInputChange={onAllFilterInputChange}
                  onAddErrors={noop}
                  onDelErrors={noop}
                />
              </Grid>
            )}
            <Grid item xs={12} md={3}>
              <InputTextPrefab
                full
                id="nombreVisitante"
                titulo="Nombre visitante"
                defaultValue={allFilters.nombreVisitante}
                onInputChange={onAllFilterInputChange}
                onAddErrors={noop}
                onDelErrors={noop}
              />
            </Grid>
            {canViewPlaca && (
              <Grid item xs={12} md={3}>
                <InputTextPrefab
                  full
                  id="placa"
                  titulo="Placa"
                  defaultValue={allFilters.placa}
                  onInputChange={onAllFilterInputChange}
                  onAddErrors={noop}
                  onDelErrors={noop}
                />
              </Grid>
            )}
            <Grid item xs={12} md={3}>
              <SelectPrefab
                full
                id="tipoVehiculo"
                titulo="Tipo vehiculo"
                placeholder="Todos"
                defaultValue={allFilters.tipoVehiculo}
                onInputChange={onAllFilterInputChange}
                onAddErrors={noop}
                onDelErrors={noop}
                options={tipoVehiculoOptions}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <SelectPrefab
                full
                id="tipoDeVisita"
                titulo="Tipo de visita"
                placeholder="Todos"
                defaultValue={allFilters.tipoDeVisita}
                onInputChange={onAllFilterInputChange}
                onAddErrors={noop}
                onDelErrors={noop}
                options={tipoDeVisitaOptions}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <InputTextPrefab
                full
                id="direccionVisita"
                titulo="Direccion visita"
                defaultValue={allFilters.direccionVisita}
                onInputChange={onAllFilterInputChange}
                onAddErrors={noop}
                onDelErrors={noop}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <InputTextPrefab
                full
                id="nombreUsuarioSeguridad"
                titulo="Personal que dio acceso"
                defaultValue={allFilters.nombreUsuarioSeguridad}
                onInputChange={onAllFilterInputChange}
                onAddErrors={noop}
                onDelErrors={noop}
              />
            </Grid>
            {canViewEstadoVisita && (
              <Grid item xs={12} md={3}>
                <SelectPrefab
                  full
                  id="descripcionEstadoVisita"
                  titulo="Estado visita"
                  placeholder="Todos"
                  defaultValue={allFilters.descripcionEstadoVisita}
                  onInputChange={onAllFilterInputChange}
                  onAddErrors={noop}
                  onDelErrors={noop}
                  options={estadoVisitaOptions}
                />
              </Grid>
            )}
          </Grid>
        )}

        <Typography variant="subtitle2" color="#4B5563" sx={{ marginBottom: "10px" }}>
          {isLoading && "Cargando registros..."}
          {!isLoading && isError && "Error al cargar los registros."}
          {!isLoading && !isError && `Total registros encontrados: ${filteredVisitas.length}`}
        </Typography>

        <TableContainer component={Paper} sx={{ ...styles.tableContainer, maxHeight: "70vh" }}>
          <Table stickyHeader sx={{ ...styles.table, minWidth: 1850 }}>
            <TableHead>
              <TableRow>
                {headers.map((header) => (
                  <TableCell
                    key={header}
                    sx={{
                      ...styles.tableHeadCell,
                      backgroundColor: "#A7D7C5",
                      color: "#123B2F",
                      borderBottom: "2px solid #4F9D84",
                      ...(header === "Acciones"
                        ? {
                            position: "sticky",
                            right: 0,
                            zIndex: 3,
                          }
                        : {}),
                    }}
                    align={header === "Acciones" ? "center" : "left"}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedVisitas.map((row) => (
                <TableRow key={row.idRegistroVisita} sx={styles.tableBodyRows}>
                  <TableCell sx={styles.tableBodyCell}>{row.fechaHoraIngreso}</TableCell>
                  <TableCell sx={styles.tableBodyCell}>{row.fechaHoraSalida}</TableCell>
                  {canViewCodigoVecino && (
                    <TableCell sx={styles.tableBodyCell}>{row.codigoVecino}</TableCell>
                  )}
                  {canViewCodigoVecino && (
                    <TableCell sx={styles.tableBodyCell}>{fixUTF8(row.nombreVecino)}</TableCell>
                  )}
                  <TableCell sx={styles.tableBodyCell}>{fixUTF8(row.nombreVisitante)}</TableCell>                  
                  <TableCell sx={styles.tableBodyCell}>{fixUTF8(row.tipoVehiculo)}</TableCell>
                  {canViewPlaca && (
                    <TableCell sx={styles.tableBodyCell}>{row.placa}</TableCell>
                  )}
                  <TableCell sx={styles.tableBodyCell}>{fixUTF8(row.tipoDeVisita)}</TableCell>
                  <TableCell sx={styles.tableBodyCell}>{fixUTF8(row.direccionVisita)}</TableCell>
                  <TableCell sx={styles.tableBodyCell}>{row.nombreUsuarioSeguridad}</TableCell>
                  {canViewEstadoVisita && (
                    <TableCell sx={styles.tableBodyCell}>{row.descripcionEstadoVisita}</TableCell>
                  )}
                  {canUseDarSalida && (
                    <TableCell
                      sx={{
                        position: "sticky",
                        right: 0,
                        backgroundColor: "#ffffff",
                        minWidth: 140,
                        zIndex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "8px",
                      }}
                      align="center"
                    >
                      {(() => {
                        const isFinalizado =
                          String(row?.descripcionEstadoVisita || "").trim().toLowerCase() === "finalizada";
                        return (
                          <ActionButton
                            text="Dar salida"
                            onClick={() => handleDarSalida(row)}
                            disabled={updateRegistroVisitaMutation.isPending || isFinalizado}
                            isLoading={updateRegistroVisitaMutation.isPending}
                            className="btn-dar-salida"
                          />
                        );
                      })()}
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {paginatedVisitas.length === 0 && (
                <TableRow sx={{ height: 56 }}>
                  <TableCell colSpan={headers.length} align="center">
                    No hay resultados para los filtros aplicados.
                  </TableCell>
                </TableRow>
              )}
              {paginatedVisitas.length > 0 &&
                emptyRowIds.map((emptyRowId) => (
                  <TableRow key={emptyRowId} sx={{ height: 56 }}>
                    <TableCell colSpan={headers.length} />
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredVisitas.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[10]}
        />
      </Paper>
    </Box>
  );
};
