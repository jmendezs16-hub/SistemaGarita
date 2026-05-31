import "../ActionButton.css";
import { CircularProgress } from "@mui/material";

export const ActionButton = ({
  onClick,
  icon: Icon,
  text = "",
  color = "primary", // primary, danger, success, warning, info, secondary
  size = "small", // small, medium, large
  type = "button", // button, submit, reset
  disabled = false,
  marginRight = false,
  className = "",
  id = "",
  isLoading = false,
  highlight = false,
  ...props
}) => {
  // Construir clases CSS dinámicamente
  const buttonClasses = [
    "action-button",
    `action-button-${color}`,
    `action-button-${size}`,
    marginRight ? "action-button-margin-right" : "",
    highlight ? "action-button-highlight" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const iconClasses = [
    "action-button-icon",
    !text ? "action-button-icon-only" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      id={id}
      data-testid={id}
      type={type}
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <CircularProgress size={30} />
      ) : (
        <>
          {Icon && <Icon className={iconClasses} />}
          {text}
        </>
      )}
    </button>
  );
};
