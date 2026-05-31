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

> El proyecto se ejecuta **exclusivamente con Docker**. No hay instalación local ni
> pasos híbridos: se clona, se copia el `.env` y se levanta. No se necesita Python,
> Node ni `uv` en la máquina.

#### Requisitos previos
- Docker Desktop instalado y corriendo (incluye Docker Compose).

#### Pasos

```bash
# 1. Clonar/descargar el proyecto
cd SistemaGarita

# 2. Crear el .env del backend a partir del ejemplo (obligatorio)
cd backend/SistemaGaritaService
cp .env.example .env            # Linux/macOS
#   copy .env.example .env      # Windows CMD
#   Copy-Item .env.example .env # PowerShell
cd ../..

# 3. Levantar todo
docker compose up -d

# 4. Verificar estado
docker compose ps

# 5. Acceder
#    Frontend:     http://localhost:5173
#    Backend/docs: http://localhost:8000/docs
#    Base de datos: localhost:5432
```

#### Datos de prueba (automáticos)

No requiere ningún paso manual. Al levantar el stack, dos servicios *one-shot* siembran datos:
- **`seed`**: crea usuarios, preregistros y visitas llamando a la API del backend.
- **`seed-demo`**: inserta historial demo (varios meses/horas, visitantes que repiten) para que las gráficas del dashboard sean ilustrativas.

Ambos son **idempotentes** (no duplican en cada `up`). Para reiniciar con datos limpios:

```bash
docker compose down -v && docker compose up -d
```

---

## Configuración

### Variables de Entorno Backend

**Archivo:** `backend/SistemaGaritaService/.env`

El código arma la conexión a partir de variables individuales (no usa una sola `DATABASE_URL`).
Basta copiar `.env.example` a `.env`:

```env
# ============ BASE DE DATOS ============
DB_USER=postgres
DB_PASSWORD=admin
DB_HOST=db          # 'db' dentro de Docker (nombre del servicio)
DB_NAME=sistemaGarita

# ============ JWT ============
JWT_SECRET_KEY=cambia-esta-clave-por-una-larga-y-secreta-de-min-32-chars
JWT_EXPIRE_MINUTES=15
```

> En Docker, el bloque `environment:` del `docker-compose.yml` sobreescribe las
> variables `DB_*`; aun así el archivo `.env` debe existir o `docker compose up` falla.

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

# Reseembrar datos (borra y recrea: vuelven a correr seed y seed-demo)
docker compose down -v && docker compose up -d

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
