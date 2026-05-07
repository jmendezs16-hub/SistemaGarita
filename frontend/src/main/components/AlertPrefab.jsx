import { Alert, Box, Divider } from "@mui/material";
import { useState } from "react";

import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

export const AlertPrefab = ({ type, mensaje }) => {
  const [showAlerta, setshowAlert] = useState(true);

  const closeAlert = () => {
    setshowAlert(false);
  };

  return (
    <>
      {showAlerta && (
        <Alert
          className="alertComponent"
          severity={type}
          variant="filled"
          onClose={closeAlert}
          iconMapping={{
            success: <CheckCircleOutlineOutlinedIcon fontSize="inherit" />,
            warning: <ErrorOutlineOutlinedIcon fontSize="inherit" />,
            error: <CancelOutlinedIcon fontSize="inherit" />,
            info: <InfoOutlinedIcon fontSize="inherit" />,
          }}
        >
          <Box className="alertContent">
            <Divider orientation="vertical" className="alertDivider" />
            {mensaje}
          </Box>
        </Alert>
      )}
    </>
  );
};
