from sqlalchemy import Column, Integer, String

from app.db.database import Base


class TipoMiembro(Base):
    __tablename__ = "TipoMiembro"

    idTipoMiembro = Column(Integer, primary_key=True)
    descripcion = Column(String, nullable=False)
