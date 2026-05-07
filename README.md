# SistemaGarita - Visitor Management System

## 🚀 Inicio Rápido

### Levanta el stack completo (3 servicios):
```bash
docker compose up -d
```

Esto inicia:
- **db**: PostgreSQL 15 (puerto 5432)
- **backend**: FastAPI (puerto 8000)
- **frontend**: React + Vite (puerto 5173)

---

## 👥 Carga de Usuarios (Seed Data)

El script `scripts/bulk_create_users.py` carga usuarios masivamente a la base de datos.

### ⚠️ Nota Importante
El `.bat` es **solo para Windows**. Los contenedores Docker corren **Linux**, así que necesitas ejecutar el script Python de manera diferente.

---

## Opción 1: Manual (Recomendado ✅)

**Ventajas:**
- Control total sobre cuándo se cargan los usuarios
- No duplica usuarios si reinician los contenedores
- Más predecible para desarrollo

**Pasos:**

1. Levanta Docker:
   ```bash
   docker compose up -d
   ```

2. Espera a que levante (5-10 segundos)

3. Carga los usuarios desde tu host (Windows):
   ```bash
   cd backend/SistemaGaritaService
   .venv/Scripts/python.exe scripts/bulk_create_users.py --input ../../users.json --endpoint http://localhost:8000/auth/create-user
   ```

---

## Opción 2: Automático (con Docker profile)

**Ventajas:**
- Una línea de comando para todo
- Apto para CI/CD

**Desventajas:**
- Puede duplicar usuarios si ejecutas múltiples veces
- Menos control

**Pasos:**

1. Levanta Docker:
   ```bash
   docker compose up -d
   ```

2. Carga usuarios con profile:
   ```bash
   docker compose --profile seed up seed_users
   ```

---

## 📋 Estructura de Servicios

```yaml
db:
  - PostgreSQL 15
  - Puerto: 5432
  - Base de datos: SistemaGarita
  - Health check: pg_isready

backend:
  - FastAPI + SQLAlchemy
  - Puerto: 8000
  - Health check: GET /docs
  - Depende de: db (healthy)

frontend:
  - React 18 + Vite
  - Puerto: 5173
  - Depende de: backend (running)

seed_users (opcional, con --profile seed):
  - Ejecuta bulk_create_users.py
  - Se detiene después de completar
```

---

## 🔍 Verificación

### Ver logs en tiempo real:
```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db
```

### Acceso directo:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000/docs
- **Base de datos**: postgresql://postgres:password@localhost:5432/SistemaGarita

---

## 🛑 Detener todo:
```bash
docker compose down
```

### Detener y limpiar volúmenes (elimina datos):
```bash
docker compose down -v
```

---

## 📝 Variables de Entorno

El `docker-compose.yml` ya está configurado con:
- `VITE_BASE_URL_SISTEMAGARITASERVICE=http://localhost:8000` (frontend)
- Credenciales PostgreSQL (ver compose)

---

## ✨ Recomendación

Para desarrollo local, usa **Opción 1 (Manual)**:
- Más control
- No sorpresas con duplicación de datos
- Más fácil de debuggear

