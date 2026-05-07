from fastapi import Depends, Header, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.db import database
from app.services.auth_service import validate_user_token

bearer_scheme = HTTPBearer(auto_error=False)


def _status_for_token_error(error_msg: str) -> int:
    error = (error_msg or "").lower()

    if "no encontrado" in error:
        return status.HTTP_404_NOT_FOUND
    if "no activo" in error:
        return status.HTTP_403_FORBIDDEN
    if "expirado" in error:
        return status.HTTP_401_UNAUTHORIZED
    if "no coincide" in error:
        return status.HTTP_401_UNAUTHORIZED

    return status.HTTP_401_UNAUTHORIZED


def require_valid_token(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    corporativo: str | None = Header(default=None, alias="Corporativo"),
    session: Session = Depends(database.get_db),
):
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token de autorización requerido",
        )

    token = (credentials.credentials or "").strip()
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido o vacío",
        )

    if not corporativo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Header Corporativo requerido",
        )

    result = validate_user_token(session, token, corporativo)
    if not result.get("valid"):
        error_msg = result.get("error") or "Token inválido"
        raise HTTPException(
            status_code=_status_for_token_error(error_msg),
            detail=error_msg,
        )

    return result.get("user")
