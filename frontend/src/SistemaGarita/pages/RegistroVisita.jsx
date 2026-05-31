import { Paper, Box, Typography } from "@mui/material";
import HowToRegOutlinedIcon from "@mui/icons-material/HowToRegOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import { SnackBarMessage } from "../../main/components/SnackBarMessage.jsx";
import { useStylesSXGenerales } from "../../main/stylesSX.js";
import { ActionButton } from "../../main/components/ActionButton.jsx";
import { useState, useContext, useEffect } from "react";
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
    onInputChange,
    onLoadForm,
    onResetForm,
  } = useForm(initialVisitForm);
  const stylesGenerales = useStylesSXGenerales();

  // Estilos locales del modulo (look de tarjeta).
  const cardPaper = {
    width: "100%",
    maxWidth: "760px",
    bgcolor: "#FFFFFF",
    borderRadius: "18px",
    p: { xs: 2.5, md: 4 },
    boxShadow: "0 10px 30px rgba(16,43,29,0.10)",
    border: "1px solid rgba(56,187,108,0.18)",
  };
  const iconBadge = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 56,
    height: 56,
    borderRadius: "50%",
    bgcolor: "rgba(56,187,108,0.12)",
    color: "#1F7A5B",
  };
  const sectionCard = {
    bgcolor: "#F6FBF8",
    border: "1px solid rgba(56,187,108,0.22)",
    borderRadius: "14px",
    p: { xs: 2, md: 3 },
    mt: 2,
  };
  const sectionHeader = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    mb: 2.5,
  };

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

  const vehicleOptions = (vehicleOptionsData || []).map((vehiculo) => ({
    value: String(vehiculo.idVehiculos),
    label: fixUTF8(vehiculo.descripcion),
  }));

  // La placa es obligatoria salvo que el tipo de vehiculo sea "Peaton".
  const selectedVehicleLabel =
    vehicleOptions.find((opcion) => opcion.value === idVehiculos)?.label || "";
  const isPeaton = selectedVehicleLabel.trim().toLowerCase().startsWith("peat");
  const placaRequerida = Boolean(idVehiculos) && !isPeaton;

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

  // Si el visitante es peaton, la placa no aplica: limpiamos cualquier error previo.
  useEffect(() => {
    if (isPeaton) {
      deleteModuleError("placaVehiculo");
    }
  }, [isPeaton]);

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

    if (!nombreVisitante || !idVehiculos || !direccionVisita) {
      setMessage({
        tipo: "error",
        message: "Campos vacios o incompletos",
      });
      setOpenMessage(true);
      return;
    }

    if (placaRequerida && !placaVehiculo) {
      setMessage({
        tipo: "error",
        message: "La placa es obligatoria para este tipo de vehiculo",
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
          placaVehiculo: isPeaton ? null : placaVehiculo || null,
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
          placaVehiculo: isPeaton ? null : placaVehiculo,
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
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        px: { xs: 1.5, md: 3 },
        py: { xs: 1, md: 2 },
      }}
    >
      <Paper elevation={3} sx={cardPaper}>
        {openMessage && (
          <SnackBarMessage
            open={openMessage}
            tipo={message.tipo}
            message={message.message}
            handleClose={() => setOpenMessage(false)}
          />
        )}

        {/* Encabezado */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
            mb: 3,
          }}
        >
          <Box sx={iconBadge}>
            <HowToRegOutlinedIcon sx={{ fontSize: 32 }} />
          </Box>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              color: "#1F3D2B",
              textAlign: "center",
              letterSpacing: "0.4px",
              fontSize: { xs: "1.5rem", sm: "1.7rem", md: "2rem" },
            }}
          >
            Registro de Visita
          </Typography>
          <Box
            sx={{ width: 64, height: 4, borderRadius: 2, bgcolor: "#38bb6c" }}
          />
        </Box>

        {showQrSection && (
          <Box sx={sectionCard}>
            <Box sx={sectionHeader}>
              <QrCode2OutlinedIcon sx={{ fontSize: 26, color: "#1F7A5B" }} />
              <Typography
                variant="h5"
                fontWeight={700}
                sx={{
                  color: "#2E5E4E",
                  fontSize: { xs: "1.05rem", sm: "1.2rem", md: "1.3rem" },
                }}
              >
                ¿La visita posee QR?
              </Typography>
            </Box>

            <Box sx={stylesGenerales.alignCenterComponents}>
              <InputTextPrefab
                defaultValue={codigoQR}
                maxLength={60}
                onInputChange={onInputChange}
                onAddErrors={onAddErrors}
                onDelErrors={onDelErrors}
                placeholder={"¿Cual es el codigo QR?"}
                id="codigoQR"
                titulo="Codigo QR"
                M
              />
            </Box>

            <Box sx={{ ...stylesGenerales.alignCenterComponents, mt: 2.5 }}>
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
        )}

        {showVisitForm && (
          <Box sx={sectionCard}>
            <Box sx={sectionHeader}>
              <BadgeOutlinedIcon sx={{ fontSize: 24, color: "#1F7A5B" }} />
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{
                  color: "#1F2937",
                  fontSize: { xs: "1rem", md: "1.15rem" },
                }}
              >
                Datos de la visita
              </Typography>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: "14px",
              }}
            >
              {formMode === "new" && (
                <Box sx={{ gridColumn: { xs: "span 1", md: "span 2" } }}>
                  <InputTextPrefab
                    full
                    id="codigoUnicoVecino"
                    titulo="Codigo unico del vecino"
                    expresion={formCheckAlfaNum}
                    defaultValue={codigoUnicoVecino}
                    onInputChange={onInputChange}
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
                onInputChange={onInputChange}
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
                onInputChange={onInputChange}
                onAddErrors={onAddErrors}
                onDelErrors={onDelErrors}
                maxLength={20}
                requerido
              />
              <SelectPrefab
                full
                id="idVehiculos"
                titulo="Tipo de vehiculo"
                placeholder={"Seleccione un tipo de vehiculo"}
                defaultValue={idVehiculos}
                onInputChange={onInputChange}
                onAddErrors={onAddErrors}
                onDelErrors={onDelErrors}
                options={vehicleOptions}
                disabled={isLoadingVehicleOptions}
                requerido
              />
              <InputTextPrefab
                full
                id="placaVehiculo"
                titulo={placaRequerida ? "Placa vehiculo" : "Placa vehiculo (opcional)"}
                expresion={formCheckAlfaNum}
                defaultValue={placaVehiculo}
                onInputChange={onInputChange}
                onAddErrors={onAddErrors}
                onDelErrors={onDelErrors}
                maxLength={10}
                disabled={isPeaton}
                requerido={placaRequerida}
              />
              <Box sx={{ gridColumn: { xs: "span 1", md: "span 2" } }}>
                <InputTextPrefab
                  full
                  id="direccionVisita"
                  titulo="Direccion visita"
                  expresion={formCheckAlfaCharactersDirec}
                  defaultValue={direccionVisita}
                  onInputChange={onInputChange}
                  onAddErrors={onAddErrors}
                  onDelErrors={onDelErrors}
                  maxLength={500}
                  requerido
                />
              </Box>
            </Box>

            <Box sx={{ ...stylesGenerales.alignCenterComponents, mt: 3 }}>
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
        )}
      </Paper>
    </Box>
  );
};
