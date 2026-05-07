import { FormControl, FormHelperText, TextField } from "@mui/material";
import { useState } from "react";
import { useStylesSXGenerales } from "../stylesSX";
import PropTypes from "prop-types";

export const DatePrefab = ({
  L,
  M,
  S,
  XXS,
  id,
  defaultValue = "",
  titulo,
  onInputChange,
  onErrors,
  disabled = false,
  full,
  requerido,
  includeTime = false,
}) => {
  const [error, setError] = useState("");

  const styles = useStylesSXGenerales();

  const onFieldChange = (e) => {
    verificaError(e.target.value, e);
    onInputChange(e);
  };

  const verificaError = (dato, e) => {
    if (requerido === true && (dato === "" || dato === null)) {
      setError("Campo Requerido");
      onErrors(e.target.name, true);
    } else {
      setError("");
      onErrors(e.target.name, false);
    }
  };

  // Calcula el tamaño para el botón según las props recibidas
  const calculateStyleWidth = () => {
    if (full) {
      return {
        md: "100%",
        sm: "100%",
        xs: "100%",
      };
    } else if (L) {
      return styles.components.inputs.largoUI;
    } else if (M) {
      return styles.components.inputs.medioUI;
    } else if (S) {
      return styles.components.inputs.pequeñoUI;
    } else if (XXS) {
      return styles.components.inputs.hipUI;
    } else {
      return styles.components.inputs.xpequeñoUI;
    }
  };

  return (
    <FormControl
      sx={{
        ...(full ? {} : styles.components.inputs.styleFields),
        width: calculateStyleWidth(),
      }}
      variant="outlined"
    >
      <FormHelperText sx={{ ...styles.components.inputs.styleLabel }}>
        {titulo}
      </FormHelperText>

      <TextField
        InputProps={{ sx: { ...styles.components.inputs.styleInput } }}
        sx={{
          ...(error
            ? styles.components.inputs.styleError
            : styles.components.inputs.styleInput),
          width: "100%",
        }}
        name={id}
        id={id}
        value={defaultValue}
        type={includeTime ? "datetime-local" : "date"}
        disabled={disabled}
        onChange={(e) => onFieldChange(e)}
        onBlur={(e) => onFieldChange(e)}
      />

      {error && (
        <FormHelperText className="input-helperText"> {error} </FormHelperText>
      )}
    </FormControl>
  );
};

DatePrefab.propTypes = {
  titulo: PropTypes.string.isRequired,
  id: PropTypes.string.isRequired,
  defaultValue: PropTypes.string.isRequired,
  onInputChange: PropTypes.func.isRequired,
  onErrors: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  includeTime: PropTypes.bool,
  requerido: PropTypes.bool,
  full: PropTypes.bool,
  L: PropTypes.bool,
  M: PropTypes.bool,
  S: PropTypes.bool,
  XXS: PropTypes.bool,
};
