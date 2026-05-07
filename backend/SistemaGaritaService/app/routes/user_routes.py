from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.db import database
from app.security.auth_dependencies import require_valid_token
from app.services.auth_service import registry_event_application
from app.services.user_service import (
    create_user_protected,
    search_user_by_id,
    update_user_protected,
)


router = APIRouter(
    prefix="/users",
    tags=["users"],
    dependencies=[Depends(require_valid_token)],
)


class CreateUserProtectedRequest(BaseModel):
    password: str
    nombre: str
    correo: str
    telefono: str | None = None
    direccion: str | None = None
    noCasa: int | None = None
    idRol: int
    idTipoMiembro: int


class UpdateUserProtectedRequest(BaseModel):
    idUsuario: int
    nombre: str
    correo: str
    telefono: str | None = None
    direccion: str | None = None
    noCasa: int | None = None
    idRol: int
    idTipoMiembro: int
    idEstado: int
    password: str | None = None


@router.get("/search-user-by-id")
def get_user_by_id(
    id_usuario: Annotated[int, Query(alias="idUsuario")],
    session: Annotated[Session, Depends(database.get_db)],
):
    try:
        user_data = search_user_by_id(session, id_usuario)
        return {"usuario": user_data}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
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
            detail="Error de base de datos al buscar usuario",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al buscar usuario: {str(e)}",
        )


@router.post("/create-user")
def post_create_user(
    data: CreateUserProtectedRequest,
    session: Annotated[Session, Depends(database.get_db)],
):
    try:
        response = create_user_protected(
            db=session,
            password=data.password,
            nombre=data.nombre,
            correo=data.correo,
            id_rol=data.idRol,
            id_tipo_miembro=data.idTipoMiembro,
            telefono=data.telefono,
            direccion=data.direccion,
            no_casa=data.noCasa,
        )
        session.commit()
        registry_event_application(session, str(response.get("idUsuario")), 1, "Usuario creado exitosamente")
        return response
    except ValueError as e:
        session.rollback()
        registry_event_application(session, data.correo, 3, f"Error de validacion al crear usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except LookupError as e:
        session.rollback()
        registry_event_application(session, data.correo, 3, f"Referencia no encontrada al crear usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except IntegrityError as e:
        session.rollback()
        registry_event_application(session, data.correo, 3, f"Conflicto de datos al crear usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No se pudo crear el usuario por conflicto de datos (duplicados o relación inválida).",
        )
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, data.correo, 3, f"Error de base de datos al crear usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al crear el usuario",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, data.correo, 3, f"Error interno al crear usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al crear el usuario: {str(e)}",
        )


@router.put("/update-user")
def put_update_user(
    data: UpdateUserProtectedRequest,
    session: Annotated[Session, Depends(database.get_db)],
):
    try:
        response = update_user_protected(
            db=session,
            id_usuario=data.idUsuario,
            nombre=data.nombre,
            correo=data.correo,
            id_rol=data.idRol,
            id_tipo_miembro=data.idTipoMiembro,
            id_estado=data.idEstado,
            telefono=data.telefono,
            direccion=data.direccion,
            no_casa=data.noCasa,
            password=data.password,
        )
        session.commit()
        registry_event_application(session, str(data.idUsuario), 1, "Usuario actualizado exitosamente")
        return response
    except ValueError as e:
        session.rollback()
        registry_event_application(session, str(data.idUsuario), 3, f"Error de validacion al actualizar usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except LookupError as e:
        session.rollback()
        registry_event_application(session, str(data.idUsuario), 3, f"Referencia no encontrada al actualizar usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except IntegrityError as e:
        session.rollback()
        registry_event_application(session, str(data.idUsuario), 3, f"Conflicto de datos al actualizar usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No se pudo actualizar el usuario por conflicto de datos",
        )
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, str(data.idUsuario), 3, f"Error de base de datos al actualizar usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al actualizar el usuario",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, str(data.idUsuario), 3, f"Error interno al actualizar usuario: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al actualizar el usuario: {str(e)}",
        )
