export const stylesModal = {
  // Contenedor principal del modal
  modalContainer: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: { xs: "90%", sm: 500, md: 600 },
    bgcolor: "background.paper",
    borderRadius: 2,
    boxShadow: 24,
    display: "flex",
    flexDirection: "column",
    maxHeight: "90vh",
    overflow: "hidden",
  },

  // Header del modal
  headerContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #e0e0e0",
    p: 2,
    flexShrink: 0,
  },

  // Título del modal
  titleText: {
    variant: "h6",
    fontWeight: "bold",
    color: "#003865",
  },

  // Contenedor del body (formulario con scroll)
  formContainer: {
    component: "form",
    styles: {
      flexGrow: 1,
      overflowY: "auto",
      p: 2,
      display: "flex",
      flexDirection: "column",
    },
  },

  // Footer fijo
  footerContainer: {
    borderTop: "1px solid #e0e0e0",
    boxShadow: "0 -2px 6px rgba(0,0,0,0.05)",
    bgcolor: "white",
    display: "flex",
    justifyContent: "flex-end",
    gap: 1,
    p: 2,
    flexShrink: 0,
  },
};
