from sqlalchemy import Column, Integer, String

from app.db.database import Base


class Rol(Base):
    __tablename__ = "Roles"

    idRol = Column(Integer, primary_key=True)
    descripcion = Column(String, nullable=False)
