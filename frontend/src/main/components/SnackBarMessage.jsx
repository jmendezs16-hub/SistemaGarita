import { Alert, Snackbar } from "@mui/material";
import React from "react";

export const SnackBarMessage = ({
  open,
  message,
  tipo = "success",
  handleClose = () => {},
  duration = 5000,
}) => {
  return (
    <Snackbar open={open} autoHideDuration={duration} onClose={handleClose}>
      <Alert
        data-testid="snackbar-alert"
        onClose={handleClose}
        severity={tipo}
        variant="filled"
        sx={{ width: "100%", fontSize: "1rem" }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};
