# app/users/models.py
from sqlalchemy import Column, Integer, DateTime
from app.db.database import Base

class RegistroVisitas(Base):
    __tablename__ = "RegistroVisitas"

    idRegistroVisita = Column(Integer, primary_key=True)
    idVecino = Column(Integer, nullable=False)
    idDatosVisita = Column(Integer, nullable=False)
    idUsuarioRegistro = Column(Integer, nullable=False)
    idEstadoVisita = Column(Integer, nullable=False)
    fechaCreacion = Column(DateTime, nullable=False)
    fechaVisita = Column(DateTime, nullable=True)
    fechaFinVisita = Column(DateTime, nullable=True)
