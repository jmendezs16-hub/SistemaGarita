# Proyecto: SistemaGarita

**Sistema de Gestión de Registro de Visitas y Residentes**

---

## Tabla de Contenidos

1. [Introducción](#introducción)
2. [Problema a Resolver](#problema-a-resolver)
3. [Objetivos](#objetivos)
4. [Requerimientos](#requerimientos)
5. [Reglas de Negocio](#reglas-de-negocio)
6. [Casos de Uso](#casos-de-uso)

---

## Introducción

### Descripción General

SistemaGarita es una plataforma web integral diseñada para optimizar y centralizar el control de acceso y registro de visitas en comunidades residenciales, conjuntos cerrados y condominio. El sistema proporciona una solución moderna, escalable y segura para:

- Registrar la entrada y salida de visitantes
- Gestionar residentes y sus datos
- Controlar acceso basado en roles
- Mantener histórico detallado de visitas
- Generar reportes y estadísticas

### Contexto

Muchas comunidades residenciales utilizan métodos manuales (libretas, Excel, papelería) para registrar visitantes, lo que genera:
- Pérdida de información
- Falta de trazabilidad
- Ineficiencia operativa
- Problemas de seguridad
- Dificultad en búsquedas y reportes

### Público Objetivo

- **Vecinos/Residentes:** Acceso a información de sus visitas
- **Guardias de Seguridad:** Registro y gestión de accesos
- **Administradores:** Gestión completa del sistema
- **Gerentes de Empresas:** Gestión de servicios
- **Supervisores:** Generación de reportes

---

## Problema a Resolver

### Situación Actual (As-Is)

[**INFORMACIÓN A COMPLETAR POR EL USUARIO**]

**Describe cómo se maneja actualmente:**
- ¿Cómo se registran las visitas hoy?
- ¿Qué sistemas se usan?
- ¿Cuáles son los principales problemas?
- ¿Quién es responsable de esta información?

---

### Situación Deseada (To-Be)

El sistema SistemaGarita resuelve:

✅ **Automatización:** Registro digital automático de entrada/salida  
✅ **Trazabilidad:** Histórico completo y auditable de todas las visitas  
✅ **Seguridad:** Control de acceso basado en roles y permisos  
✅ **Eficiencia:** Búsqueda y filtrado rápido de registros  
✅ **Reportes:** Generación automática de estadísticas  
✅ **Accesibilidad:** Disponible 24/7 desde cualquier dispositivo  
✅ **Escalabilidad:** Crece con la comunidad  

---

## Objetivos

### Objetivos Generales

1. **Centralizar** la gestión de visitantes en una plataforma única
2. **Mejorar** la seguridad y control de acceso
3. **Optimizar** procesos operacionales de seguridad
4. **Proporcionar** transparencia a residentes
5. **Facilitar** toma de decisiones con datos confiables

### Objetivos Específicos

#### Corto Plazo (Mes 1-2)
- ✅ Implementar registro básico de visitantes
- ✅ Crear módulo de autenticación de usuarios
- ✅ Desarrollar interfaz intuitiva para guardias
- ✅ Establecer base de datos segura

#### Mediano Plazo (Mes 3-4)
- [ ] **A COMPLETAR:** Funcionalidades adicionales planeadas
- [ ] Módulo de reportes avanzados
- [ ] Integración con sistemas externos (si aplica)
- [ ] Capacitación de usuarios

#### Largo Plazo (Mes 5+)
- [ ] **A COMPLETAR:** Planes de expansión
- [ ] Análisis predictivo
- [ ] Integración con reconocimiento facial (opcional)
- [ ] App móvil nativa

### Indicadores de Éxito (KPIs)

| KPI | Meta | Métrica |
|-----|------|---------|
| **Cobertura de registros** | 100% | Todas las visitas registradas |
| **Velocidad de búsqueda** | < 2 seg | Tiempo para encontrar registros |
| **Disponibilidad del sistema** | 99% | Uptime mensual |
| **Adopción de usuarios** | 95% | % de usuarios activos |
| **Satisfacción de usuarios** | ≥ 8/10 | Encuesta de satisfacción |
| **Reducción de tiempo de registro** | 50% | Comparado con método manual |

---

## Requerimientos

### Requerimientos Funcionales

#### RF1: Gestión de Usuarios
- [ ] **A COMPLETAR:** Especificar todos los tipos de usuarios
- Crear, editar, eliminar usuarios
- Asignar roles y permisos
- Cambiar contraseña
- Recuperación de contraseña
- Gestión de sesiones

#### RF2: Registro de Visitas
- Crear registro de entrada de visitante
- Registrar salida de visitante
- Asociar visitante con residente
- Registrar información de empresa (si aplica)
- Editar información de visita
- Eliminar registro (con auditoría)

#### RF3: Búsqueda y Filtrado
- Búsqueda por nombre de visitante
- Búsqueda por residente/vecino
- Búsqueda por empresa
- Filtro por rango de fechas
- Búsqueda por hora
- [ ] **A COMPLETAR:** Otros criterios de búsqueda

#### RF4: Reportes
- Reporte de visitas por día
- Reporte de visitas por residente
- Reporte de visitas por empresa
- Reporte de horas pico
- Exportar a PDF/Excel
- [ ] **A COMPLETAR:** Reportes adicionales requeridos

#### RF5: Gestión de Empresas
- Crear empresa
- Editar información de empresa
- Asignar responsables
- Consultar visitas de empresa
- [ ] **A COMPLETAR:** Funcionalidades adicionales

#### RF6: Control de Acceso
- Autenticación con JWT
- Control basado en roles (RBAC)
- Cierre de sesión automático
- Validación de permisos en cada acción
- Auditoría de acciones sensibles

### Requerimientos No Funcionales

#### RNF1: Rendimiento
- **Carga de página:** < 2 segundos
- **Búsqueda:** < 2 segundos
- **Generación de reportes:** < 5 segundos
- **Consultas a BD:** < 1 segundo

#### RNF2: Seguridad
- Encriptación de contraseñas (bcrypt)
- HTTPS/TLS para comunicaciones
- Validación de entrada (prevenir SQL injection)
- Logs de auditoría completos
- Acceso restringido a bases de datos
- [ ] **A COMPLETAR:** Requisitos de seguridad adicionales (2FA, etc.)

#### RNF3: Disponibilidad
- Uptime mínimo: 99%
- Recuperación ante desastres: < 1 hora
- Backup diario de datos
- Plan de continuidad operativa

#### RNF4: Escalabilidad
- Soportar hasta **[CANTIDAD A COMPLETAR]** usuarios simultáneos
- Soportar hasta **[CANTIDAD A COMPLETAR]** registros de visitas
- [ ] Crecimiento proyectado por año: **[COMPLETAR]**

#### RNF5: Compatibilidad
- Navegadores: Chrome, Firefox, Safari, Edge (últimas 2 versiones)
- Dispositivos: Desktop, Tablet, Móvil
- Sistemas operativos: Windows, macOS, Linux
- Resoluciones: desde 320px (móvil) hasta 2560px (ultra-wide)

#### RNF6: Mantenibilidad
- Código limpio y documentado
- Cobertura de pruebas: > 80%
- Documentación técnica completa
- Fácil despliegue con Docker

---

## Reglas de Negocio

### RN1: Autenticación y Autorización

- **RN1.1:** Cada usuario debe tener credenciales únicas (email/contraseña)
- **RN1.2:** Las contraseñas deben cumplir requisitos mínimos:
  - Mínimo 8 caracteres
  - Contener mayúsculas, minúsculas, números
  - Puede incluir caracteres especiales
- **RN1.3:** El token JWT expira después de **30 minutos** de inactividad
- **RN1.4:** La sesión se cierra automáticamente si hay inactividad
- **RN1.5:** Un usuario no puede tener dos sesiones simultáneas
- [ ] **A COMPLETAR:** Otras reglas de autenticación

### RN2: Roles y Permisos

| Rol | Crear Visita | Ver Todas las Visitas | Gestionar Usuarios | Editar Visita | Eliminar Visita |
|-----|--------------|----------------------|-------------------|---------------|-----------------|
| **Vecino (4)** | ❌ | ❌ Solo suyas | ❌ | ❌ | ❌ |
| **Guardia (5)** | ✅ | ✅ | ❌ | ✅ | ❌ |
| **Gerente (6)** | ✅ | ✅ Empresas | ✅ Empresas | ✅ Empresas | ❌ |
| **Supervisor (7)** | ✅ | ✅ | ✅ Limitado | ✅ | ❌ |
| **Administrador (3)** | ✅ | ✅ | ✅ | ✅ | ✅ |

- **RN2.1:** Los vecinos solo pueden ver sus propios datos
- **RN2.2:** Los guardias ven todas las visitas pero no pueden eliminar
- **RN2.3:** Solo administradores pueden crear/eliminar usuarios
- [ ] **A COMPLETAR:** Otros permisos específicos

### RN3: Registro de Visitas

- **RN3.1:** Una visita requiere:
  - Residente/vecino válido
  - Nombre del visitante
  - Hora de entrada
  - (Opcional) Empresa, teléfono, motivo
- **RN3.2:** Una visita no puede tener entrada > salida
- **RN3.3:** El residente debe existir en el sistema antes de registrar visita
- **RN3.4:** Toda visita se registra con timestamp automático del servidor
- **RN3.5:** No se puede registrar visita de fecha futura
- **RN3.6:** [ ] **A COMPLETAR:** Hora máxima de registro (ej. no registrar visitas de hace >72 horas)

### RN4: Datos y Privacidad

- **RN4.1:** Los datos de vecinos son confidenciales
- **RN4.2:** Los vecinos no pueden ver datos de otros vecinos
- **RN4.3:** Los guardias solo ven datos necesarios para su función
- **RN4.4:** Todos los cambios se auditan (quién, cuándo, qué cambió)
- **RN4.5:** Los registros se guardan indefinidamente (posible cumplimiento legal)
- **RN4.6:** [ ] **A COMPLETAR:** Política de eliminación de datos (si aplica)

### RN5: Integridad de Datos

- **RN5.1:** No se pueden tener dos registros exactamente iguales en la misma hora
- **RN5.2:** Cada acción que modifique datos debe quedar registrada
- **RN5.3:** Las eliminaciones lógicas (soft delete) se prefieren a hard delete
- **RN5.4:** Backup automático diario de la base de datos
- [ ] **A COMPLETAR:** Otras reglas de integridad

### RN6: Empresas y Responsables

- **RN6.1:** Una empresa debe tener al menos un responsable
- **RN6.2:** Un responsable puede estar asociado a múltiples empresas
- **RN6.3:** Solo gerentes pueden crear/editar empresas
- **RN6.4:** Los cambios en empresa requieren aprobación de administrador
- [ ] **A COMPLETAR:** Otras reglas de empresas

### RN7: Reportes

- **RN7.1:** Los vecinos pueden descargar solo sus propios reportes
- **RN7.2:** Los guardias pueden descargar reportes de todas las visitas
- **RN7.3:** Los reportes incluyen fecha/hora de generación
- **RN7.4:** Los reportes incluyen quién los generó (auditoría)
- [ ] **A COMPLETAR:** Otras reglas de reportes

---

## Casos de Uso

### Diagrama de Contexto

```
┌─────────────────────────────────────────────────┐
│                 SistemaGarita                   │
├─────────────────────────────────────────────────┤
│                                                 │
│  👤 Vecino        👮 Guardia       🔑 Admin     │
│   (Ver visitas)   (Registrar)   (Gestionar)    │
│                                                 │
│    ├─ Autenticarse                            │
│    ├─ Consultar registros                     │
│    ├─ Cambiar contraseña                      │
│    └─ Descargar reportes                      │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Casos de Uso Principales

#### CU1: Iniciar Sesión

**Actores:** Todos los usuarios

**Precondición:** El usuario existe en el sistema

**Flujo Principal:**
1. Usuario ingresa a la plataforma
2. Introduce email y contraseña
3. Sistema valida credenciales
4. Sistema genera token JWT
5. Usuario es redirigido al dashboard

**Flujo Alterno (Credenciales inválidas):**
1. Sistema muestra error "Email o contraseña incorrectos"
2. Usuario intenta nuevamente o solicita recuperación

**Postcondición:** Usuario autenticado y con sesión activa

**Prioridad:** ALTA | **Estado:** ✅ IMPLEMENTADO

---

#### CU2: Registrar Nueva Visita (Entrada)

**Actores:** Guardia, Administrador

**Precondición:** 
- Usuario autenticado
- Residente existe en el sistema

**Flujo Principal:**
1. Guardia accede a "Nueva Visita"
2. Selecciona residente (búsqueda o código)
3. Ingresa datos del visitante:
   - Nombre completo
   - Teléfono (opcional)
   - Empresa (opcional)
   - Motivo de visita (opcional)
4. Haz clic en "Registrar Entrada"
5. Sistema registra con timestamp automático
6. Mostrar confirmación con detalles

**Flujo Alterno (Residente no existe):**
1. Sistema muestra error
2. Guardia puede crear residente o buscar alternativa

**Validaciones:**
- Nombre visitante: no vacío, máx 100 caracteres
- Teléfono: formato válido (si se ingresa)
- Residente: debe existir

**Postcondición:** Visita registrada en la BD con fecha/hora

**Prioridad:** ALTA | **Estado:** ✅ IMPLEMENTADO

---

#### CU3: Registrar Salida de Visitante

**Actores:** Guardia, Administrador

**Precondición:**
- Usuario autenticado
- Existe visita con entrada pero sin salida

**Flujo Principal:**
1. Guardia accede a "Visitas Activas"
2. Busca al visitante
3. Haz clic en "Registrar Salida"
4. Sistema registra hora de salida automáticamente
5. Mostrar confirmación

**Validaciones:**
- Hora de salida >= Hora de entrada

**Postcondición:** Visita completada (entrada + salida)

**Prioridad:** ALTA | **Estado:** ✅ IMPLEMENTADO

---

#### CU4: Buscar Registros de Visitas

**Actores:** Todos los usuarios (filtrado por rol)

**Precondición:** Usuario autenticado

**Flujo Principal:**
1. Usuario accede a "Mis Visitas" o "Buscar Visitas"
2. Opción A (Búsqueda simple):
   - Ingresa nombre y presiona Enter
   - Sistema retorna resultados
3. Opción B (Búsqueda avanzada):
   - Selecciona filtros (fecha desde, fecha hasta, empresa, etc.)
   - Haz clic en "Buscar"
   - Sistema retorna resultados filtrados

**Validaciones:**
- Fechas válidas (desde <= hasta)
- Máximo 1000 resultados por búsqueda
- Filtros según rol del usuario

**Postcondición:** Resultados mostrados en tabla

**Prioridad:** ALTA | **Estado:** ✅ IMPLEMENTADO

---

#### CU5: Descargar Reporte

**Actores:** Guardia, Administrador, (Vecino de sus propias visitas)

**Precondición:** 
- Usuario autenticado
- Datos disponibles para el rango seleccionado

**Flujo Principal:**
1. Usuario accede a "Reportes"
2. Selecciona tipo de reporte:
   - Visitas por día
   - Visitas por empresa
   - Visitantes frecuentes
   - Horas pico
3. Selecciona rango de fechas
4. Elige formato (PDF o Excel)
5. Haz clic en "Descargar"
6. Sistema genera reporte y descarga

**Validaciones:**
- Rango de fechas válido
- Permisos para acceder a datos

**Postcondición:** Archivo descargado al dispositivo del usuario

**Prioridad:** MEDIA | **Estado:** ✅ IMPLEMENTADO

---

#### CU6: Crear Nuevo Usuario

**Actores:** Administrador

**Precondición:**
- Usuario autenticado como Administrador
- Email no existe en el sistema

**Flujo Principal:**
1. Admin accede a "Gestión de Usuarios"
2. Haz clic en "+ Nuevo Usuario"
3. Completa formulario:
   - Nombre completo
   - Email
   - Rol (Vecino, Guardia, Gerente, etc.)
   - [ ] **A COMPLETAR:** Otros campos requeridos
4. Sistema genera contraseña temporal
5. Envía email al usuario con instrucciones
6. Usuario cambia contraseña en primer login

**Validaciones:**
- Email único en el sistema
- Email con formato válido
- Nombre no vacío

**Postcondición:** Usuario creado y notificado

**Prioridad:** MEDIA | **Estado:** ✅ IMPLEMENTADO

---

#### CU7: Cambiar Contraseña

**Actores:** Todos los usuarios

**Precondición:** Usuario autenticado

**Flujo Principal:**
1. Usuario accede a "Mi Perfil"
2. Haz clic en "Cambiar Contraseña"
3. Ingresa contraseña actual
4. Ingresa nueva contraseña (dos veces)
5. Haz clic en "Actualizar"
6. Sistema valida y guarda
7. Mostrar confirmación "Contraseña actualizada"

**Validaciones:**
- Contraseña actual correcta
- Nueva contraseña cumple requisitos
- Nueva contraseña ≠ Contraseña actual
- Confirmación coincide con nueva contraseña

**Postcondición:** Contraseña actualizada

**Prioridad:** MEDIA | **Estado:** ✅ IMPLEMENTADO

---

#### CU8: Ver Mis Datos (Vecino)

**Actores:** Vecino

**Precondición:** Usuario autenticado como Vecino

**Flujo Principal:**
1. Vecino accede al Dashboard
2. Ve información:
   - Código de Residente único
   - Nombre completo
   - Correo
   - Teléfono
   - Dirección
3. Opción para editar teléfono/dirección
4. Opción para ver histórico de visitas

**Postcondición:** Datos mostrados

**Prioridad:** MEDIA | **Estado:** ✅ IMPLEMENTADO

---

### Casos de Uso Adicionales (A COMPLETAR)

#### CU9: Editar Información de Visita
- [ ] **A COMPLETAR:** Detalles del caso de uso
- Actores: Guardia, Administrador
- Precondición: Visita existe
- Flujo: [Describir pasos]

#### CU10: Eliminar Registro de Visita
- [ ] **A COMPLETAR:** Detalles del caso de uso
- Actores: Administrador
- Precondición: Visita existe, sin dependencias
- Flujo: [Describir pasos]
- Nota: ¿Hard delete o soft delete?

#### CU11: Gestionar Empresas
- [ ] **A COMPLETAR:** Detalles del caso de uso
- Actores: Gerente, Administrador
- Precondición: [Describir]
- Flujo: [Describir pasos]

#### CU12: Asignar Responsable a Empresa
- [ ] **A COMPLETAR:** Detalles del caso de uso

#### CU13: Generar Alertas por Visitante Frecuente
- [ ] **A COMPLETAR:** ¿Se requiere esta funcionalidad?

#### CU14: Auditar Acciones de Usuarios
- [ ] **A COMPLETAR:** ¿Requiere interfaz visual?

---

## Anexos

### Restricciones Técnicas

- [ ] **A COMPLETAR:** ¿Restricciones de hardware?
- [ ] **A COMPLETAR:** ¿Restricciones de software?
- [ ] **A COMPLETAR:** ¿Restricciones de presupuesto?
- [ ] **A COMPLETAR:** ¿Restricciones de tiempo?

### Supuestos

1. Se asume acceso a internet estable
2. Se asume navegador actualizado en dispositivos de usuarios
3. Se asume base de datos PostgreSQL disponible
4. Se asume servidor con mínimo 4GB RAM
5. [ ] **A COMPLETAR:** Otros supuestos relevantes

### Dependencias Externas

- [ ] **A COMPLETAR:** ¿APIs externas requeridas?
- [ ] **A COMPLETAR:** ¿Sistemas legados a integrar?
- [ ] **A COMPLETAR:** ¿Servicios de terceros?

### Riesgos Identificados

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|-------------|--------|-----------|
| Pérdida de BD | Baja | Alta | Backups diarios, replicación |
| Baja adopción de usuarios | Media | Media | Capacitación, interfaz intuitiva |
| Problemas de seguridad | Baja | Alta | Auditoría, pruebas de seguridad |
| [ ] **A COMPLETAR** | [ ] | [ ] | [ ] |

---

## Control de Versiones

| Versión | Fecha | Autor | Cambios |
|---------|-------|-------|---------|
| 1.0 | Mayo 2026 | [Tu nombre] | Documento inicial |
| [ ] | [ ] | [ ] | [ ] |

---

**Documento de Especificación de Proyecto**  
**SistemaGarita v1.0**  
**Última actualización: Mayo 2026**
