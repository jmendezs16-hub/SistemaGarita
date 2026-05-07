from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db import database
from app.security.auth_dependencies import require_valid_token
from app.services.log_service import search_log_visits


router = APIRouter(
	prefix="/logs",
	tags=["logs"],
)


@router.get("/search-log-visits")
def get_search_log_visits(
	session: Annotated[Session, Depends(database.get_db)],
	current_user: Annotated[dict, Depends(require_valid_token)],
	usercode: Annotated[str | None, Query(description="Codigo del usuario logueado (opcional)")] = None,
	fecha_ingreso: Annotated[date | None, Query(alias="fechaIngreso")] = None,
	fecha_salida: Annotated[date | None, Query(alias="fechaSalida")] = None,
	placa: Annotated[str | None, Query()] = None,
	estado_visita: Annotated[str | None, Query(alias="estadoVisita")] = None,
	id_estado_visita: Annotated[str | None, Query(alias="idEstadoVisita")] = None,
	id_vecino: Annotated[int | None, Query(alias="idVecino")] = None,
	codigo_vecino: Annotated[str | None, Query(alias="codigoVecino")] = None,
):
	try:
		effective_estado_visita = id_estado_visita if id_estado_visita is not None else estado_visita
		incidencias = search_log_visits(
			db=session,
			usercode=usercode,
			requester_role_id=current_user.get("idRol"),
			fecha_ingreso=fecha_ingreso,
			fecha_salida=fecha_salida,
			placa=placa,
			estado_visita=effective_estado_visita,
			id_vecino=id_vecino,
			codigo_vecino=codigo_vecino,
		)
		return {"incidencias": incidencias}
	except ValueError as e:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail=str(e),
		)
	except SQLAlchemyError:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Error de base de datos al buscar incidencias de visitas",
		)
	except Exception as e:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail=f"Error interno al buscar incidencias de visitas: {str(e)}",
		)

