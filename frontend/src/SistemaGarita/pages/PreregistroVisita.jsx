import { Paper, Box, Typography, CircularProgress, Card, CardContent, IconButton } from "@mui/material";
import { SnackBarMessage } from "../../main/components/SnackBarMessage.jsx";
import { useStylesSXGenerales, useStylesCarruselVisitas } from "../../main/stylesSX.js";
import { ActionButton } from "../../main/components/ActionButton.jsx";
import { useState, useContext, useRef } from "react";
import { useRegistroVisitaActivo } from "../../hooks/useRegistroActivoQuery.js";
import { useAllVisitasVecino } from "../../hooks/useAllVisitasVecinoQuery.js";
import { useCreatePreregistry } from "../../hooks/useCreatePreregistry.js";
import { useCancelPreregistry } from "../../hooks/useCancelPreregistry.js";
import { QRCodeCanvas } from "qrcode.react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DownloadIcon from "@mui/icons-material/Download";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HowToRegOutlinedIcon from "@mui/icons-material/HowToRegOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import HourglassTopOutlinedIcon from "@mui/icons-material/HourglassTopOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import { AuthContext } from "../../auth/context/AuthContext.jsx";

export const PreregistroVisita = () => {
  const { user } = useContext(AuthContext);
  const userCode = Number.parseInt(user.name, 10);
  const stylesGenerales = useStylesSXGenerales();
  const stylesCarrusel = useStylesCarruselVisitas();
  const {
    data: dataRegistroActivo,
    isLoading: isLoadingRegistroActivo,
    refetch: refetchRegistroVisitaActiva,
  } = useRegistroVisitaActivo(userCode);
  const { data: dataAllVisitasVecino, isLoading: isLoadingAllVisitasVecino } =
    useAllVisitasVecino(userCode);
  const mutationCreatePreregistry = useCreatePreregistry();
  const mutationCancelPreregistry = useCancelPreregistry();

  const [openMessage, setOpenMessage] = useState(false);
  const [message, setMessage] = useState({
    tipo: "success",
    message: "0",
  });
  const [isLoadingPreregistry, setisLoadingPreregistry] = useState(false);
  const [selectedIdDatosVisita, setSelectedIdDatosVisita] = useState(undefined);
  const [qrResult, setQrResult] = useState(null);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const scrollCarouselRef = useRef(null);
  const qrCanvasRef = useRef(null);

  // Banner de visita activa: distingue "esperando llegada" (Pendiente=1) de "en curso" (En curso=2).
  const activeVisit = dataRegistroActivo?.datosVisita;
  const visitaEnCurso = activeVisit?.idEstadoVisita === 2;
  const bannerTitulo = visitaEnCurso ? "Visita en curso" : "Esperando tu visita";
  const bannerMensaje = visitaEnCurso
    ? activeVisit?.nombreVisitante
      ? `¡${activeVisit.nombreVisitante} ya ingresó! Tu visita está en curso.`
      : "¡Tu visita ya ingresó y está en curso!"
    : activeVisit?.nombreVisitante
      ? `Esperando la llegada de ${activeVisit.nombreVisitante}.`
      : "Aún no llega tu visita preregistrada.";

  // Estilos locales (look de tarjeta, consistente con la vista del QR).
  const pageWrap = {
    display: "flex",
    justifyContent: "center",
    px: { xs: 1.5, md: 3 },
    py: { xs: 2, md: 3 },
  };
  const qrCard = {
    width: "100%",
    maxWidth: "560px",
    bgcolor: "#FFFFFF",
    borderRadius: "18px",
    p: { xs: 2.5, md: 4 },
    boxShadow: "0 10px 30px rgba(16,43,29,0.10)",
    border: "1px solid rgba(56,187,108,0.18)",
  };
  const mainCard = { ...qrCard, maxWidth: "860px" };
  const qrImageWrap = {
    p: 1.5,
    bgcolor: "#FFFFFF",
    border: "1px solid rgba(18,59,47,0.15)",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    lineHeight: 0,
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
  const sectionHeader = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    mb: 2.5,
  };
  const banner = {
    display: "flex",
    alignItems: "center",
    gap: 2,
    p: { xs: 2, md: 2.5 },
    borderRadius: "14px",
    border: visitaEnCurso
      ? "1px solid rgba(46,125,50,0.35)"
      : "1px solid rgba(216,158,46,0.45)",
    background: visitaEnCurso
      ? "linear-gradient(135deg, rgba(56,187,108,0.16), rgba(46,125,50,0.08))"
      : "linear-gradient(135deg, rgba(255,193,7,0.18), rgba(255,152,0,0.07))",
  };
  const bannerIcon = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 48,
    height: 48,
    flexShrink: 0,
    borderRadius: "50%",
    color: "#FFFFFF",
    bgcolor: visitaEnCurso ? "#2E7D32" : "#E0991A",
  };

  const handleVisitaSelect = (idDatosVisita) => {
    setSelectedIdDatosVisita(idDatosVisita);
  };

  const creaPreregistro = async (e) => {
    setOpenMessage(false);
    setisLoadingPreregistry(true);

    if (selectedIdDatosVisita === undefined) {
      setMessage({
        tipo: "error",
        message: "No tiene seleccionada una opción",
      });
      setOpenMessage(true);
      setisLoadingPreregistry(false);
      return;
    }

    e.preventDefault();

    try {
      const data = await mutationCreatePreregistry.mutateAsync({
        usercode: user.name,
        idDatosVisita: selectedIdDatosVisita,
      });

      setMessage({
        tipo: "success",
        message: "Preregistro de visita creado exitosamente",
      });
      // Mostramos el QR generado por el backend.
      setQrResult({
        dataQr: data?.dataQr ?? "",
        qrImageUrl: data?.qrImageUrl ?? "",
      });
      await refetchRegistroVisitaActiva();
    } catch (error) {
      setMessage({
        tipo: "error",
        message: ` Error: ${error.response.data.detail || error.message}`,
      });
    } finally {
      setOpenMessage(true);
      setisLoadingPreregistry(false);
    }
  };

  const handleRegresarQR = () => {
    setQrResult(null);
    setSelectedIdDatosVisita(undefined);
  };

  const handleCancelarPreregistro = async () => {
    if (!activeVisit?.idRegistroVisita) return;
    setOpenMessage(false);
    try {
      await mutationCancelPreregistry.mutateAsync({
        usercode: user.name,
        idRegistroVisita: activeVisit.idRegistroVisita,
      });
      setConfirmingCancel(false);
      setMessage({
        tipo: "success",
        message: "Preregistro cancelado. El código QR ya no es válido.",
      });
      setOpenMessage(true);
      await refetchRegistroVisitaActiva();
    } catch (error) {
      setMessage({
        tipo: "error",
        message: `Error: ${
          error?.response?.data?.detail || error.message
        }`,
      });
      setOpenMessage(true);
    }
  };

  const handleDescargarQR = () => {
    // El QR se genera localmente (canvas), no depende de servicios externos.
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `QR-${qrResult?.dataQr || "visita"}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Funciones para el carrusel de visitas
  const scrollCarousel = (direction) => {
    const element = scrollCarouselRef.current;
    if (element) {
      const scrollAmount = 220; // ancho de la tarjeta + gap
      if (direction === "left") {
        element.scrollBy({ left: -scrollAmount, behavior: "smooth" });
      } else {
        element.scrollBy({ left: scrollAmount, behavior: "smooth" });
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  const visitasData = dataAllVisitasVecino?.visits || [];

  // Vista del QR generado (tras crear el preregistro).
  if (qrResult) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          px: { xs: 1.5, md: 3 },
          py: { xs: 2, md: 3 },
        }}
      >
        <Paper elevation={3} sx={qrCard}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 48, color: "#2E7D32" }} />
            <Typography
              variant="h5"
              fontWeight={800}
              sx={{
                color: "#1F3D2B",
                textAlign: "center",
                fontSize: { xs: "1.3rem", md: "1.5rem" },
              }}
            >
              ¡Preregistro creado!
            </Typography>
            <Typography
              sx={{ color: "#4A6B5A", textAlign: "center", fontSize: "0.95rem" }}
            >
              Muestra este código QR en la garita o compártelo con tu visita.
            </Typography>

            <Box sx={qrImageWrap}>
              <QRCodeCanvas
                value={qrResult.dataQr || " "}
                size={240}
                level="M"
                marginSize={2}
                ref={qrCanvasRef}
                aria-label="Código QR de la visita"
              />
            </Box>

            <Typography
              sx={{
                fontFamily: 'Consolas, "Courier New", monospace',
                fontSize: "0.85rem",
                color: "#173828",
                bgcolor: "rgba(56,187,108,0.10)",
                px: 1.5,
                py: 0.5,
                borderRadius: 1,
                wordBreak: "break-all",
                textAlign: "center",
              }}
            >
              {qrResult.dataQr}
            </Typography>

            <Box
              sx={{
                ...stylesGenerales.alignCenterComponents,
                mt: 1,
                flexWrap: "wrap",
              }}
            >
              <ActionButton
                id="btnRegresarQR"
                icon={ChevronLeftIcon}
                text="Regresar"
                color="secondary"
                className="btn-preregistro-visit btn-preregistro-visit-cancel"
                onClick={handleRegresarQR}
                marginRight
                style={{ height: "50px" }}
              />
              <ActionButton
                id="btnDescargarQR"
                icon={DownloadIcon}
                text="Descargar QR"
                color="success"
                className="btn-preregistro-visit"
                onClick={handleDescargarQR}
                marginRight
                style={{ height: "50px" }}
              />
            </Box>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={pageWrap}>
      {isLoadingRegistroActivo && isLoadingAllVisitasVecino ? (
        <CircularProgress />
      ) : (
        <Paper elevation={3} sx={mainCard}>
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
              Preregistro de Visita
            </Typography>
            <Box
              sx={{ width: 64, height: 4, borderRadius: 2, bgcolor: "#38bb6c" }}
            />
          </Box>

          {/* Mensajes de exito/error (visible en cualquier estado) */}
          {openMessage && (
            <SnackBarMessage
              open={openMessage}
              tipo={message.tipo}
              message={message.message}
              handleClose={() => setOpenMessage(false)}
            />
          )}

          {dataRegistroActivo?.existRegistry ? (
            <>
              <Box sx={banner}>
                <Box sx={bannerIcon}>
                  {visitaEnCurso ? (
                    <CheckCircleOutlineIcon sx={{ fontSize: 28 }} />
                  ) : (
                    <HourglassTopOutlinedIcon sx={{ fontSize: 28 }} />
                  )}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontWeight: 800,
                      color: "#1F3D2B",
                      fontSize: "1.05rem",
                      lineHeight: 1.2,
                    }}
                  >
                    {bannerTitulo}
                  </Typography>
                  <Typography
                    sx={{ color: "#3C5A4B", fontSize: "0.92rem", mt: 0.5 }}
                  >
                    {bannerMensaje}
                  </Typography>
                </Box>
              </Box>

              {/* Cancelar preregistro: solo si aun esta Pendiente (no ha llegado) */}
              {!visitaEnCurso && (
                <Box
                  sx={{
                    mt: 2.5,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1.5,
                  }}
                >
                  {confirmingCancel ? (
                    <>
                      <Typography
                        sx={{
                          color: "#9A3B2E",
                          fontSize: "0.9rem",
                          textAlign: "center",
                        }}
                      >
                        ¿Seguro que deseas cancelar? El código QR dejará de
                        funcionar.
                      </Typography>
                      <Box
                        sx={{
                          ...stylesGenerales.alignCenterComponents,
                          flexWrap: "wrap",
                        }}
                      >
                        <ActionButton
                          id="btnConfirmCancel"
                          text="Sí, cancelar"
                          color="danger"
                          className="btn-preregistro-visit"
                          onClick={handleCancelarPreregistro}
                          marginRight
                          style={{ height: "46px" }}
                          isLoading={mutationCancelPreregistry.isPending}
                        />
                        <ActionButton
                          id="btnKeepPrereg"
                          text="No, mantener"
                          color="secondary"
                          className="btn-preregistro-visit btn-preregistro-visit-cancel"
                          onClick={() => setConfirmingCancel(false)}
                          marginRight
                          style={{ height: "46px" }}
                        />
                      </Box>
                    </>
                  ) : (
                    <ActionButton
                      id="btnCancelarPrereg"
                      icon={CancelOutlinedIcon}
                      text="Cancelar preregistro"
                      color="danger"
                      className="btn-preregistro-visit btn-preregistro-visit-cancel"
                      onClick={() => setConfirmingCancel(true)}
                      marginRight
                      style={{ height: "46px" }}
                    />
                  )}
                </Box>
              )}
            </>
          ) : (
            <>
              {/* Sección de visitas previas */}
              <Box sx={{ mt: 1 }}>
                <Box sx={sectionHeader}>
                  <GroupsOutlinedIcon sx={{ fontSize: 26, color: "#1F7A5B" }} />
                  <Typography
                    variant="h5"
                    fontWeight={700}
                    sx={{
                      color: "#2E5E4E",
                      fontSize: { xs: "1.05rem", sm: "1.2rem", md: "1.3rem" },
                    }}
                  >
                    ¿Te visita alguien conocido?
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    textAlign: "center",
                    color: "#6B8F7D",
                    fontSize: "0.9rem",
                    mb: 3,
                  }}
                >
                  Elige un visitante frecuente de los últimos 2 meses o registra
                  una visita nueva.
                </Typography>

                <Box sx={stylesCarrusel.carouselContainer}>
                  {/* Tarjeta Nueva Visita - NO afectada por scroll */}
                  <Card
                    sx={{
                      ...stylesCarrusel.visitCardNew,
                      ...(selectedIdDatosVisita === 0 && stylesCarrusel.visitCardNewSelected),
                    }}
                    onClick={() => handleVisitaSelect(0)}
                  >
                    <Box sx={stylesCarrusel.selectorCircle(selectedIdDatosVisita === 0)} />
                    <Typography variant="h4" sx={{ color: "#2E7D32", marginBottom: "8px", fontWeight: 700 }}>
                      +
                    </Typography>
                    <Typography sx={stylesCarrusel.visitCardNewText}>
                      Nueva Visita
                    </Typography>
                  </Card>

                  {/* Carrusel desplazable */}
                  <Box sx={stylesCarrusel.carouselScrollBox} ref={scrollCarouselRef}>
                    {visitasData && visitasData.length > 0 ? (
                      visitasData.map((visita) => (
                        <Card 
                          key={visita.idDatosVisita} 
                          sx={{
                            ...stylesCarrusel.visitCard,
                            ...(selectedIdDatosVisita === visita.idDatosVisita && stylesCarrusel.visitCardSelected)
                          }}
                          onClick={() => handleVisitaSelect(visita.idDatosVisita)}
                        >
                          {/* Círculo selector en esquina superior derecha */}
                          <Box sx={stylesCarrusel.selectorCircle(selectedIdDatosVisita === visita.idDatosVisita)} />

                          <CardContent sx={stylesCarrusel.visitCardContent}>
                            <div>
                              <Typography sx={stylesCarrusel.visitCardLabel}>
                                Visitante
                              </Typography>
                              <Typography sx={stylesCarrusel.visitCardValue}>
                                {visita.nombreVisitante || "Sin nombre"}
                              </Typography>
                            </div>

                            <div>
                              <Typography sx={stylesCarrusel.visitCardLabel}>
                                Registrado
                              </Typography>
                              <Typography sx={stylesCarrusel.visitCardValue}>
                                {formatDate(visita.fechaCreacion)}
                              </Typography>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <Typography
                        sx={{
                          color: "#6B8F7D",
                          padding: "16px",
                          fontStyle: "italic",
                        }}
                      >
                        Aún no tienes visitantes frecuentes registrados.
                      </Typography>
                    )}
                  </Box>

                  {/* Botones de navegación */}
                  <Box sx={stylesCarrusel.carouselNavigationContainer}>
                    <IconButton
                      onClick={() => scrollCarousel("left")}
                      sx={stylesCarrusel.carouselNavigationButton}
                      size="small"
                    >
                      <ChevronLeftIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => scrollCarousel("right")}
                      sx={stylesCarrusel.carouselNavigationButton}
                      size="small"
                    >
                      <ChevronRightIcon />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
              <Box sx={{ ...stylesGenerales.alignCenterComponents, mt: 3 }}>
                <ActionButton
                  id="btnCreaPreregistro"
                  icon={QrCode2OutlinedIcon}
                  text="Crear preregistro y generar QR"
                  color="success"
                  className="btn-preregistro-visit"
                  onClick={creaPreregistro}
                  marginRight
                  style={{ height: "50px" }}
                  isLoading={isLoadingPreregistry}
                />
              </Box>
            </>
          )}
        </Paper>
      )}
    </Box>
  );
};
