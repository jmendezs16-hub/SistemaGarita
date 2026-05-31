# SistemaGarita Backend

Backend FastAPI para el sistema de gestión de registro de visitas y residentes. Proporciona autenticación JWT, gestión de usuarios, registro de visitas, gestión de empresas y autorización basada en roles.

## 🎯 Características

- ✅ Autenticación JWT con tokens seguros
- ✅ Gestión de usuarios y roles (vecino, guardia, administrador)
- ✅ Registro detallado de visitas (llegada/salida)
- ✅ Gestión de empresas y responsables
- ✅ Búsqueda y filtrado de registros
- ✅ Encriptación de datos sensibles
- ✅ Control de acceso basado en roles (RBAC)
- ✅ API RESTful con documentación auto-generada
- ✅ Logging de operaciones (POST/PUT con error handling)

## 🛠 Tecnologías

- **Python 3.13+**
- **FastAPI** - Framework web moderno y performante
- **SQLAlchemy** - ORM para base de datos
- **PostgreSQL 15** - Base de datos relacional
- **Python-JOSE** - Manejo de tokens JWT
- **Pydantic** - Validación de datos
- **UV** - Package manager optimizado para Python

## 📁 Estructura del Proyecto

```plaintext
SistemaGaritaService/
├── app/
│   ├── __init__.py
│   ├── main.py                      # Aplicación principal FastAPI
│   ├── config.py                    # Configuración global
│   ├── db/
│   │   └── database.py              # Configuración PostgreSQL
│   ├── models/
│   │   ├── user.py                  # Modelo de usuarios
│   │   ├── registrosAplicacion.py   # Modelo de visitas
│   │   └── rolModulo.py             # Modelo de roles/módulos
│   ├── routes/
│   │   ├── auth_routes.py           # Endpoints de autenticación
│   │   ├── log_routes.py            # Endpoints de registro de visitas
│   │   ├── empresa_routes.py        # Endpoints de empresas
│   │   └── ...más rutas             # Otros endpoints
│   ├── services/
│   │   ├── auth_service.py          # Lógica de autenticación
│   │   ├── log_service.py           # Lógica de visitas/búsqueda
│   │   └── ...más servicios         # Otros servicios
│   └── utils/                       # Funciones auxiliares
├── scripts/
│   ├── bulk_create_users.py         # Carga masiva de usuarios
│   └── bulk_create_visits.py        # Carga masiva de preregistros/registros
├── pyproject.toml                   # Dependencias (gestionadas con uv)
├── uv.lock                          # Lockfile (debe coincidir con pyproject.toml)
├── DockerFile                       # Imagen Docker del backend
├── .env.example                     # Plantilla de variables → copiar a .env
├── .env                             # Variables reales (NO se versiona)
└── README.md                        # Este archivo

# Nota: baseline_schema.sql vive en backend/ (un nivel arriba), montado por docker-compose.
```

## 🚀 Quick Start

El backend **solo se ejecuta con Docker** (no hay modo local/híbrido). Desde la raíz del proyecto:

```bash
# 1. Copiar el .env (ver sección Configuración)
cp .env.example .env          # en backend/SistemaGaritaService

# 2. Levantar todo el stack
docker compose up -d

# 3. Verificar que el backend está listo
curl http://localhost:8000/docs
```

El backend estará en:
- **API**: http://localhost:8000
- **Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

> El código se monta como volumen: para aplicar cambios en `.py` basta
> `docker compose restart backend` (no requiere reconstruir la imagen).

## ⚙️ Configuración

### Variables de Entorno (`.env`)

Copia `.env.example` a `.env` antes de levantar el servicio. El código
(`app/db/database.py`) arma la URI de conexión a partir de estas variables
**individuales** (no usa una sola `DATABASE_URL`):

```env
# Conexión a PostgreSQL
DB_USER=postgres
DB_PASSWORD=admin
DB_HOST=db          # 'db' dentro de Docker; 'localhost' si corres el backend fuera de Docker
DB_NAME=sistemaGarita

# JWT - IMPORTANTE: cambiar en cualquier entorno real
JWT_SECRET_KEY=tu-clave-secreta-muy-segura-min-32-caracteres
JWT_EXPIRE_MINUTES=15
```

> En Docker, el bloque `environment:` del `docker-compose.yml` sobreescribe las
> variables `DB_*`. Aun así el archivo `.env` debe **existir** o `docker compose up`
> falla por el `env_file`.

### Roles Disponibles

| ID | Rol | Descripción |
|----|-----|-------------|
| 3 | Administrador | Acceso total |
| 4 | Vecino | Acceso limitado (solo propios datos) |
| 5 | Guardia | Gestión de visitas |
| 6 | Gerente | Gestión de empresas |
| 7 | Supervisor | Gestión avanzada |

## 📊 API Endpoints

### Autenticación (`/auth`)
- `POST /auth/login` - Iniciar sesión
- `POST /auth/create-user` - Crear usuario
- `POST /auth/logout` - Cerrar sesión
- `GET /auth/validate-token` - Validar token

### Visitas (`/logs`, `/visits`)
- `GET /logs/search-log-visits` - Buscar visitas con filtros
- `GET /visits/search-all-visits-by-neighbor` - Visitas de un vecino
- `POST /logs/create-log` - Registrar nueva visita

### Usuarios (`/users`)
- `GET /users/search-user-by-id` - Buscar usuario por ID
- `GET /users/search-user` - Buscar usuario por correo

**Ver documentación completa en `/docs` cuando el servicio esté corriendo.**

## 👥 Datos de prueba (carga automática)

No hay que hacer nada a mano. Al levantar el stack, los servicios **`seed`** y
**`seed-demo`** del `docker-compose.yml` crean automáticamente usuarios, visitas y
un historial demo (idempotente, no duplica). Los scripts viven en `scripts/` y los
datos base en `backend/` (`users.json`, `preregistros.json`, `registros_normales.json`);
el historial demo está en `backend/demo_seed.sql`.

Para reiniciar con datos limpios:

```bash
docker compose down -v && docker compose up -d
```

## 🔍 Debugging

### Ver logs en tiempo real (Docker)

```bash
docker compose logs -f backend
```

### Ver errores

```bash
# Con reload mode (desarrollo)
uvicorn app.main:app --reload --log-level debug
```

## 📝 Notas Técnicas

### Autenticación
- Los tokens JWT tienen expiración configurable (`JWT_EXPIRE_MINUTES`)
- Las contraseñas se encriptan con algoritmo seguro
- El token se envía en header: `Authorization: Bearer <token>`

### Filtrado de Visitas
- Vecinos (rol 4) solo ven sus propias visitas
- Administradores ven todas las visitas
- La búsqueda soporta filtros por fecha, vecino, empresa, etc.

### Error Logging
- Todas las operaciones POST/PUT se registran
- Los errores se loguean con nivel "ERROR"
- Los mensajes se limpian de acentos para compatibilidad

## 🧪 Testing

```bash
# Ejecutar pruebas
pytest

# Con coverage
pytest --cov=app
```

## 🐳 Deployment con Docker

El `Dockerfile` está pre-configurado para construir la imagen:

```bash
# Build directo (nota: el archivo se llama "DockerFile" con F mayúscula)
docker build -f backend/SistemaGaritaService/DockerFile -t sistemagarita-backend backend/SistemaGaritaService

# O usa docker-compose (más simple y recomendado)
docker compose up -d --build backend
```

## 📚 Referencias

- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [SQLAlchemy](https://www.sqlalchemy.org/)
- [JWT RFC 7519](https://tools.ietf.org/html/rfc7519)

## 🤝 Contribuir

1. Mantén PEP 8
2. Documenta funciones con docstrings
3. Agrega pruebas para nuevas features
4. Sigue la estructura de carpetas existente
