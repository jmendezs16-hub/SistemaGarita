# main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.auth_routes import router as auth_router
from app.routes.log_routes import router as log_router
from app.routes.visits_routes import router as visits_router
from app.routes.listas_routes import router as listas_router
from app.routes.user_routes import router as user_router
from app.db.database import Base, engine
import app.models  # noqa: F401  # registrar modelos en Base antes de create_all


Base.metadata.create_all(bind=engine)

app = FastAPI()

# Configuración CORS simple
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite todos los orígenes
    allow_credentials=True,
    allow_methods=["*"],  # Permite todos los métodos HTTP
    allow_headers=["*"],  # Permite todos los headers
)

app.include_router(auth_router)
app.include_router(visits_router)
app.include_router(log_router)
app.include_router(listas_router)
app.include_router(user_router)
