import { Paper, Box, Grid, Typography, CircularProgress } from "@mui/material";
import { AlertPrefab } from "../../main/components/AlertPrefab.jsx";
import { useForm } from "../../hooks/useForm.js";
import { SnackBarMessage } from "../../main/components/SnackBarMessage.jsx";
import { useStylesTableSX } from "../../main/stylesTableSX";
import { useStylesSXGenerales } from "../../main/stylesSX.js";
import { InputTextPrefab } from "../../main/components/InputTextPrefab.jsx";
import { SelectPrefab } from "../../main/components/SelectPrefab";
import { ActionButton } from "../../main/components/ActionButton";
import { TableContainerComisiones } from "../components/TableContainerComisiones.jsx";
import { FileUploadPrefab } from "../../main/components/FileUploadPrefab";
import InsightsIcon from "@mui/icons-material/Insights";
import DashboardComisiones from "../components/DashboardComisiones.jsx";
import { useEffect, useState } from "react";
import { useEmpresasPorResponsable } from "../hooks/useEmpresasPorResponsableQuery.js";
import { useComisionesQuery } from "../hooks/useComisionesQuery.js";
import { useComisionesUpload } from "../hooks/useComisionesUpload.js";
import { useEmpresaIdQuery } from "../hooks/useEmpresaIdQuery.js";
import { useCalendarioQuery } from "../hooks/useCalendarioQuery.js";
import useUpdateEmpresa from "../hooks/useUpdateEmpresa.js";
import PlagiarismIcon from "@mui/icons-material/Plagiarism";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import ClearIcon from "@mui/icons-material/Clear";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ModalEmpresaCompleta from "../components/ModalEmpresaCompleta.jsx";
import SendIcon from "@mui/icons-material/Send";

const TitulosTabla = [
  "Periodo",
  "Codigo Corporativo",
  "Nombre del Corporativo",
  "Productos Activos",
  "Monto",
  "Estatus",
  "Más Información",
];

export const IngresoComsPage = () => {
  const {
    empresaSeleccionada,
    csvComisiones,
    isEmpresaCompleta,
    onInputChange,
  } = useForm({
    empresaSeleccionada: "",
    csvComisiones: null,
    isEmpresaCompleta: null,
  });
  const styles = useStylesTableSX();
  const stylesGenerales = useStylesSXGenerales();

  const [filters, setFilters] = useState({
    corporativo: "",
    nombre: "",
  });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [anioCalendario, setAnioCalendario] = useState(
    new Date().getFullYear()
  );

  const { data: dataEmpresas, isLoading: isLoadingEmpresas } =
    useEmpresasPorResponsable();
  const { data: dataCalendario, isLoading: isLoadingCalendario } =
    useCalendarioQuery(anioCalendario);
  const mutation = useComisionesQuery();
  const mutationUpload = useComisionesUpload();
  const mutationEmpresaById = useEmpresaIdQuery();
  const mutationActualizarEmpresa = useUpdateEmpresa();

  const [openMessage, setOpenMessage] = useState(false);
  const [message, setMessage] = useState({
    tipo: "success",
    message: "0",
  });
  const [showCargaCsv, setShowCargaCsv] = useState(true);
  const [showDashboard, setShowDashboard] = useState(false);
  const [datosConsultados, setDatosConsultados] = useState([]);
  const [cargoCsv, setCargoCsv] = useState(false);

  const [isLoadingBusqueda, setIsLoadingBusqueda] = useState(false);
  const [isLoadingCsv, setIsLoadingCsv] = useState(false);
  const [empresaCambio, setEmpresaCambio] = useState(false);
  const [openEmpresaModal, setOpenEmpresaModal] = useState(false);

  const handleModal = (value) => {
    setOpenEmpresaModal(value);
  };

  const handleClearFilters = () => {
    setFilters({ nombre: "", corporativo: "" });
    // Resetear a página 1 al limpiar filtros
    setPage(0);
  };

  // Función helper para actualizar filtros y resetear página
  const handleFilterChange = (filterName, value) => {
    setFilters({ ...filters, [filterName]: value });
    setPage(0);
  };

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(Number.parseInt(event.target.value, 10));
    setPage(0);
  };

  const showCargarComisiones = () => {
    setShowCargaCsv(!showCargaCsv);
  };

  const showDashboardBtn = () => {
    setShowDashboard(!showDashboard);
  };

  const buscaEmpresa = async (e) => {
    setOpenMessage(false);
    if (cargoCsv === false) {
      setIsLoadingBusqueda(true);
    }

    if (empresaSeleccionada == "") {
      setMessage({
        tipo: "error",
        message: "No tiene empresas asignadas o seleccionadas",
      });
      setOpenMessage(true);
      setIsLoadingBusqueda(false);
      return;
    }

    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }

    try {
      const response = await mutation.mutateAsync(empresaSeleccionada);

      // Procesar montos de comisiones correctas
      if (response.comisiones_correctas?.lista_comisiones) {
        response.comisiones_correctas.lista_comisiones.forEach((item) => {
          item.monto = calculaMonto(item.monto);
        });
      }

      // Procesar montos de comisiones con error
      if (response.comisiones_con_error?.lista_comisiones_error) {
        response.comisiones_con_error.lista_comisiones_error.forEach((item) => {
          item.monto = calculaMonto(item.monto);
        });
      }

      setDatosConsultados(response);
    } catch (error) {
      setMessage({
        tipo: "error",
        message: ` Error: ${error.response.data.detail || error.message}`,
      });
      setIsLoadingBusqueda(false);
    } finally {
      buscaDatosEmpresa();
    }
  };

  const buscaDatosEmpresa = async () => {
    setOpenMessage(false);

    try {
      const response =
        await mutationEmpresaById.mutateAsync(empresaSeleccionada);

      const check = response.chk_marcado.length === 1 ? true : false;
      onInputChange({
        target: {
          name: "isEmpresaCompleta",
          value: check,
        },
      });
    } catch (error) {
      setMessage({
        tipo: "error",
        message: ` Error: ${error.response.data.detail || error.message}`,
      });
      setIsLoadingBusqueda(false);
    } finally {
      if (cargoCsv === false) {
        setMessage({ tipo: "success", message: "Consulta realizada" });
        setOpenMessage(true);
        setIsLoadingBusqueda(false);
      }
      setCargoCsv(false);
    }
  };

  const cargaCsv = async (e) => {
    setOpenMessage(false);
    setIsLoadingCsv(true);

    if (empresaSeleccionada === "") {
      setMessage({
        tipo: "error",
        message: "No tiene una empresa seleccionada",
      });
      setOpenMessage(true);
      setIsLoadingCsv(false);
      return;
    }

    if (csvComisiones == null) {
      setMessage({
        tipo: "error",
        message: "No tiene un archivo excel seleccionado",
      });
      setOpenMessage(true);
      setIsLoadingCsv(false);
      return;
    }

    // Verificar si el archivo CSV tiene como codigo el mismo que tiene empresaSeleccionada
    if (
      csvComisiones.name != null &&
      !csvComisiones.name.includes(empresaSeleccionada)
    ) {
      setMessage({
        tipo: "error",
        message: `El codigo del archivo excel "${csvComisiones.name}" no corresponde a la empresa seleccionada "${empresaSeleccionada}"`,
      });
      setOpenMessage(true);
      setIsLoadingCsv(false);
      return;
    }

    e.preventDefault();

    try {
      setShowCargaCsv(false);
      setShowDashboard(true);
      await mutationUpload.mutateAsync({
        empresa: empresaSeleccionada,
        file: csvComisiones,
      });

      setMessage({
        tipo: "success",
        message: `Carga de comisiones exitosa`,
      });
      setCargoCsv(true);
      buscaEmpresa();
      updateEmpresaCompletada();
    } catch (error) {
      setMessage({
        tipo: "error",
        message: ` Error: ${error.response.data.detail || error.message}`,
      });
    } finally {
      setOpenMessage(true);
      setIsLoadingCsv(false);
    }
  };

  const empresaCompletada = async (e) => {
    e.preventDefault();
    updateEmpresaCompletada();
  };

  const updateEmpresaCompletada = async () => {
    const valueSend = isEmpresaCompleta === false ? [1] : [];
    try {
      await mutationActualizarEmpresa.mutateAsync({
        id: empresaSeleccionada,
        empresaData: {
          chk_marcado: valueSend,
        },
      });
      buscaEmpresa();
    } catch (error) {
      setOpenMessage(true);
      setMessage({
        tipo: "error",
        message: ` Error: ${error.response.data.detail.message || error.message}`,
      });
    } finally {
      handleModal(false);
    }
  };

  const calculaMonto = (data) => {
    if (data == undefined) {
      return "";
    }
    const montoTotal = Number(data);

    // Formatear el monto total
    return montoTotal.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const fechaATrabajar = (periodos) => {
    if (!periodos || periodos.length === 0 || periodos.length != 12) {
      return null;
    }

    const hoy = new Date();
    // Normalizar a medianoche para comparación correcta
    hoy.setHours(0, 0, 0, 0);

    // Crear un array con todos los ciclos disponibles
    const todosCiclos = periodos.flatMap((mes) => [
      {
        fecha: new Date(mes.ciclo1),
        idmes: mes.idmes,
        ciclo: 1,
      },
      {
        fecha: new Date(mes.ciclo2),
        idmes: mes.idmes,
        ciclo: 2,
      },
    ]);

    // Filtrar solo los ciclos futuros (mayor o igual a hoy)
    const ciclosFuturos = todosCiclos.filter((ciclo) => ciclo.fecha >= hoy);

    if (ciclosFuturos.length === 0) {
      // No hay ciclos futuros, actualizar año para buscar el siguiente
      setAnioCalendario((prevAnio) => prevAnio + 1);
      return null;
    }

    // Ordenar por fecha ascendente y tomar el primero (el más próximo)
    ciclosFuturos.sort((a, b) => a.fecha - b.fecha);
    const proximoCiclo = ciclosFuturos[0];

    // Calcular días restantes
    const diferenciaMilisegundos = proximoCiclo.fecha - hoy;
    const diasRestantes = Math.ceil(
      diferenciaMilisegundos / (1000 * 60 * 60 * 24)
    );

    if (diasRestantes >= 6) {
      return null;
    }

    return {
      diasRestantes,
      tipoAlerta:
        diasRestantes <= 1
          ? "error"
          : diasRestantes <= 3
            ? "warning"
            : diasRestantes <= 5
              ? "info"
              : "",
      mensaje: `Quedan ${diasRestantes} día/s para que acabe ciclo. Recuerde cargar sus comisiones.`,
    };
  };

  //  Datos y filtrado
  const empresas =
    datosConsultados?.comisiones_correctas?.lista_comisiones || [];
  const filteredEmpresas = empresas.filter((empresa) => {
    const nombreMatch = empresa.nombre_corporativo
      .toLowerCase()
      .includes(filters.nombre.toLowerCase());
    const corporativo = empresa.codigo_corporativo
      .toLowerCase()
      .includes(filters.corporativo.toLowerCase());
    return nombreMatch && corporativo;
  });

  //  Aplicar paginación
  const paginatedEmpresas = filteredEmpresas.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const resultadoCalendario = fechaATrabajar(dataCalendario);
  const diasRestantes = resultadoCalendario?.diasRestantes;

  // Reseteo de paginado cuando cambie data
  useEffect(() => {
    setPage(0);
  }, [empresas]);

  return (
    <Box>
      {isLoadingEmpresas || isLoadingCalendario ? (
        <CircularProgress />
      ) : (
        <>
          <Paper sx={styles.paperFilterContainer}>
            <Typography
              variant="h5"
              gutterBottom
              fontWeight="bold"
              color="#003865"
            >
              Búsqueda de Empresa
            </Typography>
            {diasRestantes != null && (
              <AlertPrefab
                type={resultadoCalendario?.tipoAlerta}
                mensaje={resultadoCalendario?.mensaje}
              ></AlertPrefab>
            )}
            {dataEmpresas == undefined && (
              <AlertPrefab
                type="error"
                mensaje={"No tiene empresas asignadas"}
              ></AlertPrefab>
            )}
            {/* Muestra mensaje de error */}
            {openMessage && (
              <SnackBarMessage
                open={openMessage}
                tipo={message.tipo}
                message={message.message}
                handleClose={() => setOpenMessage(false)}
              />
            )}
            <ModalEmpresaCompleta
              open={openEmpresaModal}
              onClose={() => handleModal(false)}
              submitModal={empresaCompletada}
            />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={2} md={5}>
                <SelectPrefab
                  id="empresaSeleccionada"
                  placeholder="Seleccione una empresa"
                  onInputChange={(e) => {
                    onInputChange(e);
                    setEmpresaCambio(true);
                    setShowCargaCsv(true);
                    setShowDashboard(false);
                  }}
                  onErrors={() => {}}
                  defaultValue={empresaSeleccionada}
                  full
                  options={dataEmpresas}
                />
              </Grid>
              <Grid
                item
                xs={12}
                sm={12}
                md={3}
                sx={stylesGenerales.alignCenterComponents}
              >
                {isEmpresaCompleta != null && !isLoadingBusqueda && (
                  <ActionButton
                    id="isEmpresaCompleta"
                    icon={SendIcon}
                    text="Completar Empresa"
                    color="info"
                    onClick={() => handleModal(true)}
                    disabled={isEmpresaCompleta}
                  />
                )}
              </Grid>
              <Grid
                item
                xs={12}
                sm={12}
                md={4}
                sx={stylesGenerales.alignCenterRightComponents}
              >
                <ActionButton
                  id="btnBuscar"
                  icon={PlagiarismIcon}
                  text="Buscar"
                  color="secondary"
                  onClick={(e) => {
                    setEmpresaCambio(false);
                    buscaEmpresa(e);
                  }}
                  marginRight
                  isLoading={isLoadingBusqueda}
                  highlight={empresaCambio}
                />
              </Grid>
            </Grid>
          </Paper>
          <Box sx={styles.paperFilterContainer}>
            <Typography
              variant="h5"
              gutterBottom
              fontWeight="bold"
              color="#003865"
            >
              Carga de Comisiones
            </Typography>
            <ActionButton
              id="btnShowCargarComisiones"
              icon={showCargaCsv === true ? ExpandLessIcon : ExpandMoreIcon}
              text="Carga de Comisiones"
              color="secondary"
              onClick={showCargarComisiones}
            />
            <ActionButton
              id="btnshowDashboard"
              icon={showDashboard === true ? ExpandLessIcon : InsightsIcon}
              text="Vista Dashboard"
              color="secondary"
              onClick={showDashboardBtn}
            />
            {/*  Panel de filtros */}
            {showCargaCsv && !isLoadingCsv && (
              <Box sx={stylesGenerales.alignCenterComponents}>
                <FileUploadPrefab
                  id="csvComisiones"
                  onInputChange={(e) => onInputChange(e)}
                  onErrors={() => {}}
                  acceptedTypes=".csv, .xls, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                />
                <ActionButton
                  id="btnCargarComisiones"
                  icon={UploadFileIcon}
                  text="Cargar comisiones"
                  color="secondary"
                  onClick={cargaCsv}
                  marginRight
                  style={{ height: "50px" }}
                  isLoading={isLoadingCsv}
                />
              </Box>
            )}
            {showDashboard && (
              <>
                {/* Dashboard de Comisiones */}
                <DashboardComisiones
                  datosConsultados={datosConsultados}
                  forceShow={true}
                />
              </>
            )}
          </Box>
          <Paper sx={styles.paperFilterContainer}>
            <Typography
              variant="h5"
              gutterBottom
              fontWeight="bold"
              color="#003865"
            >
              Filtro de Comisiones
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4} md={4}>
                <InputTextPrefab
                  defaultValue={filters.corporativo}
                  maxLength={10}
                  onInputChange={(e) =>
                    handleFilterChange("corporativo", e.target.value)
                  }
                  onAddErrors={() => {}}
                  onDelErrors={() => {}}
                  placeholder={"Corporativo"}
                  id="corporativo"
                  titulo=""
                  full
                />
              </Grid>
              <Grid item xs={12} sm={4} md={4}>
                <InputTextPrefab
                  defaultValue={filters.nombre}
                  maxLength={10}
                  onInputChange={(e) =>
                    handleFilterChange("nombre", e.target.value)
                  }
                  onAddErrors={() => {}}
                  onDelErrors={() => {}}
                  placeholder={"Nombre"}
                  id="nombre"
                  titulo=""
                  full
                />
              </Grid>
              <Grid item xs={12} sm={12} md={4} sx={styles.GridFilterItem}>
                <ActionButton
                  id="Limpiar"
                  icon={ClearIcon}
                  text="Limpiar"
                  color="secondary"
                  onClick={handleClearFilters}
                  marginRight
                />
              </Grid>
            </Grid>
          </Paper>
          <Paper sx={styles.paperFilterContainer}>
            <Typography
              variant="h5"
              gutterBottom
              fontWeight="bold"
              color="#003865"
            >
              Comisiones Registradas
            </Typography>
            <TableContainerComisiones
              TitulosTabla={TitulosTabla}
              valorVacio={"No hay comisiones Asignadas a la empresa"}
              data={paginatedEmpresas}
              filteredEmpresas={filteredEmpresas}
              paginatedEmpresas={paginatedEmpresas}
              page={page}
              handleChangePage={handleChangePage}
              rowsPerPage={rowsPerPage}
              handleChangeRowsPerPage={handleChangeRowsPerPage}
              id={"tabla-general"}
            ></TableContainerComisiones>
            <Box sx={styles.totalesTabla}>
              <Typography
                variant="h7"
                gutterBottom
                fontWeight="bold"
                color="#003865"
              >
                Total de comisiones:{" "}
                {datosConsultados?.comisiones_correctas?.cantidad_comisiones}
              </Typography>
              <br></br>
              <Typography
                variant="h7"
                gutterBottom
                fontWeight="bold"
                color="#003865"
              >
                Total del monto en comisiones:{" "}
                {calculaMonto(
                  datosConsultados?.comisiones_correctas?.monto_total
                )}
              </Typography>
            </Box>
          </Paper>
        </>
      )}
    </Box>
  );
};
