# -*- coding: utf-8 -*-
# app/routes/visits_routes.py
from fastapi import APIRouter, Depends, HTTPException, status
from datetime import datetime
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.db import database
from app.models import Vecino
from app.security.auth_dependencies import require_valid_token
from app.services.auth_service import registry_event_application
from app.services.visits_service import (
    create_pre_registry_visit,
    cancel_pre_registry_visit,
    create_registry_visit,
    update_registry_visit,
    get_visits_history_by_neighbor,
    get_active_visit_by_neighbor as svc_get_active_visit_by_neighbor,
    get_pre_registry_visit_by_qr as svc_get_pre_registry_visit_by_qr,
)

router = APIRouter(
    prefix="/visits",
    tags=["visits"],
    dependencies=[Depends(require_valid_token)],
)

class PreRegistryVisitRequest(BaseModel):
    usercode: str
    idDatosVisita: int

class CancelPreRegistryVisitRequest(BaseModel):
    usercode: str
    idRegistroVisita: int

class RegistryVisitRequest(BaseModel):
    usercode: str
    codigoUnico: str
    nombreVisitante: str
    identificacionVisitante: str | None = None
    placaVehiculo: str | None = None
    idVehiculos: int
    direccionVisita: str

class UpdateRegistryVisitRequest(BaseModel):
    usercode: str
    idRegistryVisit: int
    idDatosVisita: int
    nombreVisitante: str | None = None
    identificacionVisitante: str | None = None
    placaVehiculo: str | None = None
    idVehiculos: int | None = None
    direccionVisita: str | None = None
    idEstadoVisitante: int | None = None
    idEstadoVisita: int | None = None
    fechaVisita: datetime | None = None
    fechaFinVisita: datetime | None = None

@router.get("/search-neighbor-by-uniquecode")
def search_neighbor_by_uniquecode(idCodigo: int, session: Session = Depends(database.get_db)):
    try:
        codigo_unico = f"VN-A{idCodigo}"
        vecino = session.query(Vecino).filter(Vecino.codigoUnico == codigo_unico).first()
        if not vecino:
            raise LookupError("Vecino no encontrado")
        return {
            "idVecino": vecino.idVecino,
            "nombre": vecino.nombre,
            "direccion": vecino.direccion,
            "telefono": vecino.telefono,
            "noCasa": vecino.noCasa
        }
    except LookupError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al buscar el vecino",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al buscar el vecino: {str(e)}",
        )

@router.post("/create-pre-registry-visit")
def post_pre_registry_visit(data: PreRegistryVisitRequest, session: Session = Depends(database.get_db)):
    try:
        response = create_pre_registry_visit(session, data.usercode, data.idDatosVisita)
        session.commit()
        registry_event_application(session, data.usercode, 1, "Pre-registro de visita creado exitosamente")
        return response
    except ValueError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de validacion al crear pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except LookupError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Registro no encontrado al crear pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except PermissionError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Permiso denegado al crear pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e),
        )
    except IntegrityError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Conflicto de datos al crear pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Conflicto de datos al crear el pre-registro de visita",
        )
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de base de datos al crear pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al crear el pre-registro de visita",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error interno al crear pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al crear el pre-registro de visita: {str(e)}",
        )

@router.put("/cancel-pre-registry-visit")
def put_cancel_pre_registry_visit(data: CancelPreRegistryVisitRequest, session: Session = Depends(database.get_db)):
    try:
        response = cancel_pre_registry_visit(session, data.usercode, data.idRegistroVisita)
        session.commit()
        registry_event_application(session, data.usercode, 1, "Pre-registro de visita cancelado")
        return response
    except ValueError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de validacion al cancelar pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except LookupError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Registro no encontrado al cancelar pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except PermissionError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Permiso denegado al cancelar pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e),
        )
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de base de datos al cancelar pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al cancelar el pre-registro de visita",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error interno al cancelar pre-registro: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al cancelar el pre-registro de visita: {str(e)}",
        )

@router.get("/search-pre-registry-visit-by-qr")
def get_pre_registry_visit_by_qr(codigo_qr: str, session: Session = Depends(database.get_db)):
    try:
        return svc_get_pre_registry_visit_by_qr(session, codigo_qr)
    except PermissionError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e),
        )
    except LookupError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al buscar el pre-registro de visita",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al buscar el pre-registro de visita: {str(e)}",
        )

@router.get("/search-active-visit-by-neighbor")
def get_active_visit_by_neighbor(id_vecino: int, session: Session = Depends(database.get_db)):
    try:
        return svc_get_active_visit_by_neighbor(session, id_vecino)
    except LookupError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al buscar los registros de visita para el vecino",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al buscar los registros de visita para el vecino: {str(e)}",
        )

@router.get("/search-all-visits-by-neighbor")
def get_all_visits_by_neighbor(id_vecino: int, session: Session = Depends(database.get_db)):
    try:
        visits = get_visits_history_by_neighbor(session, id_vecino)
        return {"visits": visits}
    except LookupError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al buscar el historial de visitas del vecino",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al buscar el historial de visitas del vecino: {str(e)}",
        )


@router.post("/create-registry-visit")
def post_registry_visit(data: RegistryVisitRequest, session: Session = Depends(database.get_db)):
    try:
        response = create_registry_visit(
            session,
            data.usercode,
            data.codigoUnico,
            data.nombreVisitante,
            data.identificacionVisitante,
            data.placaVehiculo,
            data.idVehiculos,
            data.direccionVisita,
        )
        session.commit()
        registry_event_application(session, data.usercode, 1, "Registro de visita creado exitosamente")
        return response
    except ValueError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de validacion al crear registro de visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except LookupError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Registro no encontrado al crear visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except PermissionError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Permiso denegado al crear visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e),
        )
    except IntegrityError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Conflicto de datos al crear visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Conflicto de datos al crear/actualizar el registro de visita",
        )
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de base de datos al crear visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al crear/actualizar el registro de visita",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error interno al crear visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al crear/actualizar el registro de visita: {str(e)}",
        )


@router.put("/update-registry-visit")
def put_update_registry_visit(data: UpdateRegistryVisitRequest, session: Session = Depends(database.get_db)):
    try:
        response = update_registry_visit(
            session,
            data.usercode,
            data.idRegistryVisit,
            data.idDatosVisita,
            data.nombreVisitante,
            data.identificacionVisitante,
            data.placaVehiculo,
            data.idVehiculos,
            data.direccionVisita,
            data.idEstadoVisitante,
            data.idEstadoVisita,
            data.fechaVisita,
            data.fechaFinVisita,
        )
        session.commit()
        registry_event_application(session, data.usercode, 1, "Registro de visita actualizado exitosamente")
        return response
    except ValueError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de validacion al actualizar registro de visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except LookupError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Registro no encontrado al actualizar visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except PermissionError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Permiso denegado al actualizar visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e),
        )
    except IntegrityError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Conflicto de datos al actualizar visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Conflicto de datos al actualizar el registro de visita",
        )
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de base de datos al actualizar visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al actualizar el registro de visita",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error interno al actualizar visita: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al actualizar el registro de visita: {str(e)}",
        )