from sqlalchemy import Column, Integer, String

from app.db.database import Base


class Estado(Base):
    __tablename__ = "Estado"

    idEstado = Column(Integer, primary_key=True)
    descripcion = Column(String, nullable=False)
