# Manual de Usuario - SistemaGarita

**Sistema de Gestión de Registro de Visitas**

**Versión:** 1.0  
**Fecha:** Mayo 2026  
**Audiencia:** Vecinos, Guardias, Administradores

---

## Tabla de Contenidos

1. [Bienvenida](#bienvenida)
2. [Acceso al Sistema](#acceso-al-sistema)
3. [Según tu Rol](#según-tu-rol)
4. [Funcionalidades Principales](#funcionalidades-principales)
5. [Preguntas Frecuentes](#preguntas-frecuentes)
6. [Solución de Problemas](#solución-de-problemas)

---

## Bienvenida

¡Hola! Bienvenido a **SistemaGarita**, tu plataforma para gestionar el registro de visitas y residentes en la comunidad.

Este sistema te permite:
- ✅ Registrar la llegada y salida de visitantes
- ✅ Consultar tus propias visitas (si eres vecino)
- ✅ Buscar información de residentes y empresas
- ✅ Gestionar permisos de acceso

**Nota:** Cada usuario tiene permisos específicos según su rol. Solicita a tu administrador si necesitas acceso adicional.

---

## Acceso al Sistema

### Paso 1: Abre el navegador

En tu navegador web, ve a:

```
http://localhost:5173
```

o

```
https://sistegarita.tudominio.com  (en producción)
```

### Paso 2: Pantalla de Login

Verás esta pantalla:

```
╔════════════════════════════════╗
║     SistemaGarita - Login      ║
╠════════════════════════════════╣
║                                ║
║  Email:        [_____________] ║
║  Contraseña:   [_____________] ║
║                                ║
║           [Ingresar]           ║
║                                ║
╚════════════════════════════════╝
```

### Paso 3: Ingresa tus credenciales

1. Escribe tu **email** (ej: juan@example.com)
2. Escribe tu **contraseña** (la que te proporcionó tu administrador)
3. Haz clic en **"Ingresar"**

### Paso 4: ¡Listo!

Si todo es correcto, entrarás al dashboard principal.

---

## Según tu Rol

### 👤 ROL: VECINO (Residente)

**¿Qué puedo hacer?**

- ✅ Ver mis propias visitas registradas
- ✅ Ver información de contacto de otros vecinos (si está disponible)
- ✅ Ver mi código único de residente
- ✅ Cambiar mi contraseña

**¿Qué NO puedo hacer?**

- ❌ Crear nuevas visitas
- ❌ Ver visitas de otros vecinos
- ❌ Modificar información de otros residentes
- ❌ Acceder a gestión administrativa

**Mi Panel:**

```
┌─────────────────────────────────┐
│ Mi Código de Residente: V-12345  │
├─────────────────────────────────┤
│ Mis Últimas Visitas             │
├─────────────────────────────────┤
│ Fecha         | Visitante       │
│ 05/05 14:30   | Carlos Lopez    │
│ 04/05 09:15   | Maria García    │
│ 03/05 16:45   | TechCorp S.A.   │
└─────────────────────────────────┘
```

**Buscar mis visitas:**

1. Ve a **"Mis Visitas"**
2. Usa los filtros:
   - **Por fecha:** Selecciona rango de fechas
   - **Por nombre:** Busca visitante por nombre
3. Haz clic en **"Buscar"**

---

### 👮 ROL: GUARDIA (Seguridad)

**¿Qué puedo hacer?**

- ✅ Registrar nueva visita (entrada)
- ✅ Registrar salida de visitante
- ✅ Ver todas las visitas del día
- ✅ Buscar residentes por nombre o código
- ✅ Consultar empresas y sus responsables

**¿Qué NO puedo hacer?**

- ❌ Crear nuevos usuarios
- ❌ Modificar roles de usuarios
- ❌ Eliminar registros
- ❌ Ver información financiera

**Mi Panel:**

```
┌──────────────────────────────────┐
│         Panel Guardia             │
├──────────────────────────────────┤
│ ┌─ Crear Nueva Visita ───┐       │
│ │ Residente: [_____]     │       │
│ │ Visitante: [_____]     │       │
│ │ Empresa:   [_____]     │       │
│ │ Teléfono:  [_____]     │       │
│ │ [Registrar Entrada]    │       │
│ └────────────────────────┘       │
├──────────────────────────────────┤
│ Visitas del Hoy                  │
│ • Carlos Lopez - V-12345 - 14:30 │
│ • Maria García - V-67890 - 15:45 │
└──────────────────────────────────┘
```

**Registrar una nueva visita:**

1. Haz clic en **"Nueva Visita"**
2. Completa los campos:
   - **Residente:** Escribe nombre o código del vecino
   - **Nombre Visitante:** Nombre de la persona que entra
   - **Empresa:** Empresa del visitante (si aplica)
   - **Teléfono:** Número de contacto
   - **Motivo de visita:** Ej. "Reparación", "Entrega"

3. Haz clic en **"Registrar Entrada"**

**Registrar salida:**

1. Ve a **"Visitas Activas"**
2. Busca el visitante
3. Haz clic en **"Registrar Salida"**

---

### 🔑 ROL: ADMINISTRADOR

**¿Qué puedo hacer?**

- ✅ Todo lo que hace un Guardia
- ✅ Crear nuevos usuarios (Vecinos, Guardias, Gerentes)
- ✅ Modificar permisos de usuarios
- ✅ Ver reportes completos
- ✅ Gestionar empresas y responsables
- ✅ Acceder a configuración del sistema

**Mi Panel:**

```
┌──────────────────────────────────┐
│     Panel Administrador           │
├──────────────────────────────────┤
│ • Gestión de Usuarios            │
│ • Gestión de Empresas            │
│ • Reportes de Visitas            │
│ • Configuración del Sistema      │
│ • Respaldos                      │
│ • Usuarios Conectados            │
└──────────────────────────────────┘
```

**Crear nuevo usuario:**

1. Ve a **"Gestión de Usuarios"**
2. Haz clic en **"+ Nuevo Usuario"**
3. Completa:
   - Nombre completo
   - Email
   - Rol (Vecino, Guardia, Gerente, etc.)
   - Contraseña temporal
4. Haz clic en **"Crear"**
5. El usuario recibirá email con instrucciones

**Cambiar rol de un usuario:**

1. Ve a **"Gestión de Usuarios"**
2. Busca el usuario
3. Haz clic en **"Editar"**
4. Cambia el rol
5. Haz clic en **"Guardar"**

---

### 💼 ROL: GERENTE (Empresas)

**¿Qué puedo hacer?**

- ✅ Crear y editar empresas
- ✅ Gestionar responsables de empresa
- ✅ Ver visitas relacionadas a mis empresas
- ✅ Reportes de mis empresas

**¿Qué NO puedo hacer?**

- ❌ Crear usuarios
- ❌ Modificar roles
- ❌ Ver información de otros residentes

---

## Funcionalidades Principales

### 🔍 Búsqueda de Visitas

**Opción 1: Busca simple**

1. Haz clic en la barra de búsqueda
2. Escribe nombre de visitante o residente
3. Presiona **Enter** o haz clic en 🔍

**Opción 2: Búsqueda avanzada**

1. Haz clic en **"Filtros Avanzados"**
2. Selecciona:
   - **Fecha desde:** Ej. 01/05/2024
   - **Fecha hasta:** Ej. 07/05/2024
   - **Nombre visitante:** Búsqueda parcial
   - **Residente:** Selecciona de lista
   - **Empresa:** Selecciona de lista
3. Haz clic en **"Buscar"**

### 📊 Ver Reportes

**Como Guardia o Admin:**

1. Ve a **"Reportes"**
2. Selecciona tipo:
   - Visitas por día
   - Visitas por empresa
   - Visitantes frecuentes
   - Accesos por hora
3. Selecciona rango de fechas
4. Haz clic en **"Generar"**
5. Opción para descargar como PDF o Excel

### ⚙️ Mi Perfil

**Para cambiar tu información:**

1. Haz clic en tu nombre en la esquina superior derecha
2. Selecciona **"Mi Perfil"**
3. Puedes cambiar:
   - Teléfono
   - Dirección
   - Contraseña

**Cambiar contraseña:**

1. Ve a **"Mi Perfil"**
2. Haz clic en **"Cambiar Contraseña"**
3. Ingresa:
   - Contraseña actual
   - Nueva contraseña
   - Confirmar nueva contraseña
4. Haz clic en **"Actualizar"**

### 🚪 Cerrar Sesión

1. Haz clic en tu nombre (esquina superior derecha)
2. Selecciona **"Cerrar Sesión"**

**Nota:** Se te cerrará la sesión automáticamente después de 30 minutos de inactividad.

---

## Preguntas Frecuentes (FAQ)

### ❓ "Olvidé mi contraseña, ¿qué hago?"

**R:** Solicita a tu administrador que resetee tu contraseña. Recibirás un email con una contraseña temporal. Cámbiala en tu primer acceso.

### ❓ "¿Puedo ver las visitas de otros vecinos?"

**R:** Depende de tu rol:
- **Vecino:** NO, solo ves tus propias visitas
- **Guardia:** SÍ, ves todas las visitas
- **Administrador:** SÍ, ves todas

### ❓ "¿Cuánto tiempo se guarda el historial de visitas?"

**R:** Los registros se guardan indefinidamente en la base de datos. Puedes buscar visitas de cualquier fecha pasada.

### ❓ "¿Qué significa el código de residente?"

**R:** Es un identificador único para cada vecino, ej: V-12345. Los guardias lo usan para registrar visitas rápidamente.

### ❓ "¿Puedo registrar una visita si el residente no está?"

**R:** No directamente. Consulta a un administrador. El sistema valida que el residente exista antes de permitir el registro.

### ❓ "¿Si me equivoco al registrar una visita, se puede corregir?"

**R:** SÍ. Los administradores pueden editar o eliminar registros. Contacta a tu gestor administrativo.

### ❓ "¿El sistema notifica a los vecinos sobre mis visitas?"

**R:** NO. Las notificaciones dependen de la configuración del administrador. De todos modos, los residentes pueden consultar el sistema directamente.

### ❓ "¿Por qué se me cerró la sesión?"

**R:** El sistema cierra sesión automáticamente después de **30 minutos de inactividad**. Es por seguridad. Solo vuelve a ingresar.

### ❓ "¿Puedo acceder desde mi celular?"

**R:** SÍ. Abre el navegador del teléfono e ingresa a la misma dirección que en computadora. Funciona en Chrome, Safari, Firefox, etc.

### ❓ "¿Dónde veo mis datos guardados?"

**R:** Tu información está segura en servidores protegidos. Accedes a través del sistema con tu email y contraseña.

---

## Solución de Problemas

### 🔴 "No puedo ingresar al sistema"

**Intenta esto:**

1. Verifica que escribiste bien tu **email** y **contraseña**
2. Revisa mayúsculas/minúsculas
3. Asegúrate de tener **conexión a internet**
4. Limpia el caché del navegador:
   - Presiona `Ctrl + Shift + Supr`
   - Selecciona "Cookies y datos en caché"
   - Haz clic en "Borrar"
5. Intenta con otro navegador (Chrome, Firefox, Edge)

**Si aún no funciona:** Contacta a tu administrador

---

### 🔴 "Me sale error '404 - Página no encontrada'"

**Intenta esto:**

1. Verifica la dirección URL en la barra del navegador
2. Debe ser: `http://localhost:5173` o tu dominio configurado
3. Intenta actualizar (F5 o Ctrl+R)
4. Borra caché: `Ctrl + Shift + Supr`

**Si persiste:** El servidor podría estar caído. Contacta a IT.

---

### 🔴 "No puedo registrar una nueva visita"

**Causas posibles:**

1. **No tienes permiso:** Solo Guardias y Administradores pueden crear visitas
2. **El residente no existe:** Verifica el código o nombre
3. **Campos obligatorios vacíos:** Completa todos los campos obligatorios (*)
4. **Error de servidor:** Intenta más tarde o recarga la página

**Solución:**

- Si eres vecino, pide a un guardia que lo haga
- Si eres guardia, verifica que estés ingresando datos válidos
- Si sigue fallando, contacta a tu administrador

---

### 🔴 "El navegador es muy lento"

**Intenta esto:**

1. Cierra pestañas innecesarias
2. Limpia caché: `Ctrl + Shift + Supr`
3. Reinicia el navegador
4. Prueba con una conexión diferente (wifi vs. datos)
5. Prueba en otro navegador

**Si es problema de servidor:** Los administradores pueden revisar la carga del sistema.

---

### 🔴 "Se me olvidó mi código de residente"

**¿Qué hacer?**

1. Haz clic en **"Mi Perfil"** (esquina superior derecha)
2. Tu código aparece en el panel: "Código de Residente: V-XXXXX"
3. También recibirás este código en el email de bienvenida

**Si no lo encuentras:** Solicita a un administrador que te lo confirme.

---

## Consejos de Seguridad

### 🔒 Protege tu contraseña

- ✅ NO la compartas con nadie
- ✅ Cámbiala regularmente
- ✅ Usa una contraseña fuerte (min. 8 caracteres, con números y símbolos)
- ✅ NO la escribas en papeles
- ✅ Cierra sesión cuando termines

### 🔒 Protege tu sesión

- ✅ Cierra el navegador después de usar el sistema en computadoras públicas
- ✅ NO dejes la sesión abierta sin supervisión
- ✅ El sistema te desconecta automáticamente después de 30 minutos

### 🔒 Datos personales

- ✅ Revisa regularmente tus datos en "Mi Perfil"
- ✅ Reporta si ves información incorrecta a tu administrador
- ✅ Cambia tu contraseña si crees que fue comprometida

---

## Contacto y Soporte

### 📧 ¿Necesitas ayuda?

**Comunícate con tu Administrador del Sistema:**

- **Email:** admin@sistegarita.com
- **Teléfono:** +57 (XX) XXXX-XXXX
- **Horario:** Lunes a Viernes, 8am - 5pm

### 📞 Reportar un problema

Cuando reportes un problema, incluye:

1. **Tu nombre y rol**
2. **Qué intentabas hacer**
3. **Qué error obtuviste (screenshot si es posible)**
4. **Cuándo ocurrió**
5. **Qué navegador usas** (Chrome, Firefox, Safari, etc.)

---

## Tips y Trucos

### ⚡ Atajo de teclado

- **Ctrl + F:** Buscar en la página
- **Ctrl + P:** Imprimir reporte
- **Esc:** Cerrar modal/popup
- **Enter:** Confirmar formulario

### ⚡ Búsqueda rápida

- Escribe "**V-**" para buscar por código de residente
- Escribe nombre parcial para búsqueda automática
- Usa filtros avanzados para búsquedas complejas

### ⚡ Copia de datos

- Haz clic derecho en la tabla → "Copiar"
- O usa Ctrl+C en muchos navegadores
- Pega en Excel o Word

---

## Glosario

| Término | Significado |
|---------|------------|
| **Vecino** | Residente de la comunidad |
| **Visitante** | Persona que entra a visitar |
| **Guardia** | Personal de seguridad que registra entradas/salidas |
| **Empresa** | Compañía prestadora de servicios (plomería, electricidad, etc.) |
| **Responsable** | Persona encargada de la empresa |
| **Rol** | Tipo de usuario (Vecino, Guardia, Admin, etc.) |
| **Token/Sesión** | Conexión activa en el sistema |
| **Código de Residente** | Identificador único (V-12345) |
| **Reporte** | Documento con información de visitas |

---

## Últimas Notas

- 📱 **Aplicación web:** Funciona en PC, tablet y celular
- 🌐 **Sin instalación:** Solo necesitas navegador y conexión
- 🔐 **Segura:** Todos los datos están encriptados
- ⚡ **Rápida:** Optimizada para máxima velocidad
- 📞 **Soporte:** Tu administrador está aquí para ayudarte

---

**¡Gracias por usar SistemaGarita!**

Si tienes sugerencias o feedback, no dudes en compartirlo con tu administrador.

---

**Última actualización:** Mayo 2026  
**Versión:** 1.0  
**Soporte:** admin@sistegarita.com
