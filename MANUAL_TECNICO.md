# Manual Técnico - SistemaGarita

**Sistema de Gestión de Registro de Visitas y Residentes**

**Versión:** 1.0  
**Fecha:** Mayo 2026  
**Audiencia:** Desarrolladores, DevOps, Administradores de sistemas

---

## Tabla de Contenidos

1. [Introducción](#introducción)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Requisitos Técnicos](#requisitos-técnicos)
4. [Instalación](#instalación)
5. [Configuración](#configuración)
6. [Deployment](#deployment)
7. [API Endpoints](#api-endpoints)
8. [Base de Datos](#base-de-datos)
9. [Seguridad](#seguridad)
10. [Monitoreo y Logs](#monitoreo-y-logs)
11. [Troubleshooting](#troubleshooting)

---

## Introducción

SistemaGarita es una solución completa para la gestión de registro de visitas en conjuntos residenciales. El sistema controla:

- Registro de entrada y salida de visitantes
- Gestión de usuarios (vecinos, guardias, administradores)
- Control de acceso basado en roles
- Búsqueda y filtrado de registros
- Gestión de empresas y responsables

El sistema está diseñado para ser escalable, seguro y fácil de mantener.

---

## Arquitectura del Sistema

### Stack Tecnológico

```
┌─────────────────────────────────────────────┐
│           Frontend (React 18 + Vite)        │
│         Puerto: 5173 | Node 20-alpine       │
├─────────────────────────────────────────────┤
│           Backend (FastAPI)                 │
│         Puerto: 8000 | Python 3.13-slim     │
├─────────────────────────────────────────────┤
│      Base de Datos (PostgreSQL 15)          │
│         Puerto: 5432 | Linux image          │
└─────────────────────────────────────────────┘
```

### Componentes Principales

#### 1. Frontend (React + Vite)
- **Ubicación:** `/frontend`
- **Puerto:** 5173
- **Tecnologías:**
  - React 18 para UI
  - Vite como bundler
  - Material-UI 5 para componentes
  - React Query para caché de datos
  - Context API para autenticación

#### 2. Backend (FastAPI)
- **Ubicación:** `/backend/SistemaGaritaService`
- **Puerto:** 8000
- **Tecnologías:**
  - FastAPI para REST API
  - SQLAlchemy para ORM
  - Pydantic para validación
  - Python-JOSE para JWT
  - PostgreSQL como BD

#### 3. Base de Datos (PostgreSQL)
- **Ubicación:** Contenedor Docker o servidor externo
- **Puerto:** 5432
- **Base:** `SistemaGarita`
- **Versión:** PostgreSQL 15+

---

## Requisitos Técnicos

### Desarrollo Local

```bash
# Mínimo recomendado
- Windows 10/11 o Linux
- Python 3.13+
- Node.js 20+
- PostgreSQL 15+
- Docker Desktop (para contenedores)
- Git

# Software
- VS Code o IDE similar
- Postman o Insomnia (para pruebas API)
- pgAdmin (opcional, para BD)
```

### Producción

```bash
- Servidor Linux (Ubuntu 22.04+ recomendado)
- Docker & Docker Compose
- 4GB RAM mínimo
- 20GB almacenamiento
- Certificado SSL/TLS
- Firewall configurado
```

---

## Instalación

### Opción 1: Docker (Recomendado)

#### Requisitos previos
- Docker Desktop instalado y corriendo
- docker-compose instalado

#### Pasos

```bash
# 1. Clonar/descargar el proyecto
cd tu-directorio
cd SistemaGarita

# 2. Levantar los 3 servicios
docker compose up -d

# 3. Esperar 10-15 segundos a que levante todo

# 4. Verificar que todo está corriendo
docker compose ps

# 5. Acceder
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/docs
- Base de datos: localhost:5432
```

#### Cargar datos de prueba

```bash
# Opción A: Manual (recomendado)
cd backend/SistemaGaritaService
.venv\Scripts\python.exe scripts/bulk_create_users.py --input ../../users.json

# Opción B: Con Docker profile
docker compose --profile seed up seed_users
```

### Opción 2: Instalación Local (Windows)

#### Backend

```bash
# 1. Ir a la carpeta backend
cd backend/SistemaGaritaService

# 2. Crear ambiente virtual
python -m venv .venv

# 3. Activar ambiente
.venv\Scripts\activate

# 4. Instalar dependencias
pip install -r requirements.txt
# o con UV
uv sync

# 5. Configurar .env (ver sección Configuración)
# Crear archivo .env en backend/SistemaGaritaService

# 6. Ejecutar servidor
uvicorn app.main:app --reload
```

#### Frontend

```bash
# 1. Ir a la carpeta frontend
cd frontend

# 2. Instalar dependencias
npm install

# 3. Crear .env.local (ver sección Configuración)

# 4. Ejecutar dev server
npm run dev
```

---

## Configuración

### Variables de Entorno Backend

**Archivo:** `backend/SistemaGaritaService/.env`

```env
# ============ BASE DE DATOS ============
DATABASE_URL=postgresql://postgres:password@localhost:5432/SistemaGarita
# Formato: postgresql://usuario:password@host:puerto/base_datos

# ============ JWT ============
JWT_SECRET_KEY=tu-clave-secreta-super-segura-min-32-caracteres
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=30
# Cambiar SECRET_KEY en producción: generar con: openssl rand -hex 32

# ============ SERVIDOR ============
HOST=0.0.0.0
PORT=8000
DEBUG=False
# En producción: DEBUG=False siempre

# ============ LOGS ============
LOG_LEVEL=INFO
# Opciones: DEBUG, INFO, WARNING, ERROR, CRITICAL
```

### Variables de Entorno Frontend

**Archivo:** `frontend/.env.local`

```env
# Configuración Vite
VITE_BASE_URL_SISTEMAGARITASERVICE=http://localhost:8000
# En producción: https://api.sistegarita.com (tu dominio)

VITE_APP_NAME=SistemaGarita
VITE_TIMEOUT_MINUTOS=30
```

### Base de Datos - Configuración

**Archivo:** `backend/baseline_schema.sql`

Este archivo se ejecuta automáticamente en Docker al crear el contenedor PostgreSQL.

Para ejecutar manualmente:

```bash
# Conectarse a PostgreSQL
psql -U postgres -h localhost -d SistemaGarita -f baseline_schema.sql
```

---

## Deployment

### En Docker (Local)

```bash
# Verificar que docker-compose.yml está en raíz
docker compose config  # Valida el archivo

# Levantar servicios
docker compose up -d

# Ver logs
docker compose logs -f

# Parar servicios
docker compose down

# Parar y limpiar volúmenes
docker compose down -v
```

### En Servidor Linux (Producción)

#### 1. Preparar servidor

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Instalar Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Agregar usuario a docker group
sudo usermod -aG docker $USER
newgrp docker
```

#### 2. Deploy del proyecto

```bash
# Clonar proyecto
git clone <tu-repo> /opt/sistegarita
cd /opt/sistegarita

# Configurar variables en producción
cp backend/SistemaGaritaService/.env.example backend/SistemaGaritaService/.env
nano backend/SistemaGaritaService/.env
# Editar DATABASE_URL, JWT_SECRET_KEY, etc.

# Levantar
docker compose -f docker-compose.yml up -d

# Verificar
docker compose ps
curl http://localhost:8000/docs
```

#### 3. Certificado SSL (Nginx reverse proxy)

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtener certificado Let's Encrypt
sudo certbot certonly --standalone -d sistegarita.com
```

---

## API Endpoints

### Autenticación (`/auth`)

| Método | Endpoint | Descripción | Parámetros |
|--------|----------|-------------|-----------|
| POST | `/auth/login` | Iniciar sesión | correo, password |
| POST | `/auth/create-user` | Crear usuario | nombre, correo, password, etc. |
| POST | `/auth/logout` | Cerrar sesión | - |
| GET | `/auth/validate-token` | Validar token | - |

**Ejemplo Login:**
```bash
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"usuario@example.com","password":"123456"}'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "nombre": "Juan Perez",
    "correo": "juan@example.com",
    "idRol": 4,
    "codigoUnicoVecino": "V-12345"
  }
}
```

### Visitas (`/logs`, `/visits`)

| Método | Endpoint | Descripción | Rol requerido |
|--------|----------|-------------|---------------|
| GET | `/logs/search-log-visits` | Buscar visitas con filtros | 3,5,6,7 |
| GET | `/visits/search-all-visits-by-neighbor` | Visitas de vecino específico | 3,4,5,6,7 |
| POST | `/logs/create-log` | Registrar nueva visita | 5 (guardia) |
| PUT | `/logs/update-log` | Actualizar visita | 5 (guardia) |

**Ejemplo - Crear visita:**
```bash
curl -X POST "http://localhost:8000/logs/create-log" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "idVecino": 1,
    "nombreVisitante": "Carlos Lopez",
    "empresaVisitante": "TechCorp",
    "telefonoVisitante": "5551234567",
    "fechaVisita": "2024-05-07T14:30:00",
    "descripcion": "Visitante"
  }'
```

### Empresas (`/empresas`)

| Método | Endpoint | Descripción | Rol requerido |
|--------|----------|-------------|---------------|
| GET | `/empresas/search` | Buscar empresas | 3,6,7 |
| POST | `/empresas/create` | Crear empresa | 3,6,7 |
| PUT | `/empresas/update` | Actualizar empresa | 3,6,7 |
| DELETE | `/empresas/delete` | Eliminar empresa | 3 |

### Usuarios (`/users`)

| Método | Endpoint | Descripción | Rol requerido |
|--------|----------|-------------|---------------|
| GET | `/users/search-user-by-id` | Buscar por ID | 3,4,5,6,7 |
| GET | `/users/search-user` | Buscar por correo | 3,5,6,7 |
| PUT | `/users/update-user` | Actualizar usuario | 3 |

**Ver documentación completa en:** `http://localhost:8000/docs` (Swagger UI)

---

## Base de Datos

### Esquema Principal

```sql
-- Usuarios
users (id, nombre, correo, password_hash, idRol, ...)

-- Roles y módulos
rolModulo (id, idRol, idModulo, ...)

-- Registro de visitas
registrosAplicacion (id, idVecino, nombreVisitante, 
                     empresaVisitante, fechaVisita, ...)

-- Empresas
empresas (id, nombre, descripcion, ...)

-- Responsables
responsables (id, idEmpresa, nombre, correo, ...)
```

### Roles Disponibles

```sql
SELECT * FROM rolModulo WHERE id IN (3,4,5,6,7);

-- id=3: Administrador (acceso total)
-- id=4: Vecino (acceso limitado)
-- id=5: Guardia (gestión de visitas)
-- id=6: Gerente (gestión de empresas)
-- id=7: Supervisor (gestión avanzada)
```

### Backup y Restore

**Backup manual:**
```bash
docker compose exec db pg_dump -U postgres SistemaGarita > backup.sql
```

**Restaurar:**
```bash
docker compose exec -T db psql -U postgres SistemaGarita < backup.sql
```

**Backup automático (Linux):**
```bash
# Crear script cron
0 2 * * * docker compose exec -T db pg_dump -U postgres SistemaGarita > /backups/sistegarita-$(date +\%Y\%m\%d).sql
```

---

## Seguridad

### Autenticación

- **JWT Tokens:** Válidos por 30 minutos (configurable)
- **Contraseñas:** Encriptadas con bcrypt
- **Token Storage:** LocalStorage en frontend (considerar sessionStorage en producción)

### Autorización

- **RBAC:** Control de acceso basado en roles
- **Filtrado de datos:** Vecinos ven solo sus datos
- **Logs:** Todas las operaciones POST/PUT quedan registradas

### Mejores Prácticas en Producción

```bash
# 1. Cambiar JWT_SECRET_KEY
openssl rand -hex 32
# Copiar valor a .env

# 2. Usar HTTPS/SSL
# Certificado Let's Encrypt recomendado

# 3. Firewall
- Puerto 80 (HTTP) → Redirigir a 443
- Puerto 443 (HTTPS) → Abierto al público
- Puerto 5432 (PostgreSQL) → Solo localhost o VPN privada
- Puerto 5173 (Frontend) → Acceso público

# 4. Rate limiting
# Implementar en Nginx/reverse proxy

# 5. CORS configurado
# Solo permitir dominios de confianza
```

### Headers de Seguridad

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
```

---

## Monitoreo y Logs

### Logs en Docker

```bash
# Ver logs en tiempo real
docker compose logs -f

# Ver logs específicos de un servicio
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db

# Últimas 100 líneas
docker compose logs --tail 100 backend

# Con timestamp
docker compose logs -f --timestamps backend
```

### Niveles de Log Backend

```python
# En app/config.py o logger
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

# Niveles disponibles:
# DEBUG - Info detallada para diagnóstico
# INFO - Operaciones normales
# WARNING - Algo inusual pero no error
# ERROR - Error de ejecución
# CRITICAL - Error severo, sistema podría fallar
```

### Monitoreo de Recursos

```bash
# Ver uso de recursos de contenedores
docker stats

# Detalle de un contenedor
docker inspect sistegarita-backend-1
```

### Health Checks

Los servicios en docker-compose tienen health checks configurados:

```bash
# Ver estado
docker compose ps

# Forzar health check
docker-compose exec backend curl http://localhost:8000/docs

# Para database
docker-compose exec db pg_isready -U postgres
```

---

## Troubleshooting

### Error: "Cannot connect to database"

```bash
# 1. Verificar si PostgreSQL está corriendo
docker compose ps db

# 2. Verificar logs de BD
docker compose logs db

# 3. Probar conexión
docker compose exec db pg_isready -U postgres

# 4. Revisar DATABASE_URL en .env
# Debe estar en formato: postgresql://user:pass@host:5432/db

# 5. Verificar credenciales en docker-compose.yml
```

### Error: "Port already in use"

```bash
# Ver qué proceso usa el puerto
netstat -ano | findstr :8000  # Windows
lsof -i :8000                 # Linux/Mac

# Matar proceso (Windows)
taskkill /PID <PID> /F

# O cambiar puerto en docker-compose.yml
# Cambiar "8000:8000" a "8001:8000"
```

### Frontend no conecta a Backend

```bash
# 1. Verificar VITE_BASE_URL_SISTEMAGARITASERVICE en .env.local
# Debe ser: http://localhost:8000

# 2. En producción, cambiar a https://api.tudominio.com

# 3. Verificar CORS en backend
# app/main.py debe tener origins configurado

# 4. Ver logs del navegador (F12 → Console)
```

### JWT Token expirado

```bash
# Usuario necesita hacer login nuevamente
# El frontend detecta token expirado y redirige a Login

# Cambiar duración en backend .env:
JWT_EXPIRE_MINUTES=60  # De 30 a 60 minutos, por ejemplo
```

### Base de datos corrupta

```bash
# 1. Hacer backup
docker compose exec db pg_dump -U postgres SistemaGarita > backup.sql

# 2. Eliminar volumen
docker compose down -v

# 3. Reconstruir
docker compose up -d

# 4. Restaurar si hay backup
docker compose exec -T db psql -U postgres SistemaGarita < backup.sql
```

---

## Comandos Útiles Resumen

```bash
# Levantar
docker compose up -d

# Parar
docker compose stop

# Parar y eliminar
docker compose down

# Eliminar volúmenes (CUIDADO: borra datos)
docker compose down -v

# Ver estado
docker compose ps

# Ver logs
docker compose logs -f [servicio]

# Ejecutar comando en contenedor
docker compose exec backend bash
docker compose exec db psql -U postgres

# Cargar usuarios de prueba
.venv\Scripts\python.exe scripts/bulk_create_users.py --input ../../users.json

# Reconstruir imagen
docker compose build --no-cache backend

# Limpiar recursos no usados
docker system prune -a
```

---

## Soporte y Documentación

- **API Docs:** http://localhost:8000/docs (Swagger)
- **ReDoc:** http://localhost:8000/redoc
- **GitHub:** [Tu repositorio]
- **Issues:** Reportar en GitHub Issues

---

**Última actualización:** Mayo 2026  
**Versión:** 1.0
