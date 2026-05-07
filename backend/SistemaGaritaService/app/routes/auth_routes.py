# -*- coding: utf-8 -*-
# app/routes/auth_routes.py
from fastapi import APIRouter, HTTPException, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session
from app.db import database
from pydantic import BaseModel
from fastapi import Depends
from app.services.auth_service import (
    auth_user,
    exist_user,
    InvalidCredentialsError,
    UserNotFoundError,
    create_user,
    create_neighbor,
    registry_event_application,
    get_modules_by_role,
    get_neighbor_unique_code_by_usercode,
    generate_jwt_token,
    encrypt_with_private_key,
    update_user,
    validate_user_token
)

router = APIRouter(prefix="/auth", tags=["auth"])

class LoginRequest(BaseModel):
    usercode: str  # Este será el codigo del usuario
    password: str

class LogoutRequest(BaseModel):
    usercode: str  # Este será el codigo del usuario

class NewUserRequest(BaseModel):
    """Modelo para la creación de un nuevo usuario"""
    password: str
    nombre: str
    direccion: str
    correo: str
    telefono: str
    noCasa: int
    idRol: int
    idTipoMiembro: int            

class ValidateTokenRequest(BaseModel):
    """Modelo para el request de validación de token desde Kong"""
    token: str          # Token encriptado
    usercode: str       # Número corporativo del usuario

class ValidateTokenResponse(BaseModel):
    """Modelo para la respuesta de validación de token"""
    valid: bool
    user: dict | None = None  
    error: str | None = None

class ValidateJWTRequest(BaseModel):
    """Modelo para validar solo JWT (sin encriptación)"""
    token: str          # JWT token directo


def _status_for_validate_token_error(error_msg: str) -> int:
    error = (error_msg or "").lower()
    if "no encontrado" in error:
        return status.HTTP_404_NOT_FOUND
    if "no activo" in error:
        return status.HTTP_403_FORBIDDEN
    if "interno" in error:
        return status.HTTP_500_INTERNAL_SERVER_ERROR
    return status.HTTP_401_UNAUTHORIZED

@router.post("/login")
def login(data: LoginRequest, session: Session = Depends(database.get_db)):
    try:
        user = exist_user(data.usercode, session, "Usuario no registrado")

        auth_user(data.password, user)
        
        # VALIDAMOS QUE SI EL USUARIO ESTÁ INACTIVO NO PUEDE LOGUEARSE
        if user.idEstado != 1:
            raise PermissionError("Usuario desactivado. Contacte al administrador")

        roles = get_modules_by_role(session, user.idRol)
        codigo_unico_vecino = get_neighbor_unique_code_by_usercode(session, user.idCodigo)
        registry_event_application(session, user.idCodigo, 1, "Login exitoso")

        payload = {
            "code": user.idCodigo,
            "nombre": user.nombre,
            "tipoMiembro": user.idTipoMiembro or 0,
            "idEstado": user.idEstado
        }

        token = generate_jwt_token(payload)
        
        encripted_token = encrypt_with_private_key(token, user.contrasena)

        user.isActive = str(encripted_token)
        update_user(session, user)
        
        return {
            "token": encripted_token,
            "nombre": user.nombre,
            "roles": roles,
            "codigoUnicoVecino": codigo_unico_vecino,
        }
    
    # Manejar mejor las excepciones del raise
    except UserNotFoundError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Usuario no encontrado en login: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except InvalidCredentialsError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Credenciales invalidas en login: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
        )
    except PermissionError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Permiso denegado en login: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e),
        )
    except HTTPException as HE:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error HTTP en login: {str(HE.detail)}")
        raise HE
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de base de datos en login: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos durante el login.",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error interno en login: {str(e)}")
        print(f"Error en /login: {str(e)}")  # noqa: T201
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error interno del servidor")
        

@router.put("/logout")
def logout(data: LogoutRequest, session: Session = Depends(database.get_db)):
    try:
        user = exist_user(data.usercode, session, "Usuario no encontrado")

        user.isActive = None
        update_user(session, user)
        registry_event_application(session, user.idCodigo, 1, "Logout exitoso")
        return {"detail": "Usuario desconectado exitosamente"}
    except UserNotFoundError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Usuario no encontrado en logout: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de base de datos en logout: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos durante el logout.",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error interno en logout: {str(e)}")
        print(f"Error en /logout: {str(e)}")  # noqa: T201
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno del servidor durante el logout.",
        )

@router.post("/create-user")
def new_user(data: NewUserRequest, session: Session = Depends(database.get_db)):
    try:
        if data.idTipoMiembro not in [1, 2, 3]:  # Validar que el tipo de miembro sea válido
            raise ValueError("Tipo de miembro inválido")

        new_user = create_user(
            session,
            data.password,
            data.nombre,
            data.correo,
            data.idRol,
            data.idTipoMiembro,
        )

        if data.idTipoMiembro == 3:
            create_neighbor(
                session,
                new_user.idCodigo,
                data.nombre,
                data.direccion,
                data.telefono,
                data.noCasa,
            )

        session.commit()
        session.refresh(new_user)
        
        registry_event_application(session, new_user.idCodigo, 1, "Usuario creado exitosamente")
        return {
            "detail": "Usuario creado exitosamente",
            "idCodigo": new_user.idCodigo,
            "nombre": new_user.nombre,
            "correo": new_user.correo,
        }
    except ValueError as e:
        session.rollback()
        registry_event_application(session, data.correo, 3, f"Error de validacion al crear usuario (auth): {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except IntegrityError as e:
        session.rollback()
        registry_event_application(session, data.correo, 3, f"Conflicto de datos al crear usuario (auth): {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No se pudo crear el usuario por conflicto de datos (duplicados o relación inválida).",
        )
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, data.correo, 3, f"Error de base de datos al crear usuario (auth): {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos al crear el usuario.",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, data.correo, 3, f"Error interno al crear usuario (auth): {str(e)}")
        print(f"Error al crear usuario: {str(e)}")  # noqa: T201
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al crear el usuario: {str(e)}"
        )

@router.post("/validate-token", response_model=ValidateTokenResponse)
def validate_token_endpoint(data: ValidateTokenRequest, session: Session = Depends(database.get_db)):
    """
    Endpoint principal para validar tokens - usado por Kong.
    
    Este endpoint:
    1. Recibe un token encriptado y usercode desde Kong
    2. Valida el token usando validate_user_token()
    3. Retorna la información del usuario si es válido
    
    Args:
        data: ValidateTokenRequest con token y usercode
        session: Sesión de base de datos
        
    Returns:
        ValidateTokenResponse con resultado de la validación
    """
    try:
        result = validate_user_token(session, data.token, data.usercode)

        if not result.get("valid"):
            error_msg = result.get("error") or "Token inválido"
            raise ValueError(error_msg)

        return ValidateTokenResponse(**result)
    except ValueError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Token invalido en validacion: {str(e)}")
        raise HTTPException(
            status_code=_status_for_validate_token_error(str(e)),
            detail=str(e),
        )
    except SQLAlchemyError as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error de base de datos en validacion de token: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de base de datos durante la validación de token.",
        )
    except Exception as e:
        session.rollback()
        registry_event_application(session, data.usercode, 3, f"Error interno en validacion de token: {str(e)}")
        print(f"Error inesperado en validate_token_endpoint: {str(e)}")  # noqa: T201
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno del servidor durante la validación",
        )