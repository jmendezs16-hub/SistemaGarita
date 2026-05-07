import {
  Box,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useStylesTableSX } from "../../main/stylesTableSX";
import { ActionButton } from "../../main/components/ActionButton";
import { InputTextPrefab } from "../../main/components/InputTextPrefab";
import { InputPasswordPrefab } from "../../main/components/InputPasswordPrefab";
import { SelectPrefab } from "../../main/components/SelectPrefab";
import { SnackBarMessage } from "../../main/components/SnackBarMessage";
import useCreateUser from "../../hooks/useCreateUser";
import useUpdateUser from "../../hooks/useUpdateUser";
import { useRolesOptionsQuery } from "../../hooks/useRolesOptionsQuery";
import { useTiposMiembroOptionsQuery } from "../../hooks/useTiposMiembroOptionsQuery";
import { useEstadosUsuarioOptionsQuery } from "../../hooks/useEstadosUsuarioOptionsQuery";
import { getUserById } from "../../api/userApi";

const INITIAL_FORM = {
  idUsuario: "",
  nombre: "",
  correo: "",
  password: "",
  telefono: "",
  direccion: "",
  noCasa: "",
  idRol: "",
  idTipoMiembro: "",
  idEstado: "1",
  fechaCreacion: "",
  fechaModificacion: "",
};

export const CrearUsuario = () => {
  const styles = useStylesTableSX();
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const { data: rolesData = [] } = useRolesOptionsQuery();
  const { data: tiposMiembroData = [] } = useTiposMiembroOptionsQuery();
  const { data: estadosUsuarioData = [] } = useEstadosUsuarioOptionsQuery();

  const [mode, setMode] = useState(""); // "create" | "modify"
  const [searchIdUsuario, setSearchIdUsuario] = useState("");
  const [userLoaded, setUserLoaded] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [openMessage, setOpenMessage] = useState(false);
  const [message, setMessage] = useState({
    tipo: "success",
    message: "0",
  });
  const isLoading = createUserMutation.isPending || updateUserMutation.isPending;

  const rolOptions = useMemo(
    () =>
      rolesData.map((rol) => ({
        value: String(rol.idRol),
        label: rol.descripcion,
      })),
    [rolesData]
  );

  const tipoMiembroOptions = useMemo(
    () =>
      tiposMiembroData.map((tipo) => ({
        value: String(tipo.idTipoMiembro),
        label: tipo.descripcion,
      })),
    [tiposMiembroData]
  );

  const estadoOptions = useMemo(
    () =>
      estadosUsuarioData.map((estado) => ({
        value: String(estado.idEstado),
        label: estado.descripcion,
      })),
    [estadosUsuarioData]
  );

  const isModifyMode = mode === "modify";
  const shouldShowForm = mode === "create" || (isModifyMode && userLoaded);
  let submitButtonText = "Crear usuario";
  if (isModifyMode) {
    submitButtonText = "Guardar cambios";
  }
  if (isLoading) {
    submitButtonText = isModifyMode ? "Guardando..." : "Creando...";
  }

  const resetAll = () => {
    setSearchIdUsuario("");
    setUserLoaded(false);
    setFormData(INITIAL_FORM);
    setFormErrors({});
  };

  const handleSelectMode = (nextMode) => {
    setMode(nextMode);
    setOpenMessage(false);
    resetAll();
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Limpiar error del campo si existe
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const addFormError = (fieldName, errorMessage) => {
    setFormErrors((prev) => ({
      ...prev,
      [fieldName]: errorMessage,
    }));
  };

  const deleteFormError = (fieldName) => {
    setFormErrors((prev) => {
      const copy = { ...prev };
      delete copy[fieldName];
      return copy;
    });
  };

  const getNeighborValidationErrors = () => {
    const neighborErrors = {};
    if (formData.idTipoMiembro !== "3") {
      return neighborErrors;
    }

    if (!formData.telefono?.trim()) {
      neighborErrors.telefono = "El teléfono es requerido para vecinos";
    }
    if (!formData.direccion?.trim()) {
      neighborErrors.direccion = "La dirección es requerida para vecinos";
    }
    if (!formData.noCasa) {
      neighborErrors.noCasa = "El número de casa es requerido para vecinos";
    } else if (Number(formData.noCasa) <= 0) {
      neighborErrors.noCasa = "Número de casa debe ser mayor a 0";
    }

    return neighborErrors;
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.nombre?.trim()) {
      errors.nombre = "El nombre es requerido";
    }
    if (!formData.correo?.trim()) {
      errors.correo = "El correo es requerido";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.correo)) {
      errors.correo = "Correo inválido";
    }
    if (mode === "create" && !formData.password?.trim()) {
      errors.password = "La contraseña es requerida";
    } else if (mode === "create" && formData.password.length < 6) {
      errors.password = "Mínimo 6 caracteres";
    }
    if (!formData.idRol) {
      errors.idRol = "El rol es requerido";
    }
    if (!formData.idTipoMiembro) {
      errors.idTipoMiembro = "El tipo de miembro es requerido";
    }

    Object.assign(errors, getNeighborValidationErrors());

    return errors;
  };

  const mapUserResponseToForm = (usuario) => ({
    ...INITIAL_FORM,
    idUsuario: String(usuario?.idUsuario ?? ""),
    nombre: usuario?.nombre ?? "",
    correo: usuario?.correo ?? "",
    password: "",
    telefono: usuario?.telefono ?? "",
    direccion: usuario?.direccion ?? "",
    noCasa: usuario?.noCasa == null ? "" : String(usuario.noCasa),
    idRol: String(usuario?.idRol ?? ""),
    idTipoMiembro: String(usuario?.idTipoMiembro ?? ""),
    idEstado: String(usuario?.idEstado ?? "1"),
    fechaCreacion: usuario?.fechaCreacion ?? "",
    fechaModificacion: usuario?.fechaModificacion ?? "",
  });

  const buildCreatePayload = () => ({
    password: formData.password,
    nombre: formData.nombre,
    correo: formData.correo,
    telefono: formData.telefono || null,
    direccion: formData.direccion || null,
    noCasa: formData.noCasa ? Number(formData.noCasa) : null,
    idRol: Number(formData.idRol),
    idTipoMiembro: Number(formData.idTipoMiembro),
  });

  const buildUpdatePayload = () => ({
    idUsuario: Number(formData.idUsuario),
    nombre: formData.nombre,
    correo: formData.correo,
    telefono: formData.telefono || null,
    direccion: formData.direccion || null,
    noCasa: formData.noCasa ? Number(formData.noCasa) : null,
    idRol: Number(formData.idRol),
    idTipoMiembro: Number(formData.idTipoMiembro),
    idEstado: Number(formData.idEstado),
    password: null,
  });

  const handleSearchUser = async () => {
    setOpenMessage(false);

    if (!searchIdUsuario.trim()) {
      setMessage({
        tipo: "error",
        message: "Ingrese un idUsuario para buscar",
      });
      setOpenMessage(true);
      return;
    }

    try {
      const response = await getUserById(Number(searchIdUsuario.trim()));
      const usuario = response?.usuario;

      if (!usuario) {
        throw new Error("Usuario no encontrado");
      }

      setFormData(mapUserResponseToForm(usuario));
      setUserLoaded(true);
      setMessage({
        tipo: "success",
        message: "Usuario cargado para modificación",
      });
      setOpenMessage(true);
    } catch (error) {
      setUserLoaded(false);
      setFormData(INITIAL_FORM);
      setMessage({
        tipo: "error",
        message: `Error: ${error?.response?.data?.detail || error.message}`,
      });
      setOpenMessage(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setOpenMessage(false);

    if (!mode) {
      setMessage({
        tipo: "error",
        message: "Seleccione primero crear o modificar usuario",
      });
      setOpenMessage(true);
      return;
    }

    if (isModifyMode && !userLoaded) {
      setMessage({
        tipo: "error",
        message: "Primero debe buscar un usuario por idUsuario",
      });
      setOpenMessage(true);
      return;
    }

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setMessage({
        tipo: "error",
        message: "Valide los campos requeridos",
      });
      setOpenMessage(true);
      return;
    }

    try {
      if (isModifyMode) {
        const response = await updateUserMutation.mutateAsync(buildUpdatePayload());
        setFormData(mapUserResponseToForm(response));

        setMessage({
          tipo: "success",
          message: "Usuario modificado exitosamente",
        });
      } else {
        await createUserMutation.mutateAsync(buildCreatePayload());

        setMessage({
          tipo: "success",
          message: "Usuario creado exitosamente",
        });

        setTimeout(() => {
          resetAll();
          setMode("create");
        }, 0);
      }

      setOpenMessage(true);
      setFormErrors({});
    } catch (error) {
      setMessage({
        tipo: "error",
        message: `Error: ${error?.response?.data?.detail || error.message}`,
      });
      setOpenMessage(true);
    } finally {
      // React Query maneja isPending en los hooks.
    }
  };

  const handleCancel = () => {
    resetAll();
    setMode("");
    setOpenMessage(false);
  };

  return (
    <Box>
      <Paper sx={styles.paperFilterContainer}>
        <Typography
          variant="h4"
          gutterBottom
          fontWeight={700}
          color="#1F2937"
          sx={{
            textAlign: "center",
            letterSpacing: "0.4px",
            fontSize: { md: "2rem", sm: "1.7rem", xs: "1.45rem" },
            marginBottom: "20px",
          }}
        >
          Gestion de Usuarios
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "center", gap: "12px", marginBottom: "18px" }}>
          <ActionButton
            text="Crear usuario"
            color="success"
            onClick={() => handleSelectMode("create")}
            className="btn-preregistro-visit"
            style={{ height: "50px" }}
            marginRight
          />
          <ActionButton
            text="Modificar usuario"
            color="info"
            onClick={() => handleSelectMode("modify")}
            className="btn-preregistro-visit"
            style={{ height: "50px" }}
          />
        </Box>

        {isModifyMode && (
          <Box sx={{ maxWidth: "1000px", margin: "0 auto 18px auto" }}>
            <Grid container spacing={2} alignItems="end">
              <Grid item xs={12} md={8}>
                <InputTextPrefab
                  full
                  id="idUsuarioBusqueda"
                  titulo="Buscar por idUsuario"
                  placeholder="Ingrese idUsuario"
                  defaultValue={searchIdUsuario}
                  onInputChange={(event) => setSearchIdUsuario(event.target.value)}
                  onAddErrors={() => {}}
                  onDelErrors={() => {}}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <ActionButton
                  text="Buscar usuario"
                  color="primary"
                  onClick={handleSearchUser}
                  className="btn-preregistro-visit"
                  style={{ height: "50px", width: "100%" }}
                />
              </Grid>
            </Grid>
          </Box>
        )}

        {shouldShowForm && (
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            maxWidth: "1000px",
            margin: "0 auto",
          }}
        >
          <Grid container spacing={2} sx={{ marginBottom: "16px" }}>
            {/* Primera columna - Datos básicos */}
            <Grid item xs={12} md={6}>
              <InputTextPrefab
                full
                id="nombre"
                titulo="Nombre completo"
                placeholder="Ingrese nombre del usuario"
                defaultValue={formData.nombre}
                onInputChange={handleInputChange}
                onAddErrors={(fieldName) =>
                  addFormError(fieldName, formErrors[fieldName])
                }
                onDelErrors={deleteFormError}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <InputTextPrefab
                full
                id="correo"
                titulo="Correo electrónico"
                placeholder="usuario@ejemplo.com"
                type="email"
                defaultValue={formData.correo}
                onInputChange={handleInputChange}
                onAddErrors={(fieldName) =>
                  addFormError(fieldName, formErrors[fieldName])
                }
                onDelErrors={deleteFormError}
              />
            </Grid>

            {!isModifyMode && (
              <Grid item xs={12} md={6}>
                <InputPasswordPrefab
                  full
                  id="password"
                  titulo="Contraseña"
                  placeholder="Mínimo 6 caracteres"
                  defaultValue={formData.password}
                  onInputChange={handleInputChange}
                  onAddErrors={(fieldName) =>
                    addFormError(fieldName, formErrors[fieldName])
                  }
                  onDelErrors={deleteFormError}
                />
              </Grid>
            )}

            {/* Segunda columna - Roles y permisos */}
            <Grid item xs={12} md={6}>
              <SelectPrefab
                full
                id="idRol"
                titulo="Rol"
                placeholder="Seleccione un rol"
                defaultValue={formData.idRol}
                onInputChange={handleInputChange}
                onAddErrors={(fieldName) =>
                  addFormError(fieldName, formErrors[fieldName])
                }
                onDelErrors={deleteFormError}
                options={rolOptions}
              />
            </Grid>

            {!isModifyMode && (
              <Grid item xs={12} md={6}>
                <SelectPrefab
                  full
                  id="idTipoMiembro"
                  titulo="Tipo de miembro"
                  placeholder="Seleccione un tipo"
                  defaultValue={formData.idTipoMiembro}
                  onInputChange={handleInputChange}
                  onAddErrors={(fieldName) =>
                    addFormError(fieldName, formErrors[fieldName])
                  }
                  onDelErrors={deleteFormError}
                  options={tipoMiembroOptions}
                />
              </Grid>
            )}

            {isModifyMode && (
              <Grid item xs={12} md={6}>
                <SelectPrefab
                  full
                  id="idEstado"
                  titulo="Estado"
                  placeholder="Seleccione estado"
                  defaultValue={formData.idEstado}
                  onInputChange={handleInputChange}
                  onAddErrors={(fieldName) =>
                    addFormError(fieldName, formErrors[fieldName])
                  }
                  onDelErrors={deleteFormError}
                  options={estadoOptions}
                />
              </Grid>
            )}

            {/* Campos condicionales para vecinos */}
            {formData.idTipoMiembro === "3" && (
              <>
                <Grid item xs={12} md={6}>
                  <InputTextPrefab
                    full
                    id="telefono"
                    titulo="Teléfono"
                    placeholder="Número de contacto"
                    defaultValue={formData.telefono}
                    onInputChange={handleInputChange}
                    onAddErrors={(fieldName) =>
                      addFormError(fieldName, formErrors[fieldName])
                    }
                    onDelErrors={deleteFormError}
                  />
                </Grid>
                <Grid item xs={12} md={8}>
                  <InputTextPrefab
                    full
                    id="direccion"
                    titulo="Dirección"
                    placeholder="Dirección de residencia"
                    defaultValue={formData.direccion}
                    onInputChange={handleInputChange}
                    onAddErrors={(fieldName) =>
                      addFormError(fieldName, formErrors[fieldName])
                    }
                    onDelErrors={deleteFormError}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <InputTextPrefab
                    full
                    id="noCasa"
                    titulo="Número de casa"
                    placeholder="Ej: 123"
                    type="number"
                    defaultValue={formData.noCasa}
                    onInputChange={handleInputChange}
                    onAddErrors={(fieldName) =>
                      addFormError(fieldName, formErrors[fieldName])
                    }
                    onDelErrors={deleteFormError}
                  />
                </Grid>
              </>
            )}

            {isModifyMode && (
              <>
                <Grid item xs={12} md={6}>
                  <InputTextPrefab
                    full
                    id="fechaCreacion"
                    titulo="Fecha creacion"
                    defaultValue={formData.fechaCreacion}
                    onInputChange={() => {}}
                    onAddErrors={() => {}}
                    onDelErrors={() => {}}
                    disabled
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <InputTextPrefab
                    full
                    id="fechaModificacion"
                    titulo="Fecha modificacion"
                    defaultValue={formData.fechaModificacion}
                    onInputChange={() => {}}
                    onAddErrors={() => {}}
                    onDelErrors={() => {}}
                    disabled
                  />
                </Grid>
              </>
            )}

            {/* Botones de acción */}
            <Grid item xs={12} sx={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "8px" }}>
              <ActionButton
                text={submitButtonText}
                color="success"
                type="submit"
                disabled={isLoading}
                isLoading={isLoading}
                className="btn-preregistro-visit"
                style={{ height: "50px" }}
                marginRight
              />
              <ActionButton
                text="Limpiar"
                color="secondary"
                onClick={handleCancel}
                disabled={isLoading}
                className="btn-preregistro-visit btn-preregistro-visit-cancel"
                style={{ height: "50px" }}
              />
            </Grid>
          </Grid>
        </Box>
        )}
      </Paper>

      <SnackBarMessage
        open={openMessage}
        message={message.message}
        type={message.tipo}
        handleClose={() => setOpenMessage(false)}
      />
    </Box>
  );
};
