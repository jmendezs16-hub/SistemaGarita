const useStylesSXGenerales = () => {
  return {
    // COMPONENTS INPUTS PREFABS
    components: {
      buttons: {
        largoUI: {
          md: "95%",
          sm: "95%",
          xs: "95%",
        },
        medioUI: {
          md: "46.2%",
          sm: "95%",
          xs: "95%",
        },
        pequeñoUI: {
          md: "30%",
          sm: "95%",
          xs: "95%",
        },
        xpequeñoUI: {
          md: "21.9%",
          sm: "95%",
          xs: "95%",
        },
        hipUI: {
          md: "17%",
          sm: "100%",
          xs: "100%",
        },
        notFullParams: {
          marginLeft: "2.5%",
          alignItems: "center",
          display: "flex",
          marginTop: "1%",
        },
        fullParams: {
          marginBottom: "2%",
          marginTop: "2%",
        },
      },
      inputs: {
        styleFields: {
          marginLeft: "2.5%",
          marginBottom: "1%",
          color: "#4F5151",
        },
        styleInput: {
          background: "#FDFDFD",
          borderRadius: 2,
          fontFamily: "Open Sans",
          fontWeight: 400,
          fontSize: 16,
          lineHeight: "22px",
          color: "#4F5151",
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#2E7D32",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#2E7D32",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#809BB2",
          },
          "& input::placeholder": {
            fontSize: {
              md: 15,
              sm: 10,
              xs: 8,
            },
            color: "#4F5151",
          },
        },
        styleError: {
          background: "#FDFDFD",
          borderRadius: 2,
          fontFamily: "Open Sans",
          fontWeight: 400,
          fontSize: {
            md: 16,
            sm: 12,
            xs: 10,
          },
          lineHeight: "22px",
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#D32F2F",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#D32F2F",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#D32F2F",
          },
          "& input::placeholder": {
            fontSize: {
              md: 14,
              sm: 11,
              xs: 10,
            },
            fontFamily: "Open Sans",
            fontWeight: 100,
            opacity: 5,
          },
        },
        styleLabel: {
          fontFamily: "Open Sans",
          fontWeight: 700,
          fontSize: {
            md: 14,
            sm: 11,
            xs: 10,
          },
          lineHeight: "19px",
          color: "#1F3D2B",
          marginBottom: "6px",
          marginLeft: 0,
        },
        fullWidthW: {
          md: "100%",
          sm: "100%",
          xs: "100%",
        },
        largoUI: {
          md: "95%",
          sm: "95%",
          xs: "95%",
        },
        medioUI: {
          md: "46.2%",
          sm: "95%",
          xs: "95%",
        },
        pequeñoUI: {
          md: "30%",
          sm: "95%",
          xs: "95%",
        },
        xpequeñoUI: {
          md: "21.9%",
          sm: "95%",
          xs: "95%",
        },
        hipUI: {
          md: "17%",
          sm: "100%",
          xs: "100%",
        },
      },
    },
    // LAYOUTS
    alignCenterComponents: {
      alignItems: "center",
      display: "flex",
      justifyContent: "center",
      gap: "8px",
    },
    alignCenterRightComponents: {
      alignItems: "center",
      display: "flex",
      justifyContent: "flex-end",
      gap: "8px",
    },
  };
};

const useStylesCarruselVisitas = () => {
  return {
    // CARRUSEL DE VISITAS
    carouselContainer: {
      display: "flex",
      gap: "12px",
      alignItems: "flex-start",
    },
    carouselScrollBox: {
      display: "flex",
      gap: "12px",
      overflowX: "auto",
      scrollBehavior: "smooth",
      flex: 1,
      paddingRight: "8px",
      "&::-webkit-scrollbar": {
        height: "6px",
      },
      "&::-webkit-scrollbar-track": {
        background: "#f1f1f1",
        borderRadius: "10px",
      },
      "&::-webkit-scrollbar-thumb": {
        background: "#2E7D32",
        borderRadius: "10px",
        "&:hover": {
          background: "#1B5E20",
        },
      },
    },
    carouselNavigationButton: {
      minWidth: "40px",
      height: "40px",
      color: "#1F7A5B",
      border: "1px solid rgba(46,125,50,0.35)",
      borderRadius: "8px",
      "&:hover": {
        backgroundColor: "#e8f5e9",
        borderColor: "#2E7D32",
      },
    },
    carouselNavigationContainer: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      justifyContent: "center",
      alignSelf: "stretch",
    },
    visitCardNew: {
      minWidth: "200px",
      height: "180px",
      padding: "16px",
      borderRadius: "12px",
      background: "linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)",
      border: "2px dashed rgba(46, 125, 50, 0.45)",
      display: "flex",
      flexDirection: "column",
      position: "relative",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.3s ease",
      "&:hover": {
        transform: "translateY(-4px)",
        boxShadow: "0 8px 16px rgba(46, 125, 50, 0.15)",
        borderColor: "rgba(27, 94, 32, 0.65)",
      },
    },
    visitCardNewSelected: {
      background: "#F1F8F6",
      border: "2px solid #2E7D32",
      boxShadow: "0 4px 12px rgba(46, 125, 50, 0.2)",
    },
    visitCardNewText: {
      fontWeight: 700,
      fontSize: "18px",
      color: "#2E7D32",
      textAlign: "center",
      marginTop: "12px",
      fontFamily: "Open Sans",
    },
    visitCard: {
      minWidth: "200px",
      height: "180px",
      borderRadius: "12px",
      background: "#FDFDFD",
      border: "1px solid rgba(56,187,108,0.20)",
      boxShadow: "0 2px 8px rgba(16, 43, 29, 0.08)",
      transition: "all 0.3s ease",
      display: "flex",
      flexDirection: "column",
      position: "relative",
      cursor: "pointer",
      "&:hover": {
        transform: "translateY(-4px)",
        boxShadow: "0 8px 16px rgba(46, 125, 50, 0.16)",
        borderColor: "rgba(46,125,50,0.45)",
      },
    },
    visitCardSelected: {
      background: "#F1F8F6",
      borderLeft: "4px solid #2E7D32",
      boxShadow: "0 4px 12px rgba(46, 125, 50, 0.2)",
    },
    selectorCircle: (isSelected) => ({
      position: "absolute",
      top: "12px",
      right: "12px",
      width: "20px",
      height: "20px",
      borderRadius: "50%",
      border: isSelected ? "2px solid #2E7D32" : "2px solid #9CC5B0",
      background: isSelected ? "#2E7D32" : "#FFFFFF",
      transition: "all 0.2s ease",
      cursor: "pointer",
    }),
    visitCardContent: {
      padding: "12px",
      flex: 1,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      "&:last-child": {
        paddingBottom: "12px",
      },
    },
    visitCardTitle: {
      fontWeight: 700,
      fontSize: "14px",
      color: "#1F3D2B",
      marginBottom: "12px",
      wordBreak: "break-word",
      fontFamily: "Open Sans",
    },
    visitCardLabel: {
      fontWeight: 700,
      fontSize: "11px",
      color: "#1F7A5B",
      textTransform: "uppercase",
      letterSpacing: "0.4px",
      marginBottom: "4px",
      fontFamily: "Open Sans",
    },
    visitCardValue: {
      fontSize: "13px",
      fontWeight: 600,
      color: "#1F3D2B",
      marginBottom: "12px",
      fontFamily: "Open Sans",
    },
  };
};

const useStylesSXLogin = () => {
  return {
    bannerLogin: {
      height: "100%",
      width: "auto",
      objectFit: "cover",
      display: "block",
    },
  };
};

const useStylesSXDashboard = () => {
  return {
    logoutContainer: {
      marginTop: "auto",
      padding: "15px 10px",
      borderTop: "1px solid rgba(255, 255, 255, 0.1)",
    },

    logoutButton: {
      color: "#ffffffff",
      borderColor: "#ffffffff",
      textTransform: "none",
      fontWeight: "500",
      "&:hover": {
        borderColor: "#ffffffff",
        backgroundColor: "rgba(211, 47, 47, 0.05)",
      },
    },

    logoutIconButton: {
      color: "#ffffffff",
      width: "100%",
      "&:hover": {
        backgroundColor: "rgba(211, 47, 47, 0.1)",
      },
    },

    logoutIcon: {
      fontSize: "22px",
    },
  };
};

export {
  useStylesSXGenerales,
  useStylesCarruselVisitas,
  useStylesSXLogin,
  useStylesSXDashboard,
};
