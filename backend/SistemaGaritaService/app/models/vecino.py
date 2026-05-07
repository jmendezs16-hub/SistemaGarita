# app/users/models.py
from sqlalchemy import Column, Integer, String, DateTime
from app.db.database import Base

class Vecino(Base):
    __tablename__ = "Vecinos"

    idVecino = Column(Integer, primary_key=True)
    idCodigo = Column(Integer, unique=True, index=True)
    codigoUnico = Column(String, unique=True, index=True)
    nombre = Column(String, index=True)
    direccion = Column(String, index=True)
    telefono = Column(String, index=True)
    noCasa = Column(Integer, index=True)
    idEstado = Column(Integer, index=True)    
