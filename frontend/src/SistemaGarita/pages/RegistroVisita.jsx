import { Paper, Box, Typography } from "@mui/material";
import { SnackBarMessage } from "../../main/components/SnackBarMessage.jsx";
import { useStylesTableSX } from "../../main/stylesTableSX.js";
import { useStylesSXGenerales } from "../../main/stylesSX.js";
import { ActionButton } from "../../main/components/ActionButton.jsx";
import { useState, useContext } from "react";
import { InputTextPrefab } from "../../main/components/InputTextPrefab.jsx";
import { SelectPrefab } from "../../main/components/SelectPrefab.jsx";
import { useForm } from "../../hooks/useForm.js";
import { getPreRegistryVisitByQR } from "../../api/visitsApi.js";
import useUpdateRegistroVisita from "../../hooks/useUpdateRegistroVisita.js";
import useCreateRegistry from "../../hooks/useCreateRegistry.js";
import { useVehicleOptionsQuery } from "../../hooks/useVehicleOptionsQuery.js";
import { AuthContext } from "../../auth/context/AuthContext.jsx";
import {
  formCheckAlfaCharacters,
  formCheckAlfaNum,
  formCheckAlfaCharactersDirec,
} from "../../helpers/validacionesCampos.js";
import { fixUTF8 } from "../../helpers/funciones.js";

const initialVisitForm = {
  idRegistroVisita: "",
  idDatosVisita: "",
  nombreVisitante: "",
  identificacionVisitante: "",
  placaVehiculo: "",
  idVehiculos: "",
  direccionVisita: "",
  idEstadoVisitante: "",
  codigoQR: "",
  codigoUnicoVecino: "",
};

export const RegistroVisita = () => {
  const { user } = useContext(AuthContext);
  const {
    idRegistroVisita,
    idDatosVisita,
    nombreVisitante,
    identificacionVisitante,
    placaVehiculo,
    idVehiculos,
    direccionVisita,
    idEstadoVisitante,
    codigoQR,
    codigoUnicoVecino,
    onInputChange: onVisitInputChange,
    onInputChange: onQRInputChange,
    onLoadForm,
    onResetForm,
  } = useForm(initialVisitForm);
  const styles = useStylesTableSX();
  const stylesGenerales = useStylesSXGenerales();

  const [openMessage, setOpenMessage] = useState(false);
  const [message, setMessage] = useState({
    tipo: "success",
    message: "0",
  });
  const [isLoadingQrSearch, setIsLoadingQrSearch] = useState(false);
  const [showQrSection, setShowQrSection] = useState(true);
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [formMode, setFormMode] = useState(null);

  const updateRegistroVisitaMutation = useUpdateRegistroVisita();
  const createRegistryMutation = useCreateRegistry();
  const { data: vehicleOptionsData, isLoading: isLoadingVehicleOptions } =
    useVehicleOptionsQuery();

  const [moduleErrors, setModuleErrors] = useState({});

  const vehicleOptions = (vehicleOptionsData?.vehiculos || []).map((vehiculo) => ({
    value: String(vehiculo.idVehiculos),
    label: fixUTF8(vehiculo.descripcion),
  }));

  const addModuleError = (keyName) => {
    setModuleErrors((prev) => ({
      ...prev,
      [keyName]: "",
    }));
  };

  const deleteModuleError = (keyName) => {
    setModuleErrors((prev) => {
      const copy = { ...prev };
      delete copy[keyName];
      return copy;
    });
  };

  const onAddErrors = addModuleError;
  const onDelErrors = deleteModuleError;

  const handleBuscarQR = async (e) => {
    e.preventDefault();
    setShowVisitForm(false);
    setOpenMessage(false);

    if (!codigoQR?.trim()) {
      setMessage({
        tipo: "error",
        message: "Debe ingresar el codigo QR para buscar la visita",
      });
      setOpenMessage(true);
      return;
    }

    setIsLoadingQrSearch(true);
    try {
      const response = await getPreRegistryVisitByQR(codigoQR.trim());
      const visitData = response?.datosVisita;

      onLoadForm({
        idRegistroVisita: String(response?.idRegistroVisita ?? ""),
        idDatosVisita: String(visitData?.idDatosVisita ?? ""),
        nombreVisitante: visitData?.nombreVisitante ?? "",
        identificacionVisitante: visitData?.identificacionVisitante ?? "",
        placaVehiculo: visitData?.placaVehiculo ?? "",
        idVehiculos: String(visitData?.idVehiculos ?? ""),
        direccionVisita: visitData?.direccionVisita ?? "",
        idEstadoVisitante: String(visitData?.idEstadoVisitante ?? ""),
      });
      setShowVisitForm(true);
      setShowQrSection(false);
      setFormMode("update");
    } catch (error) {
      if (error?.response?.status === 404 || error?.response?.status === 409) {
        setMessage({
          tipo: "error",
          message: "Codigo QR invalido o no se encontraron datos",
        });
      } else {
        setMessage({
          tipo: "error",
          message: `Error: ${error?.response?.data?.detail || error.message}`,
        });
      }
      setOpenMessage(true);
      setShowVisitForm(false);
    } finally {
      setIsLoadingQrSearch(false);
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setOpenMessage(false);

    if (!formMode) {
      setMessage({
        tipo: "error",
        message: "Seleccione primero si la visita es con QR o nueva",
      });
      setOpenMessage(true);
      return;
    }

    if (!nombreVisitante || !placaVehiculo || !idVehiculos || !direccionVisita) {
      setMessage({
        tipo: "error",
        message: "Campos vacios o incompletos",
      });
      setOpenMessage(true);
      return;
    }

    if (Object.keys(moduleErrors).length > 0) {
      setMessage({
        tipo: "error",
        message: "Campos con errores",
      });
      setOpenMessage(true);
      return;
    }

    try {
      if (formMode === "new") {
        if (!codigoUnicoVecino?.trim()) {
          setMessage({
            tipo: "error",
            message: "Para visita nueva debe ingresar el codigo unico del vecino",
          });
          setOpenMessage(true);
          return;
        }

        await createRegistryMutation.mutateAsync({
          usercode: user.name,
          codigoUnico: `VN-${codigoUnicoVecino.trim()}`,
          nombreVisitante,
          identificacionVisitante: identificacionVisitante || null,
          placaVehiculo: placaVehiculo || null,
          idVehiculos: Number(idVehiculos),
          direccionVisita,
        });
      } else {
        if (!idRegistroVisita || !idDatosVisita) {
          setMessage({
            tipo: "error",
            message: "No hay identificadores validos para actualizar la visita",
          });
          setOpenMessage(true);
          return;
        }

        await updateRegistroVisitaMutation.mutateAsync({
          usercode: user.name,
          idRegistryVisit: Number(idRegistroVisita),
          idDatosVisita: Number(idDatosVisita),
          nombreVisitante,
          identificacionVisitante,
          placaVehiculo,
          idVehiculos: idVehiculos ? Number(idVehiculos) : null,
          direccionVisita,
          idEstadoVisitante: idEstadoVisitante ? Number(idEstadoVisitante) : null,
          idEstadoVisita: 2,
        });
      }

      setMessage({
        tipo: "success",
        message:
          formMode === "new"
            ? "Registro de visita creado exitosamente"
            : "Registro de visita actualizado exitosamente",
      });
      setOpenMessage(true);
      setShowVisitForm(false);
      setShowQrSection(true);
      setFormMode(null);
      onResetForm();
      setModuleErrors({});
    } catch (error) {
      setMessage({
        tipo: "error",
        message: `Error: ${error?.response?.data?.detail || error.message}`,
      });
      setOpenMessage(true);
    }
  };

  const handleCancelar = async (e) => {
    e.preventDefault();
    onResetForm();
    setOpenMessage(false);
    setShowVisitForm(false);
    setShowQrSection(true);
    setFormMode(null);
    setModuleErrors({});
  };

  const handleSinQR = () => {
    setShowQrSection(false);
    setShowVisitForm(true);
    setOpenMessage(false);
    setFormMode("new");
    onResetForm();
    setModuleErrors({});
  };

  return (
    <Box>
      <Paper sx={styles.paperFilterContainer}>
        {openMessage && (
          <SnackBarMessage
            open={openMessage}
            tipo={message.tipo}
            message={message.message}
            handleClose={() => setOpenMessage(false)}
          />
        )}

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
          Registro de Visita
        </Typography>

        {showQrSection && (
          <>
            <Box sx={{ marginTop: "24px" }}>
              <Typography
                variant="h5"
                gutterBottom
                fontWeight={600}
                color="#2E5E4E"
                sx={{
                  marginBottom: "28px",
                  textAlign: "center",
                  fontSize: { md: "1.35rem", sm: "1.2rem", xs: "1.05rem" },
                }}
              >
                ¿La visita posee QR?
              </Typography>
            </Box>

            <Box sx={stylesGenerales.alignCenterComponents}>
              <InputTextPrefab
                defaultValue={codigoQR}
                maxLength={60}
                onInputChange={onQRInputChange}
                onAddErrors={onAddErrors}
                onDelErrors={onDelErrors}
                placeholder={"¿Cual es el codigo QR?"}
                id="codigoQR"
                titulo="Codigo QR"
                M
              />
            </Box>

            <Box sx={styles.paperFilterContainer}>
              <Box sx={stylesGenerales.alignCenterComponents}>
                <ActionButton
                  id="btnBuscarQR"
                  text="Buscar"
                  color="secondary"
                  className="btn-preregistro-visit"
                  onClick={handleBuscarQR}
                  marginRight
                  style={{ height: "50px" }}
                  isLoading={isLoadingQrSearch}
                />
                <ActionButton
                  id="btnNuevaVisita"
                  text="Nueva visita"
                  color="secondary"
                  className="btn-preregistro-visit btn-preregistro-visit-cancel"
                  onClick={handleSinQR}
                  marginRight
                  style={{ height: "50px" }}
                />
              </Box>
            </Box>
          </>
        )}

        {showVisitForm && (
          <Box sx={styles.paperFilterContainer}>
            <Typography
              variant="h6"
              fontWeight={700}
              color="#1F2937"
              sx={{ marginBottom: "14px" }}
            >
              Datos de la visita
            </Typography>

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: "10px" }}>
              {formMode === "new" && (
                <Box sx={{ gridColumn: { xs: "span 1", md: "span 2" } }}>
                  <InputTextPrefab
                    full
                    id="codigoUnicoVecino"
                    titulo="Codigo unico del vecino"
                    expresion={formCheckAlfaNum}
                    defaultValue={codigoUnicoVecino}
                    onInputChange={onVisitInputChange}
                    onAddErrors={onAddErrors}
                    onDelErrors={onDelErrors}
                    maxLength={50}
                    requerido
                  />
                </Box>
              )}
              <InputTextPrefab
                full
                id="nombreVisitante"
                titulo="Nombre visitante"
                expresion={formCheckAlfaCharacters}
                defaultValue={nombreVisitante}
                onInputChange={onVisitInputChange}
                onAddErrors={onAddErrors}
                onDelErrors={onDelErrors}
                maxLength={100}
                requerido
              />
              <InputTextPrefab
                full
                id="identificacionVisitante"
                titulo="Identificacion visitante"
                expresion={formCheckAlfaNum}
                defaultValue={identificacionVisitante}
                onInputChange={onVisitInputChange}
                onAddErrors={onAddErrors}
                onDelErrors={onDelErrors}
                maxLength={20}
                requerido
              />
              <InputTextPrefab
                full
                id="placaVehiculo"
                titulo="Placa vehiculo"
                expresion={formCheckAlfaNum}
                defaultValue={placaVehiculo}
                onInputChange={onVisitInputChange}
                onAddErrors={onAddErrors}
                onDelErrors={onDelErrors}                
                maxLength={6}
              />
              <SelectPrefab
                full
                id="idVehiculos"
                titulo="Tipo de vehiculo"
                placeholder={"Seleccione un tipo de vehiculo"}
                defaultValue={idVehiculos}
                onInputChange={onVisitInputChange}
                onAddErrors={onAddErrors}
                onDelErrors={onDelErrors}
                options={vehicleOptions}
                disabled={isLoadingVehicleOptions}
                requerido
              />
              <Box sx={{ gridColumn: { xs: "span 1", md: "span 2" } }}>
                <InputTextPrefab
                  full
                  id="direccionVisita"
                  titulo="Direccion visita"
                  expresion={formCheckAlfaCharactersDirec}
                  defaultValue={direccionVisita}
                  onInputChange={onVisitInputChange}
                  onAddErrors={onAddErrors}
                  onDelErrors={onDelErrors}
                  maxLength={500}
                  requerido
                />
              </Box>
            </Box>
            <Box sx={styles.paperFilterContainer}>
              <Box sx={stylesGenerales.alignCenterComponents}>
                <ActionButton
                  id="btnGuardar"
                  text="Guardar"
                  color="success"
                  className="btn-preregistro-visit"
                  onClick={handleGuardar}
                  marginRight
                  style={{ height: "50px" }}
                  isLoading={
                    formMode === "new"
                      ? createRegistryMutation.isPending
                      : updateRegistroVisitaMutation.isPending
                  }
                />
                <ActionButton
                  id="btnCancelar"
                  text="Cancelar"
                  color="secondary"
                  className="btn-preregistro-visit btn-preregistro-visit-cancel"
                  onClick={handleCancelar}
                  marginRight
                  style={{ height: "50px" }}
                />
              </Box>
            </Box>
          </Box>
        )}
      </Paper>
    </Box>
  );
};
