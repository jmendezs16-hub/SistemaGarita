import {
  FormControl,
  FormHelperText,
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { useState } from "react";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useStylesSXGenerales } from "../stylesSX";
import PropTypes from "prop-types";

const limpiaEspacios = (cadena) => {
  if (typeof cadena !== "string") {
    return cadena;
  }
  return cadena.trimStart();
};

export const InputPasswordPrefab = ({
  L,
  M,
  S,
  XXS,
  placeholder,
  id,
  defaultValue,
  titulo,
  onInputChange,
  onAddErrors,
  onDelErrors,
  expresion = () => "",
  maxLength = 300,
  disabled = false,
  full,
  requerido,
  errorText = "",
}) => {
  const [error, setError] = useState("");
  const [showPassword, setshowPassword] = useState(false);
  const displayError = errorText || error;

  const styles = useStylesSXGenerales();

  const onFieldChange = (e) => {
    verificaError(e.target.value, e);

    onInputChange(e);
  };

  const verificaError = (dato, e) => {
    let result = "";
    if (dato != "") {
      result = expresion(dato);
    }

    if (e.target.value.length > maxLength) {
      result = "Longitud mayor a " + `${maxLength}`;
    }

    if (result !== "") {
      setError(result);
      onAddErrors(e.target.name);
      return;
    }
    if (requerido && dato == "") {
      setError("Campo Requerido");
      onAddErrors(e.target.name);
      return;
    }
    setError("");
    onDelErrors(e.target.name);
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
        locale="es"
        sx={{
          ...(displayError
            ? styles.components.inputs.styleError
            : styles.components.inputs.styleInput),
          width: "100%",
        }}
        name={id}
        id={id}
        value={limpiaEspacios(defaultValue)}
        type={showPassword ? "text" : "password"}
        disabled={disabled}
        onChange={(e) => onFieldChange(e)}
        onBlur={(e) => onFieldChange(e)}
        autoComplete="off"
        placeholder={placeholder}
        InputProps={{
          sx: { ...styles.components.inputs.styleInput },
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                type="button"
                onClick={() => setshowPassword((prev) => !prev)}
                edge="end"
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
              >
                {showPassword ? (
                  <Visibility style={{ fontSize: 24 }} />
                ) : (
                  <VisibilityOff style={{ fontSize: 24 }} />
                )}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      {displayError && (
        <FormHelperText className="input-helperText">{displayError}</FormHelperText>
      )}
    </FormControl>
  );
};

InputPasswordPrefab.propTypes = {
  L: PropTypes.bool,
  M: PropTypes.bool,
  S: PropTypes.bool,
  XXS: PropTypes.bool,
  placeholder: PropTypes.string,
  id: PropTypes.string.isRequired,
  defaultValue: PropTypes.string,
  titulo: PropTypes.string,
  onInputChange: PropTypes.func,
  onAddErrors: PropTypes.func,
  onDelErrors: PropTypes.func,
  expresion: PropTypes.func,
  maxLength: PropTypes.number,
  disabled: PropTypes.bool,
  full: PropTypes.bool,
  requerido: PropTypes.bool,
  errorText: PropTypes.string,
};
