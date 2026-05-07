# app/users/models.py
from sqlalchemy import Column, Integer, String, DateTime
from app.db.database import Base

class RegistrosAplicacion(Base):
    __tablename__ = "RegistrosAplicacion"

    idRegistro = Column(Integer, primary_key=True, autoincrement=True)
    fechaCreacion = Column(DateTime(timezone=True), index=True)
    usuario = Column(String, index=True)
    idSeveridad = Column(Integer, index=True)
    mensaje = Column(String)
