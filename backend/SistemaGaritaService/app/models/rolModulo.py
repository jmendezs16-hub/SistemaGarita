# app/models/rol_modulo.py
from sqlalchemy import Column, Integer
from app.db.database import Base


class RolModulo(Base):
    __tablename__ = "RolModulo"

    idSecuencia = Column(Integer, primary_key=True, autoincrement=True)
    idRol = Column(Integer, nullable=False, index=True)
    idModulo = Column(Integer, nullable=False, index=True)