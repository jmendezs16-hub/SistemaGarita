import { Link, Box } from "@mui/material";
import PropTypes from "prop-types";
import "./TextLinkPrefab.css";

export const TextLinkPrefab = ({ titulo, onSubmit }) => {
  return (
    <Box>
      <Link className="text-link" onClick={onSubmit}>
        {titulo}
      </Link>
    </Box>
  );
};

TextLinkPrefab.propTypes = {
  titulo: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired,
};
