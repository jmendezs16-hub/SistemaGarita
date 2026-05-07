# app/users/models.py
from sqlalchemy import Column, Integer, String, DateTime
from app.db.database import Base

class PreRegistroVisitas(Base):
    __tablename__ = "PreregistroVisitas"

    idPreregistro = Column(Integer, primary_key=True)
    dataQr = Column(String, nullable=False)
    idRegistroVisita = Column(Integer, nullable=False)
