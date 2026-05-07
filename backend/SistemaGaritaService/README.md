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
│   └── bulk_create_users.py         # Carga masiva de usuarios
├── baseline_schema.sql              # Schema inicial de BD
├── pyproject.toml                   # Dependencias
├── Dockerfile                       # Configuración Docker
├── .env                             # Variables de entorno (NO commit)
└── README.md                        # Este archivo
```

## 🚀 Quick Start

### Opción 1: Docker (Recomendado)

```bash
# Desde la raíz del proyecto
docker compose up -d

# Verifica que backend está listo
curl http://localhost:8000/docs
```

### Opción 2: Local (Windows)

#### Prerrequisitos

- Python 3.13+
- PostgreSQL 15+ corriendo
- UV instalado (`pip install uv`)

#### Instalación

```bash
# Posicionarse en la carpeta del backend
cd backend/SistemaGaritaService

# Crear y activar ambiente virtual
python -m venv .venv
.venv\Scripts\activate

# Instalar dependencias
uv sync

# Configurar .env (ver abajo)
# Crear archivo .env con DATABASE_URL y JWT_SECRET_KEY

# Ejecutar migraciones (si aplica)
# python scripts/init_db.py

# Levanta el servidor
uvicorn app.main:app --reload
```

El backend estará en:
- **API**: http://localhost:8000
- **Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## ⚙️ Configuración

### Variables de Entorno (`.env`)

```env
# Base de datos PostgreSQL
DATABASE_URL=postgresql://postgres:password@localhost:5432/SistemaGarita

# JWT - IMPORTANTE: Cambiar en producción
JWT_SECRET_KEY=tu-clave-secreta-muy-segura-min-32-caracteres
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=30

# Servidor
HOST=0.0.0.0
PORT=8000
DEBUG=False
```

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

### Empresas (`/empresas`)
- `GET /empresas/search` - Buscar empresas
- `POST /empresas/create` - Crear empresa
- `PUT /empresas/update` - Actualizar empresa

### Usuarios (`/users`)
- `GET /users/search-user-by-id` - Buscar usuario por ID
- `GET /users/search-user` - Buscar usuario por correo

**Ver documentación completa en `/docs` cuando el servicio esté corriendo.**

## 👥 Carga Masiva de Usuarios

### Preparar archivo JSON

Crea `../users.json` (en `backend/users.json`):

```json
[
  {
    "password": "123456",
    "nombre": "Juan Perez",
    "direccion": "Calle 1 #123",
    "correo": "juan@example.com",
    "telefono": "5551234567",
    "noCasa": 12,
    "idRol": 4,
    "idTipoMiembro": 3
  },
  {
    "password": "654321",
    "nombre": "Maria Lopez",
    "direccion": "Calle 2 #456",
    "correo": "maria@example.com",
    "telefono": "5559876543",
    "noCasa": 25,
    "idRol": 3,
    "idTipoMiembro": 2
  }
]
```

### Ejecutar script

**Windows (desde backend/SistemaGaritaService):**

```bash
.venv\Scripts\python.exe scripts/bulk_create_users.py --input ../users.json --endpoint http://localhost:8000/auth/create-user
```

**Linux/macOS:**

```bash
python scripts/bulk_create_users.py --input ../users.json --endpoint http://localhost:8000/auth/create-user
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
# Desde raíz del proyecto
docker build -f backend/SistemaGaritaService/Dockerfile -t sisteagrita-backend .

# O usa docker-compose (más simple)
docker compose up -d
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
