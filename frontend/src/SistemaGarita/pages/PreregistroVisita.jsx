import { Paper, Box, Typography, CircularProgress, Card, CardContent, IconButton } from "@mui/material";
import { AlertPrefab } from "../../main/components/AlertPrefab.jsx";
import { SnackBarMessage } from "../../main/components/SnackBarMessage.jsx";
import { useStylesTableSX } from "../../main/stylesTableSX.js";
import { useStylesSXGenerales, useStylesCarruselVisitas } from "../../main/stylesSX.js";
import { ActionButton } from "../../main/components/ActionButton.jsx";
import { useState, useContext, useRef } from "react";
import { useRegistroVisitaActivo } from "../../hooks/useRegistroActivoQuery.js";
import { useAllVisitasVecino } from "../../hooks/useAllVisitasVecinoQuery.js";
import { useCreatePreregistry } from "../../hooks/useCreatePreregistry.js";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { AuthContext } from "../../auth/context/AuthContext.jsx";

export const PreregistroVisita = () => {
  const { user } = useContext(AuthContext);
  const userCode = Number.parseInt(user.name, 10);
  const styles = useStylesTableSX();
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

  const [openMessage, setOpenMessage] = useState(false);
  const [message, setMessage] = useState({
    tipo: "success",
    message: "0",
  });
  const [isLoadingPreregistry, setisLoadingPreregistry] = useState(false);
  const [selectedIdDatosVisita, setSelectedIdDatosVisita] = useState(undefined);
  const scrollCarouselRef = useRef(null);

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
      await mutationCreatePreregistry.mutateAsync({
        usercode: user.name,
        idDatosVisita: selectedIdDatosVisita,
      });

      setMessage({
        tipo: "success",
        message: `Registro de visita creado exitosamente`,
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

  return (
    <Box>
      {isLoadingRegistroActivo && isLoadingAllVisitasVecino ? (
        <CircularProgress />
      ) : (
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
            Preregistro de Visita
          </Typography>
          {dataRegistroActivo?.existRegistry ? (
            <AlertPrefab
              type="warning"
              mensaje={dataRegistroActivo?.datosVisita?.nombreVisitante
              ? `Esperando la visita de ${dataRegistroActivo.datosVisita.nombreVisitante}!`
              : "Esperando la llegada de tu visita!"}
            ></AlertPrefab>
          ) : (
            <>
              {/* Muestra mensaje de error */}
              {openMessage && (
                <SnackBarMessage
                  open={openMessage}
                  tipo={message.tipo}
                  message={message.message}
                  handleClose={() => setOpenMessage(false)}
                />
              )}                

              {/* Carrusel de visitas históricas */}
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
                  ¿Te visita alguien conocido? (Últimos 2 meses)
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
                      <Typography sx={{ color: "#809BB2", padding: "16px" }}>
                        No hay visitantes recurrentes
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
              <Box sx={styles.paperFilterContainer}>
                {!isLoadingPreregistry && (
                  <Box sx={stylesGenerales.alignCenterComponents}>
                    <ActionButton
                      id="btnCreaPreregistro"
                      icon={UploadFileIcon}
                      text="¡Crear preregistro!"
                      color="secondary"
                      className="btn-preregistro-visit"
                      onClick={creaPreregistro}
                      marginRight
                      style={{ height: "50px" }}
                      isLoading={isLoadingPreregistry}
                    />
                  </Box>
                )}            
              </Box>          
            </>
          )}
        </Paper>
      )}
    </Box>
  );
};
