from sqlalchemy import Column, Integer, String

from app.db.database import Base


class Vehiculo(Base):
    __tablename__ = "Vehiculos"

    idVehiculos = Column(Integer, primary_key=True)
    descripcion = Column(String, nullable=False)
