import { useState, useCallback } from "react";

/**
 * Hook personalizado para manejar formularios de manera reutilizable
 * @param {Object} initialValues - Valores iniciales del formulario
 * @param {Array} requiredFields - Array con los nombres de campos requeridos
 * @param {Function} validationRules - Función opcional para validaciones personalizadas
 */
export const useFormData = (
  initialValues = {},
  requiredFields = [],
  validationRules = null
) => {
  // Estado para los datos del formulario
  const [formData, setFormData] = useState(initialValues);

  // Estado para manejar errores de validación
  const [errors, setErrors] = useState({});

  // Estado para controlar si el formulario ha sido tocado
  const [touched, setTouched] = useState({});

  // Función para manejar cambios en los inputs
  const handleInputChange = useCallback((e) => {
    const { name, value, files } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));

    // Marcar el campo como tocado
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));
  }, []);

  // Función para manejar errores de validación de componentes
  const handleErrors = useCallback((fieldName, hasError) => {
    setErrors((prev) => ({
      ...prev,
      [fieldName]: hasError,
    }));
  }, []);

  const addModuleError = (keyName) => {
    setErrors((prev) => ({
      ...prev,
      [keyName]: "",
    }));
  };

  const deleteModuleError = (keyName) => {
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[keyName];
      return copy;
    });
  };

  // Función para establecer un valor específico
  const setValue = useCallback((fieldName, value) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  }, []);

  // Función para establecer múltiples valores
  const setValues = useCallback((values) => {
    setFormData((prev) => ({
      ...prev,
      ...values,
    }));
  }, []);

  // Función para limpiar un campo específico
  const clearField = useCallback(
    (fieldName) => {
      setFormData((prev) => ({
        ...prev,
        [fieldName]: initialValues[fieldName] || "",
      }));
      setErrors((prev) => ({
        ...prev,
        [fieldName]: false,
      }));
      setTouched((prev) => ({
        ...prev,
        [fieldName]: false,
      }));
    },
    [initialValues]
  );

  // Función para resetear todo el formulario
  const resetForm = useCallback(() => {
    setFormData(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  // Validar si el formulario es válido
  const isFormValid = useCallback(() => {
    // Verificar errores de componentes
    const hasComponentErrors = Object.values(errors).some((error) => error);

    // Verificar campos requeridos vacíos
    const hasEmptyRequiredFields = requiredFields.some((field) => {
      const value = formData[field];
      return !value || (typeof value === "string" && value.trim() === "");
    });

    // Ejecutar validaciones personalizadas si existen
    let hasCustomErrors = false;
    if (validationRules) {
      const customErrors = validationRules(formData);
      hasCustomErrors = Object.keys(customErrors).length > 0;

      // Actualizar errores personalizados
      setErrors((prev) => ({
        ...prev,
        ...customErrors,
      }));
    }

    return !hasComponentErrors && !hasEmptyRequiredFields && !hasCustomErrors;
  }, [formData, errors, requiredFields, validationRules]);

  // Función para obtener errores específicos de campos
  const getFieldError = useCallback(
    (fieldName) => {
      return errors[fieldName] || false;
    },
    [errors]
  );

  // Función para verificar si un campo es requerido
  const isFieldRequired = useCallback(
    (fieldName) => {
      return requiredFields.includes(fieldName);
    },
    [requiredFields]
  );

  // Función para verificar si un campo ha sido tocado
  const isFieldTouched = useCallback(
    (fieldName) => {
      return touched[fieldName] || false;
    },
    [touched]
  );

  // Función para obtener estadísticas del formulario
  const getFormStats = useCallback(() => {
    const totalFields = Object.keys(formData).length;
    const filledFields = Object.values(formData).filter(
      (value) => value && value !== ""
    ).length;
    const requiredFieldsFilled = requiredFields.filter(
      (field) => formData[field] && formData[field] !== ""
    ).length;
    const totalErrors = Object.values(errors).filter(Boolean).length;

    return {
      totalFields,
      filledFields,
      requiredFieldsFilled,
      totalRequiredFields: requiredFields.length,
      totalErrors,
      isValid: isFormValid(),
      completionPercentage: Math.round((filledFields / totalFields) * 100),
    };
  }, [formData, errors, requiredFields, isFormValid]);

  return {
    // Estados
    formData,
    errors,
    touched,

    // Funciones de manejo
    handleInputChange,
    handleErrors,
    addModuleError,
    deleteModuleError,

    // Funciones de control
    setValue,
    setValues,
    clearField,
    resetForm,

    // Funciones de validación
    isFormValid,
    getFieldError,
    isFieldRequired,
    isFieldTouched,

    // Estadísticas
    getFormStats,
  };
};
