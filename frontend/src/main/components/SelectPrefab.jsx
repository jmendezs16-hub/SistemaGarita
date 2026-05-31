import { FormControl, FormHelperText, MenuItem, Select } from "@mui/material";
import { useState } from "react";
import { useStylesSXGenerales } from "../stylesSX";
import PropTypes from "prop-types";

export const SelectPrefab = ({
  L,
  M,
  S,
  XXS,
  id,
  defaultValue = "",
  titulo,
  onInputChange,
  onAddErrors = () => {},
  onDelErrors = () => {},
  disabled = false,
  full,
  requerido,
  options = [],
  placeholder = "Seleccionar...",
  errorText = "",
}) => {
  const [error, setError] = useState("");
  const displayError = errorText || error;

  const styles = useStylesSXGenerales();

  const onFieldChange = (e) => {
    verificaError(e.target.value, e);
    onInputChange(e);
  };

  const verificaError = (dato, e) => {
    if (
      requerido === true &&
      (dato === "" || dato === null || dato === undefined)
    ) {
      setError("Campo Requerido");
      onAddErrors(e.target.name);
    } else {
      setError("");
      onDelErrors(e.target.name);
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

      <Select
        sx={{
          ...(displayError
            ? styles.components.inputs.styleError
            : styles.components.inputs.styleInput),
          width: "100%",
        }}
        name={id}
        id={id}
        inputProps={{ "data-testid": id }}
        value={defaultValue}
        disabled={disabled}
        onChange={(e) => onFieldChange(e)}
        onBlur={(e) => onFieldChange(e)}
        displayEmpty
        renderValue={(selected) => {
          if (selected === "" || selected === null || selected === undefined) {
            return <span style={{ color: "#999" }}>{placeholder}</span>;
          }

          // Buscar la opción que coincida con el valor seleccionado
          const selectedOption = options.find(
            (option) => option.value === selected
          );

          // Retornar la etiqueta si se encuentra la opción, sino retornar el valor
          return selectedOption ? selectedOption.label : selected;
        }}
      >
        <MenuItem value="" disabled>
          <span style={{ color: "#999" }}>{placeholder}</span>
        </MenuItem>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>

      {displayError && (
        <FormHelperText className="input-helperText"> {displayError} </FormHelperText>
      )}
    </FormControl>
  );
};

SelectPrefab.propTypes = {
  L: PropTypes.bool,
  M: PropTypes.bool,
  S: PropTypes.bool,
  XXS: PropTypes.bool,
  id: PropTypes.string.isRequired,
  defaultValue: PropTypes.string,
  titulo: PropTypes.string,
  onInputChange: PropTypes.func,
  onAddErrors: PropTypes.any,
  onDelErrors: PropTypes.any,
  disabled: PropTypes.bool,
  full: PropTypes.bool,
  requerido: PropTypes.bool,
  options: PropTypes.arrayOf(PropTypes.any),
  placeholder: PropTypes.string,
  errorText: PropTypes.string,
};
