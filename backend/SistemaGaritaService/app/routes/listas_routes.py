from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db import database
from app.models.estado import Estado
from app.models.estadoVisita import EstadoVisita
from app.models.rol import Rol
from app.models.tipoMiembro import TipoMiembro
from app.models.vehiculo import Vehiculo
from app.security.auth_dependencies import require_valid_token


router = APIRouter(
	prefix="/lists",
	tags=["lists"],
	dependencies=[Depends(require_valid_token)],
)


@router.get("/tipos-vehiculo")
def get_tipos_vehiculo(session: Annotated[Session, Depends(database.get_db)]):
	"""Retorna la lista de tipos de vehículos disponibles"""
	try:
		vehiculos = session.query(Vehiculo).order_by(Vehiculo.idVehiculos.asc()).all()
		return {
			"vehiculos": [
				{
					"idVehiculos": v.idVehiculos,
					"descripcion": v.descripcion,
				}
				for v in vehiculos
			]
		}
	except SQLAlchemyError:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Error de base de datos al buscar tipos de vehículos",
		)
	except Exception as e:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail=f"Error interno al buscar tipos de vehículos: {str(e)}",
		)


@router.get("/estados-visita")
def get_estados_visita(session: Annotated[Session, Depends(database.get_db)]):
	"""Retorna la lista de estados de visita disponibles"""
	try:
		estados = session.query(EstadoVisita).order_by(EstadoVisita.idEstadoVisita.asc()).all()
		return {
			"estados": [
				{
					"idEstadoVisita": e.idEstadoVisita,
					"descripcion": e.descripcion,
				}
				for e in estados
			]
		}
	except SQLAlchemyError:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Error de base de datos al buscar estados de visita",
		)
	except Exception as e:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail=f"Error interno al buscar estados de visita: {str(e)}",
		)


@router.get("/roles")
def get_roles(session: Annotated[Session, Depends(database.get_db)]):
	"""Retorna la lista de roles disponibles"""
	try:
		roles = session.query(Rol).order_by(Rol.idRol.asc()).all()
		return {
			"roles": [
				{
					"idRol": r.idRol,
					"descripcion": r.descripcion,
				}
				for r in roles
			]
		}
	except SQLAlchemyError:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Error de base de datos al buscar roles",
		)
	except Exception as e:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail=f"Error interno al buscar roles: {str(e)}",
		)


@router.get("/tipos-miembro")
def get_tipos_miembro(session: Annotated[Session, Depends(database.get_db)]):
	"""Retorna la lista de tipos de miembro disponibles"""
	try:
		tipos_miembro = session.query(TipoMiembro).order_by(TipoMiembro.idTipoMiembro.asc()).all()
		return {
			"tiposMiembro": [
				{
					"idTipoMiembro": tm.idTipoMiembro,
					"descripcion": tm.descripcion,
				}
				for tm in tipos_miembro
			]
		}
	except SQLAlchemyError:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Error de base de datos al buscar tipos de miembro",
		)
	except Exception as e:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail=f"Error interno al buscar tipos de miembro: {str(e)}",
		)


@router.get("/estados-usuario")
def get_estados_usuario(session: Annotated[Session, Depends(database.get_db)]):
	"""Retorna la lista de estados de usuario disponibles"""
	try:
		estados = session.query(Estado).order_by(Estado.idEstado.asc()).all()
		return {
			"estados": [
				{
					"idEstado": e.idEstado,
					"descripcion": e.descripcion,
				}
				for e in estados
			]
		}
	except SQLAlchemyError:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Error de base de datos al buscar estados de usuario",
		)
	except Exception as e:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail=f"Error interno al buscar estados de usuario: {str(e)}",
		)

