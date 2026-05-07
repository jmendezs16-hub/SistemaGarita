import { useContext, useMemo } from "react";
import { Navigate } from "react-router-dom";
import PropTypes from "prop-types";
import { AuthContext } from "../auth/context/AuthContext";

const hasSomeRole = (userRoles = [], allowedRoles = []) => {
  const normalizedAllowedRoles = allowedRoles.map(Number);
  const roleSet = new Set(
    userRoles.map(Number).filter((role) => !Number.isNaN(role))
  );

  return normalizedAllowedRoles.some((role) => roleSet.has(role));
};

export const RoleRoute = ({ children, allowedRoles = [] }) => {
  const { user } = useContext(AuthContext);

  const isAuthorized = useMemo(() => {
    if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
      return false;
    }

    return hasSomeRole(user?.roles || [], allowedRoles);
  }, [user?.roles, allowedRoles]);

  return isAuthorized ? children : <Navigate to="/403" replace />;
};

RoleRoute.propTypes = {
  children: PropTypes.node.isRequired,
  allowedRoles: PropTypes.arrayOf(PropTypes.number),
};
