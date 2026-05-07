# app/users/models.py
from sqlalchemy import Column, Integer, String, DateTime
from app.db.database import Base

class User(Base):
    __tablename__ = "Usuarios"

    idCodigo = Column(Integer, primary_key=True)
    contrasena = Column(String, nullable=False, index=True)
    idRol = Column(Integer, index=True)
    nombre = Column(String, index=True)
    correo = Column(String, index=True)
    idTipoMiembro = Column(Integer, index=True)
    idEstado = Column(Integer, index=True)
    fechaCreacion = Column(DateTime(timezone=True), index=True)
    fechaModificacion = Column(DateTime(timezone=True), index=True)
    isActive = Column(String, index=True)  # Campo para almacenar el token encriptado
