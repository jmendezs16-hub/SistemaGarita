from sqlalchemy import Column, Integer, String

from app.db.database import Base


class EstadoVisita(Base):
    __tablename__ = "EstadoVisita"

    idEstadoVisita = Column(Integer, primary_key=True)
    descripcion = Column(String, nullable=False)
