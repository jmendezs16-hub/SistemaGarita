# Proyecto: SistemaGarita

**Sistema de Gestión de Registro de Visitas y Residentes**

---

## Tabla de Contenidos

1. [Introducción](#introducción)
2. [Problema a Resolver](#problema-a-resolver)
3. [Objetivos](#objetivos)
4. [Arquitectura y Tecnologías](#arquitectura-y-tecnologías)
5. [Roles y Módulos](#roles-y-módulos)
6. [Requerimientos](#requerimientos)
7. [Reglas de Negocio](#reglas-de-negocio)
8. [Casos de Uso](#casos-de-uso)
9. [Alcance Futuro](#alcance-futuro)
10. [Anexos](#anexos)

---

## Introducción

### Descripción General

SistemaGarita es una plataforma web para controlar y centralizar el registro de visitas
en comunidades residenciales (condominios, residenciales, conjuntos cerrados). Permite:

- Registrar entrada y salida de visitantes en la garita.
- Que los vecinos **preregistren** sus visitas y obtengan un **código QR** para agilizar el ingreso.
- Consultar el histórico de visitas con filtros.
- Gestionar usuarios (administrativos, seguridad, vecinos) y sus permisos.
- Visualizar estadísticas en un **dashboard** de gráficas.

### Contexto

Muchas comunidades registran visitantes con métodos manuales (libretas, Excel), lo que produce:
- Pérdida de información y falta de trazabilidad.
- Ineficiencia operativa en la garita.
- Problemas de seguridad.
- Dificultad para buscar registros y obtener estadísticas.

### Público Objetivo

- **Vecinos/Residentes:** preregistran visitas, obtienen el QR y consultan su historial.
- **Personal de Seguridad (guardias):** registran ingresos/salidas en la garita.
- **Personal Administrativo:** gestiona usuarios y consulta información.
- **Administrador Total:** acceso completo al sistema.

---

## Problema a Resolver

### Situación Actual (As-Is)

En comunidades sin un sistema digital, el control de visitas se lleva en papel o en hojas de
cálculo en la caseta de seguridad. El guardia anota manualmente el nombre del visitante, a quién
visita y la hora. Esto implica:

- **Registro lento** en horas pico, generando filas en la entrada.
- **Información dispersa y poco confiable** (letra ilegible, hojas perdidas).
- **Sin trazabilidad**: es difícil saber quién entró, cuándo salió o quién autorizó el acceso.
- **El vecino no participa**: no puede avisar de una visita por adelantado ni consultar su historial.
- **Sin estadísticas**: imposible conocer horas pico, visitantes frecuentes o carga por guardia.

### Situación Deseada (To-Be)

SistemaGarita resuelve:

✅ **Automatización:** registro digital de entrada/salida con hora del servidor (zona horaria local).
✅ **Preregistro con QR:** el vecino preregistra y genera un QR; el guardia lo escanea para ingresar la visita.
✅ **Trazabilidad:** histórico completo y auditable (eventos de aplicación registrados).
✅ **Seguridad:** autenticación JWT y control de acceso por módulos.
✅ **Eficiencia:** búsqueda y filtrado rápido de registros.
✅ **Estadísticas:** dashboard de gráficas (visitas por mes, horas pico, visitantes frecuentes, etc.).
✅ **Despliegue simple:** todo el stack se levanta con Docker.

---

## Objetivos

### Objetivos Generales

1. **Centralizar** la gestión de visitantes en una plataforma única.
2. **Mejorar** la seguridad y el control de acceso.
3. **Optimizar** el proceso de ingreso en la garita.
4. **Dar transparencia** a los residentes sobre sus visitas.
5. **Facilitar la toma de decisiones** con datos y estadísticas.

### Objetivos Específicos

#### Implementado (entrega actual)
- ✅ Autenticación con JWT y cierre de sesión por inactividad.
- ✅ Control de acceso por módulos (RBAC).
- ✅ Registro de visitas en garita (con QR o nueva visita).
- ✅ Preregistro de visitas por el vecino con generación y descarga de **QR**.
- ✅ Cancelación de preregistro (invalida el QR).
- ✅ Registro de salida ("dar salida").
- ✅ Historial de visitas con búsqueda y filtros avanzados.
- ✅ Gestión de usuarios (crear / modificar) con validación.
- ✅ Dashboard de estadísticas con gráficas y KPIs, filtrado por módulo.
- ✅ Despliegue completo con Docker (datos de prueba automáticos).

#### Alcance futuro (no implementado)
Ver sección [Alcance Futuro](#alcance-futuro): exportación de reportes a PDF/Excel,
recuperación de contraseña por correo real, notificaciones push, app móvil, etc.

### Indicadores de Éxito (KPIs)

| KPI | Meta | Métrica |
|-----|------|---------|
| **Cobertura de registros** | 100% | Todas las visitas registradas digitalmente |
| **Velocidad de registro en garita** | < 30 seg | Tiempo de ingreso con QR |
| **Adopción del preregistro** | Creciente | % de visitas preregistradas vs. normales |
| **Velocidad de búsqueda** | < 2 seg | Tiempo para encontrar registros |
| **Disponibilidad del sistema** | ≥ 99% | Uptime mensual |

---

## Arquitectura y Tecnologías

### Stack Tecnológico

| Capa | Tecnología |
|------|------------|
| **Frontend** | React 18 + Vite, Material UI (MUI), React Router, TanStack React Query, recharts (gráficas), qrcode.react (QR) |
| **Backend** | Python 3.13, FastAPI, SQLAlchemy, JWT (python-jose), passlib (bcrypt_sha256) |
| **Base de datos** | PostgreSQL 15 |
| **Infraestructura** | Docker / Docker Compose; gestor de dependencias `uv` |

### Componentes (servicios Docker)

- **db**: PostgreSQL 15. Inicializa el esquema desde `backend/baseline_schema.sql`.
- **backend**: API FastAPI (puerto 8000).
- **frontend**: React + Vite (puerto 5173).
- **seed** y **seed-demo**: servicios *one-shot* que cargan datos de prueba automáticamente
  (usuarios, visitas y un historial demo para las gráficas). Idempotentes.

### Despliegue

El proyecto se ejecuta **exclusivamente con Docker** (sin instalación local):
clonar → copiar `backend/SistemaGaritaService/.env.example` a `.env` → `docker compose up -d`.

### Zona horaria

El sistema opera en **hora local de Guatemala (UTC-6)** para todos los timestamps de visitas.

---

## Roles y Módulos

> **Importante:** el control de acceso se basa en **módulos**, no directamente en el rol.
> Cada rol tiene asignado un conjunto de módulos (tabla `RolModulo`), y el token de sesión
> entrega al frontend la lista de módulos del usuario. La interfaz muestra/oculta cada
> opción y gráfica según los módulos que posea.

### Roles (tabla `Roles`)

| idRol | Rol | Descripción |
|-------|-----|-------------|
| 1 | **AdministradorTotal** | Acceso a todos los módulos |
| 2 | **Administrativo** | Gestión y consulta (sin registro en garita) |
| 3 | **Seguridad** | Personal de garita (registro y salida de visitas) |
| 4 | **Vecino** | Residente (preregistro y consulta de sus visitas) |

### Módulos (tabla `Modulos`)

| idMódulo | Módulo | Para qué sirve |
|----------|--------|----------------|
| 1 | Registro de visitas | Registrar ingreso en la garita |
| 2 | Preregistro de visitas | Que el vecino preregistre y genere QR |
| 3 | Consulta de placas | Ver/buscar por placa de vehículo |
| 4 | Consulta historial de visitas | Ver el historial |
| 5 | Visitas activas | Ver/filtrar visitas en curso |
| 6 | Historial completo | Ver datos de todos los vecinos |
| 7 | Salida de visita | Registrar la salida |
| 8 | Gestión de vecinos | Crear/editar usuarios vecinos |
| 9 | Gestión de seguridad | Crear/editar usuarios de seguridad |

### Asignación de módulos por rol (tabla `RolModulo`)

| Rol | Módulos asignados |
|-----|-------------------|
| AdministradorTotal (1) | 1, 2, 3, 4, 5, 6, 7, 8, 9 |
| Administrativo (2) | 3, 4, 5, 6, 8, 9 |
| Seguridad (3) | 1, 3, 4, 5, 7 |
| Vecino (4) | 2, 4, 5 |

### Pantalla inicial por perfil

- **Administrador (módulos de gestión 8/9):** aterriza en el **Dashboard**.
- **Seguridad:** aterriza en **Registro de visitas**.
- **Vecino:** aterriza en **Preregistro de visitas**.

---

## Requerimientos

### Requerimientos Funcionales

#### RF1: Autenticación y sesión
- Iniciar sesión con **código de usuario** y contraseña (JWT).
- Cierre de sesión manual y **automático por inactividad** (configurable, por defecto 15 min).
- Carga del menú y rutas según los **módulos** del usuario.

#### RF2: Registro de visitas (garita) — *Seguridad/Admin*
- Buscar un preregistro por **código QR** y completar/confirmar el ingreso.
- Registrar una **visita nueva** sin preregistro (indicando el código único del vecino).
- Capturar datos: nombre del visitante, identificación, placa, tipo de vehículo, dirección.
- Registrar la **salida** de una visita ("dar salida").

#### RF3: Preregistro de visitas — *Vecino*
- Elegir un **visitante frecuente** (de los últimos 2 meses) o registrar una visita nueva.
- Generar un **código QR** descargable para la visita.
- **Cancelar** un preregistro pendiente (deja el QR inutilizable).
- Ver el estado de la visita activa (esperando llegada / en curso).

#### RF4: Búsqueda y filtrado (historial)
- Búsqueda específica: por fecha de ingreso/salida, placa, estado, código de vecino.
- Filtro avanzado en cliente: por visitante, vecino, tipo de vehículo, tipo de visita, dirección, personal que dio acceso, estado.
- Paginación de resultados.

#### RF5: Dashboard de estadísticas
- KPIs: total de visitas, en curso, % preregistradas, visitantes únicos.
- Gráficas (cada una visible según el módulo del usuario):
  - Visitas por mes, Horas pico, Visitantes frecuentes,
  - Vecinos con más visitas, Personal de seguridad con más accesos,
  - Tipo de visita (preregistro vs. normal), Tipo de vehículo.

#### RF6: Gestión de usuarios — *Administrativo/Admin*
- Crear usuario (nombre, correo, contraseña, rol, tipo de miembro; datos de vecino si aplica).
- Modificar usuario (datos y estado) buscándolo por idUsuario.
- Validación de campos en el formulario (inline por campo).

#### RF7: Control de acceso (RBAC por módulos)
- Autenticación con JWT.
- Cada ruta y opción de menú se autoriza según los módulos del usuario.
- Registro de eventos de aplicación (auditoría básica) en operaciones sensibles.

### Requerimientos No Funcionales

#### RNF1: Rendimiento
- Carga de página y búsquedas en pocos segundos.
- Consultas del historial limitadas (máx. 100 resultados) para mantener respuesta ágil.

#### RNF2: Seguridad
- Contraseñas encriptadas con **bcrypt_sha256** (passlib).
- Autenticación por token JWT con expiración.
- Validación de entrada en backend y frontend.
- Registro de eventos (quién hizo qué) en la tabla `RegistrosAplicacion`.
- *(Futuro)* HTTPS/TLS en producción, 2FA.

#### RNF3: Disponibilidad y datos
- Despliegue reproducible con Docker.
- Datos persistentes en volumen de PostgreSQL.
- *(Futuro)* respaldos automáticos y plan de recuperación.

#### RNF4: Escalabilidad
- Arquitectura por servicios (db / backend / frontend) lista para crecer.
- Pensado para una comunidad residencial (cientos de vecinos, miles de visitas/año).

#### RNF5: Compatibilidad
- Navegadores modernos (Chrome, Firefox, Edge, Safari — últimas 2 versiones).
- Diseño **responsivo** (escritorio, tablet y móvil).

#### RNF6: Mantenibilidad y portabilidad
- Código organizado por capas (rutas / servicios / modelos en backend; páginas / hooks / componentes en frontend).
- Componentes de UI reutilizables (inputs, selects, botones "prefab").
- **Portabilidad:** imports con caso de archivo exacto para funcionar en Windows, Linux y macOS.
- Despliegue con un solo comando.

---

## Reglas de Negocio

### RN1: Autenticación y autorización
- **RN1.1:** Cada usuario inicia sesión con su **código de usuario** y contraseña.
- **RN1.2:** Las contraseñas se almacenan **encriptadas** (nunca en texto plano). La contraseña requiere mínimo 6 caracteres al crear el usuario.
- **RN1.3:** El token JWT tiene expiración configurable (por defecto 15 minutos).
- **RN1.4:** La sesión se cierra automáticamente tras inactividad (por defecto 15 minutos).
- **RN1.5:** El acceso a cada módulo/pantalla depende de los **módulos** asignados al rol del usuario.

### RN2: Roles y permisos (por módulo)

| Acción | Vecino (4) | Seguridad (3) | Administrativo (2) | Admin Total (1) |
|--------|:----------:|:-------------:|:------------------:|:---------------:|
| Preregistrar visita (generar QR) | ✅ | ❌ | ❌ | ✅ |
| Registrar ingreso en garita | ❌ | ✅ | ❌ | ✅ |
| Dar salida a visita | ❌ | ✅ | ❌ | ✅ |
| Ver historial | ✅ (módulo 4) | ✅ | ✅ | ✅ |
| Ver datos de todos los vecinos | ❌ | ✅ (módulo 6 no) | ✅ | ✅ |
| Gestionar usuarios | ❌ | ❌ | ✅ | ✅ |
| Ver dashboard | ✅ | ✅ | ✅ | ✅ |

- **RN2.1:** El acceso real se determina por **módulos**, no por el nombre del rol.
- **RN2.2:** El dashboard es accesible por todos, pero **cada gráfica** se muestra según el módulo (p. ej. "Vecinos con más visitas" requiere el módulo de historial completo).

### RN3: Preregistro y código QR
- **RN3.1:** Al preregistrar, el sistema genera un **código QR único** (`dataQr`) asociado a la visita.
- **RN3.2:** El QR solo es válido mientras la visita está en estado **Pendiente**; al ingresar o cancelarse, deja de funcionar.
- **RN3.3:** El vecino puede **cancelar** un preregistro pendiente; esto lo finaliza e **invalida el QR**.
- **RN3.4:** El banner del vecino indica el estado: **esperando llegada** (Pendiente) o **visita en curso** (ingresó).
- **RN3.5:** Solo se considera "esperando/en curso" el **último** registro del vecino; preregistros viejos que nunca llegaron no bloquean nuevos.

### RN4: Registro de visitas
- **RN4.1:** Una visita requiere un **vecino válido** y datos del visitante (nombre, dirección, tipo de vehículo).
- **RN4.2:** La **placa es obligatoria** salvo que el tipo de vehículo sea **Peatón**.
- **RN4.3:** Toda visita se registra con **hora del servidor** (zona horaria local de Guatemala).
- **RN4.4:** La hora de **salida** la fija el sistema al "dar salida" (no se puede dar salida dos veces).
- **RN4.5:** Estados de la visita: **Pendiente** (preregistrada) → **En curso** (ingresó) → **Finalizada** (salió).

### RN5: Datos y privacidad
- **RN5.1:** Los datos de los vecinos son confidenciales.
- **RN5.2:** Un vecino solo ve la información relacionada con sus propias visitas.
- **RN5.3:** El personal administrativo/seguridad ve la información acorde a sus módulos.
- **RN5.4:** Las operaciones sensibles (crear/editar/registrar) quedan registradas como eventos de aplicación.

### RN6: Integridad de datos
- **RN6.1:** Cada visita está ligada a un vecino, a datos de visita y al usuario que la registró.
- **RN6.2:** Los catálogos (roles, módulos, tipos de vehículo, estados) se cargan al inicializar la base.
- **RN6.3:** Los identificadores se generan automáticamente (claves autoincrementales).

### RN7: Estadísticas
- **RN7.1:** El dashboard agrega la información de las visitas que el usuario tiene permitido ver.
- **RN7.2:** Las gráficas se muestran según los módulos del usuario.

---

## Casos de Uso

### Actores

- **Vecino** — preregistra y consulta sus visitas.
- **Seguridad (Guardia)** — registra ingresos y salidas en la garita.
- **Administrativo / Administrador Total** — gestiona usuarios y consulta información.

### CU1: Iniciar Sesión
**Actores:** Todos · **Estado:** ✅ Implementado
1. El usuario ingresa su **código de usuario** y contraseña.
2. El sistema valida credenciales y genera un **token JWT** con los módulos del usuario.
3. Es redirigido a su pantalla inicial según su perfil (admin → dashboard; seguridad → registro; vecino → preregistro).
- *Alterno:* credenciales inválidas → mensaje de error.

### CU2: Preregistrar Visita y generar QR
**Actores:** Vecino · **Estado:** ✅ Implementado
1. El vecino abre **Preregistro de visitas**.
2. Elige un **visitante frecuente** (últimos 2 meses) o "Nueva visita".
3. Crea el preregistro; el sistema genera un **código QR**.
4. El vecino puede **descargar** el QR (PNG) para compartirlo con su visita.
- **Postcondición:** queda una visita **Pendiente** y el vecino ve el banner "esperando llegada".

### CU3: Cancelar Preregistro
**Actores:** Vecino · **Estado:** ✅ Implementado
1. Con una visita pendiente, el vecino pulsa **"Cancelar preregistro"** y confirma.
2. El sistema finaliza el preregistro e **invalida el QR**.
- **Postcondición:** el QR ya no sirve en la garita; el vecino puede preregistrar de nuevo.

### CU4: Registrar Ingreso en la Garita (con QR o nueva visita)
**Actores:** Seguridad, Admin · **Estado:** ✅ Implementado
1. El guardia abre **Registro de visitas**.
2. **Con QR:** ingresa/escanea el código QR → el sistema carga los datos del preregistro → confirma el ingreso.
3. **Nueva visita:** captura código único del vecino, nombre del visitante, identificación, **tipo de vehículo** y **placa** (obligatoria salvo peatón), dirección.
4. El sistema registra la visita con hora del servidor (estado **En curso**).
- *Validación:* placa obligatoria si el tipo de vehículo no es Peatón.

### CU5: Registrar Salida
**Actores:** Seguridad, Admin · **Estado:** ✅ Implementado
1. En el **Historial de visitas**, el guardia ubica una visita **En curso**.
2. Pulsa **"Dar salida"**.
3. El sistema fija la hora de salida (local) y marca la visita como **Finalizada**.

### CU6: Consultar Historial de Visitas
**Actores:** Todos (filtrado por módulo) · **Estado:** ✅ Implementado
1. El usuario abre **Historial de visitas**.
2. Aplica **búsqueda específica** (fechas, placa, estado, código de vecino) o **filtros avanzados** (visitante, vecino, tipo de vehículo, tipo de visita, etc.).
3. El sistema muestra los resultados en tabla, con paginación y píldoras de color por estado/tipo.

### CU7: Ver Dashboard de Estadísticas
**Actores:** Todos (gráficas según módulo) · **Estado:** ✅ Implementado
1. El usuario abre el **Dashboard**.
2. Ve KPIs (total, en curso, % preregistradas, visitantes únicos).
3. Navega entre pestañas de gráficas disponibles para su perfil.

### CU8: Crear Usuario
**Actores:** Administrativo, Admin · **Estado:** ✅ Implementado
1. En **Gestión de Usuarios**, elige "Crear usuario".
2. Completa nombre, correo, contraseña, **rol** y **tipo de miembro**; si es vecino, además teléfono, dirección y número de casa.
3. El sistema valida los campos (mostrando errores por campo) y crea el usuario.
- *Validación:* correo con formato válido, contraseña mínima de 6 caracteres, rol y tipo de miembro requeridos.

### CU9: Modificar Usuario
**Actores:** Administrativo, Admin · **Estado:** ✅ Implementado
1. En **Gestión de Usuarios**, elige "Modificar usuario" y busca por **idUsuario**.
2. El sistema carga los datos; el usuario edita y guarda.
- **Postcondición:** datos del usuario actualizados (con fecha de modificación).

### CU10: Cierre de sesión por inactividad
**Actores:** Todos · **Estado:** ✅ Implementado
1. Tras un periodo de inactividad configurable, el sistema cierra la sesión y redirige al login.

---

## Alcance Futuro

Funcionalidades contempladas pero **no implementadas** en esta entrega:

- **Exportación de reportes** a PDF/Excel (actualmente la información se visualiza en el dashboard).
- **Recuperación y cambio de contraseña** por el propio usuario (incluye envío de correo real;
  hoy la notificación de visita se **simula** generando un HTML, sin envío SMTP).
- **Gestión de empresas/proveedores** y responsables.
- **Notificaciones** push o por correo en tiempo real.
- **Eliminación de registros/usuarios** (hoy se manejan estados, no borrado).
- **Doble factor de autenticación (2FA)** y HTTPS gestionado.
- **Aplicación móvil nativa** y lectura de QR con la cámara del dispositivo.
- **Análisis avanzado** (predicción de afluencia, alertas por visitante frecuente).

---

## Anexos

### Catálogos del sistema

- **Tipos de vehículo:** Automóvil, Motocicleta, Peatón, Camión, Otro.
- **Estados de visita:** Pendiente, En curso, Finalizada.
- **Estados de visitante:** Activo, Vetado, Eliminado.
- **Tipos de miembro:** Administrativo, Seguridad, Vecino.

### Supuestos

1. La comunidad cuenta con acceso a internet en la garita.
2. Los usuarios usan un navegador moderno.
3. El despliegue se hace con Docker en un equipo/servidor con recursos suficientes.
4. El sistema opera en una sola zona horaria (Guatemala, UTC-6).

### Dependencias externas

- Generación del QR del lado del cliente (librería `qrcode.react`), sin servicios externos.
- No se integran sistemas legados ni APIs de terceros en esta entrega.

### Riesgos Identificados

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|:-----------:|:-------:|------------|
| Pérdida de la base de datos | Baja | Alta | Volumen persistente; *(futuro)* respaldos automáticos |
| Baja adopción del preregistro | Media | Media | Interfaz simple, QR descargable, visitantes frecuentes |
| Acceso indebido por mala asignación de módulos | Media | Alta | Revisión de `RolModulo`, control por módulo en cada ruta |
| Desfase de zona horaria | Baja | Media | Hora local fija (UTC-6) en todos los timestamps |

### Cómo ejecutar (resumen)

```bash
# 1. Clonar el repositorio
# 2. Copiar el .env del backend
cd backend/SistemaGaritaService && cp .env.example .env && cd ../..
# 3. Levantar todo
docker compose up -d
# Frontend: http://localhost:5173  |  API: http://localhost:8000/docs
```

Los datos de prueba (usuarios, visitas e historial demo para las gráficas) se cargan
**automáticamente**. Usuario administrador de ejemplo: código `1`, contraseña `supADMIN`.

---

## Control de Versiones

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 1.0 | Mayo 2026 | Documento inicial (plantilla con secciones pendientes) |
| 1.1 | Mayo 2026 | Completado y alineado a la implementación real: roles/módulos, preregistro+QR, cancelación, dashboard, despliegue Docker; se separó el alcance futuro |

---

**Documento de Especificación de Proyecto — SistemaGarita**
**Última actualización: Mayo 2026**
