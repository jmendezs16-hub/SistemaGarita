from sqlalchemy import Column, DateTime, Integer, String

from app.db.database import Base


class DatosVisita(Base):
    __tablename__ = "DatosVisita"

    idDatosVisita = Column(Integer, primary_key=True)
    nombreVisitante = Column(String, nullable=True)
    identificacionVisitante = Column(String, nullable=True)
    placaVehiculo = Column(String, nullable=True)
    idVehiculos = Column(Integer, nullable=True)
    direccionVisita = Column(String, nullable=False)
    idEstadoVisitante = Column(Integer, nullable=False)
    fechaCreacion = Column(DateTime, nullable=False)