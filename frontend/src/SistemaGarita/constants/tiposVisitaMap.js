export const TIPOS_VISITA = {
  PREREGISTRO: 1,
  NORMAL: 2,
};

export const TIPOS_VISITA_MAP = {
  [TIPOS_VISITA.PREREGISTRO]: "Preregistro",
  [TIPOS_VISITA.NORMAL]: "Registro Normal",
};

export const getTipoVisitaLabel = (idTipoVisita) => {
  return TIPOS_VISITA_MAP[idTipoVisita] || "Desconocido";
};
