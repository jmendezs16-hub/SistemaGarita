const formCheckAlfaCharacters = (value) => {
  const regex = /^[a-zA-ZÑñáéíóúÁÉÍÓÚäëïöüÄËÏÖÜ0-9,.\s&%\-+_]*$/;
  return regex.test(value)
    ? ""
    : "Solo se permiten letras y numeros y (, . % - )";
};

const formCheckAlfaNum = (value) => {
  const regex = /^[a-zA-ZñÑ0-9\s]*$/;
  return regex.test(value) ? "" : "Solo se permiten letras y numeros";
};

const formCheckAlfaCharactersDirec = (value) => {
  const regex = /^[a-zA-Z0-9ñÑáéíóúÁÉÍÓÚäëïöüÄËÏÖÜ\s.,"-]*$/;
  return regex.test(value)
    ? ""
    : 'Solo se permiten letras y numeros y (. , " " -)';
};

const formCheckNumbers = (value) => {
  const regex = /^[\d]*$/;
  return regex.test(value) ? "" : "Solo se permiten numeros";
};

const formCheckPassword = (value) => {
  const regex = /^[A-Za-z0-9!@#$%^&*()_+=;:'"|,.<>/?`~-]+$/;
  return regex.test(value) ? "" : "Caracteres invalidos en contrasena";
};

export {
  formCheckPassword,
  formCheckNumbers,
  formCheckAlfaNum,
  formCheckAlfaCharacters,
  formCheckAlfaCharactersDirec,
};
