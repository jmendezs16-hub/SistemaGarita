import { Box, FormHelperText, Button } from "@mui/material";
import CircularProgress from "@mui/material/CircularProgress";
import { useStylesSXGenerales } from "../stylesSX";
import PropTypes from "prop-types";

export const ButtonSubmitPrefab = ({
  titulo,
  onSubmit,
  submitResponse,
  isLoading,
  full,
  L,
  M,
  S,
  XXS,
}) => {
  const styles = useStylesSXGenerales();

  // Calcula el tamaño para el botón según las props recibidas
  const calculateStyleWidth = () => {
    if (full) {
      return {
        md: "100%",
        sm: "100%",
        xs: "100%",
      };
    } else if (L) {
      return styles.components.buttons.largoUI;
    } else if (M) {
      return styles.components.buttons.medioUI;
    } else if (S) {
      return styles.components.buttons.pequeñoUI;
    } else if (XXS) {
      return styles.components.buttons.hipUI;
    } else {
      return styles.components.buttons.xpequeñoUI;
    }
  };

  return (
    <Box
      sx={{
        ...(full
          ? styles.components.buttons.fullParams
          : styles.components.buttons.notFullParams),
        width: calculateStyleWidth(),
      }}
    >
      <Button
        fullWidth
        className="btnPrimary-iteracion"
        onClick={onSubmit}
        disabled={isLoading}
      >
        {isLoading ? <CircularProgress size={40} /> : titulo}
      </Button>
      {submitResponse != "" && (
        <FormHelperText className="input-helperText">
          {submitResponse}
        </FormHelperText>
      )}
    </Box>
  );
};

ButtonSubmitPrefab.propTypes = {
  titulo: PropTypes.string,
  onSubmit: PropTypes.func,
  submitResponse: PropTypes.any,
  isLoading: PropTypes.bool,
  full: PropTypes.bool,
  L: PropTypes.bool,
  M: PropTypes.bool,
  S: PropTypes.bool,
  XXS: PropTypes.bool,
};
