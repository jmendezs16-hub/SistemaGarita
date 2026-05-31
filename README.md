# SistemaGarita — Sistema de Gestión de Visitas

Stack completo (PostgreSQL + FastAPI + React/Vite) orquestado con Docker Compose.
Al levantarlo, la base de datos se crea con su esquema y se cargan datos de prueba
**automáticamente**. No necesitas tener Python ni Node instalados en tu máquina,
solo Docker.

---

## ✅ Requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (incluye Docker Compose v2).
  - Verifica con: `docker compose version`

Eso es todo. Python, Node, `uv` y las dependencias viven **dentro de los contenedores**.

---

## 🚀 Puesta en marcha (clonar y correr)

```bash
# 1. Clona el repositorio
git clone <url-del-repo>
cd ProyectoFinalGarita

# 2. Crea el archivo .env del backend a partir del ejemplo
#    (es OBLIGATORIO: docker-compose lo exige vía env_file)
cd backend/SistemaGaritaService
cp .env.example .env            # Linux/macOS
#   copy .env.example .env      # Windows CMD
#   Copy-Item .env.example .env # PowerShell
cd ../..

# 3. Levanta todo
docker compose up -d
```

Eso inicia **cuatro** componentes:

| Servicio   | Qué es                         | Puerto | Notas |
|------------|--------------------------------|--------|-------|
| `db`       | PostgreSQL 15                  | 5432   | Crea el esquema desde `backend/baseline_schema.sql` al inicializarse |
| `backend`  | FastAPI + SQLAlchemy           | 8000   | Espera a que `db` esté *healthy* |
| `frontend` | React + Vite                   | 5173   | Espera a que `backend` esté *healthy* |
| `seed`     | Job de carga de datos (1 vez)  | —      | Carga usuarios y visitas vía API; luego termina (`Exited (0)`) |

Cuando todo esté listo:

- **Frontend** → http://localhost:5173
- **API / Swagger** → http://localhost:8000/docs
- **Base de datos** → `postgresql://postgres:admin@localhost:5432/sistemaGarita`

> El contenedor `sistema_garita_seed` aparecerá como **`Exited (0)`** tras terminar.
> Eso es lo **correcto**: es un trabajo de una sola ejecución, no un servicio caído.

---

## 🌱 Carga de datos (seed) — automática

No tienes que correr ningún `.bat` ni script manualmente. El servicio `seed` del
`docker-compose.yml`:

1. Espera a que el backend esté *healthy*.
2. Llama a la API (`/auth/create-user` y endpoints de visitas) para cargar
   `backend/users.json`, `backend/preregistros.json` y `backend/registros_normales.json`.
3. Deja un marcador en un volumen (`seed_state`) para **no duplicar datos** en cada `up`.

**Comportamiento según el comando:**

| Comando                          | Qué pasa con el seed |
|----------------------------------|----------------------|
| `docker compose up -d` (1ª vez)  | Crea tablas + carga datos |
| `docker compose up -d` (después) | Detecta el marcador → **omite** el seed (no duplica) |
| `docker compose down`            | Conserva DB y marcador → al volver a subir, omite el seed |
| `docker compose down -v`         | Borra DB **y** marcador → al subir, **re-siembra limpio** |

Ver el resultado del seed:

```bash
docker compose logs seed
```

### Usuario para iniciar sesión (datos de prueba)

El seed crea 5 usuarios. El administrador para login es:

- **Código de usuario:** `1`
- **Contraseña:** `supADMIN`

---

## 🔄 ¿Cuándo hay que reconstruir la imagen?

Esta es la duda más común. **No** recompilas en cada cambio:

| Tipo de cambio                                   | Comando |
|--------------------------------------------------|---------|
| Código backend (`.py`)                           | `docker compose restart backend` (el código está montado como volumen) |
| Código frontend                                  | Nada — Vite recarga solo |
| Variables de entorno / puertos / `docker-compose.yml` | `docker compose up -d` |
| `DockerFile` o dependencias (`pyproject.toml` / `uv.lock`) | `docker compose up -d --build backend` |
| `baseline_schema.sql` o resetear la base         | `docker compose down -v && docker compose up -d` |

> El backend corre con `fastapi run` (modo producción, **sin** auto-reload). Si
> quieres recarga automática al guardar, cambia el `command` del servicio a
> `uv run fastapi dev app/main.py --host 0.0.0.0 --port 8000`.

---

## 🔍 Comandos útiles

```bash
# Estado de los contenedores
docker compose ps

# Logs en vivo
docker compose logs -f backend
docker compose logs -f frontend

# Reiniciar un servicio
docker compose restart backend

# Entrar a la base de datos
docker exec -it sistema_garita_db psql -U postgres -d sistemaGarita

# Detener todo (conserva datos)
docker compose down

# Detener y BORRAR datos (DB + marcador de seed)
docker compose down -v
```

---

## 🧩 Estructura del proyecto

```plaintext
ProyectoFinalGarita/
├── docker-compose.yml              # Orquesta db + backend + frontend + seed
├── backend/
│   ├── baseline_schema.sql         # Esquema inicial (se aplica al crear el volumen de la DB)
│   ├── users.json                  # Datos de prueba: usuarios
│   ├── preregistros.json           # Datos de prueba: preregistros de visita
│   ├── registros_normales.json     # Datos de prueba: registros de visita
│   └── SistemaGaritaService/       # Servicio FastAPI (ver su propio README)
│       ├── app/                    # Código de la aplicación
│       ├── scripts/                # Scripts de carga masiva (usados por el seed)
│       ├── DockerFile              # Imagen del backend
│       ├── pyproject.toml          # Dependencias (gestionadas con uv)
│       ├── uv.lock                 # Lockfile (debe coincidir con pyproject.toml)
│       └── .env.example            # Plantilla de variables → copiar a .env
└── frontend/                       # Aplicación React + Vite
```

---

## 🛠 Solución de problemas

Errores reales que ya se documentaron para que **no se repitan**:

- **`exec: "uv": executable file not found in $PATH`**
  El build de la imagen falló (normalmente porque `uv.lock` no coincide con
  `pyproject.toml`). Reconstruye: `docker compose build backend` y revisa los
  errores. El `uv.lock` debe corresponder a **este** proyecto.

- **`password authentication failed for user "postgres"` / `role "postgres" does not exist`**
  El volumen de Postgres se inicializó antes con otra configuración. Postgres solo
  aplica las credenciales al **crear** el volumen vacío. Solución:
  `docker compose down -v && docker compose up -d` (borra y reinicializa la DB).

- **`env file ... .env not found`**
  Falta crear el `.env`. Copia `backend/SistemaGaritaService/.env.example` a `.env`
  (ver paso 2 de la puesta en marcha).

- **El seed cargó datos duplicados**
  No debería con el marcador. Si forzaste una recarga, limpia con
  `docker compose down -v && docker compose up -d`.

- **El frontend no conecta con el backend**
  Verifica que `backend` esté *healthy* (`docker compose ps`) y que
  `VITE_BASE_URL_SISTEMAGARITASERVICE` en el `docker-compose.yml` apunte a
  `http://localhost:8000/`.

---

## 📚 Más detalle del backend

Ver [`backend/SistemaGaritaService/README.md`](backend/SistemaGaritaService/README.md)
para endpoints, roles y desarrollo del servicio FastAPI.
