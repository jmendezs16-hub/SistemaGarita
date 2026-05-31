from datetime import datetime

from passlib.hash import bcrypt_sha256
from sqlalchemy.orm import Session

from app.models.estado import Estado
from app.models.rol import Rol
from app.models.tipoMiembro import TipoMiembro
from app.models.user import User
from app.models.vecino import Vecino
from app.services.auth_service import generate_unique_neighbor_code
from app.services.visits_service import now_local

VALID_MEMBER_TYPES = {1, 2, 3}


def _format_datetime(value: datetime | None) -> str | None:
    if value is None:
        return None
    return value.strftime("%Y-%m-%d %H:%M:%S")


def _validate_member_type(id_tipo_miembro: int) -> None:
    if id_tipo_miembro not in VALID_MEMBER_TYPES:
        raise ValueError("Tipo de miembro inválido")


def _validate_catalog_references(
    db: Session,
    id_rol: int,
    id_tipo_miembro: int,
    id_estado: int,
) -> None:
    rol_exists = db.query(Rol.idRol).filter(Rol.idRol == id_rol).first() is not None
    if not rol_exists:
        raise ValueError("idRol no existe")

    tipo_exists = (
        db.query(TipoMiembro.idTipoMiembro)
        .filter(TipoMiembro.idTipoMiembro == id_tipo_miembro)
        .first()
        is not None
    )
    if not tipo_exists:
        raise ValueError("idTipoMiembro no existe")

    estado_exists = db.query(Estado.idEstado).filter(Estado.idEstado == id_estado).first() is not None
    if not estado_exists:
        raise ValueError("idEstado no existe")


def _validate_neighbor_data(
    id_tipo_miembro: int,
    direccion: str | None,
    telefono: str | None,
    no_casa: int | None,
) -> None:
    if id_tipo_miembro != 3:
        return

    if not direccion or not direccion.strip():
        raise ValueError("La dirección es requerida para usuarios de tipo vecino")
    if not telefono or not telefono.strip():
        raise ValueError("El teléfono es requerido para usuarios de tipo vecino")
    if no_casa is None or no_casa <= 0:
        raise ValueError("noCasa debe ser mayor a cero para usuarios de tipo vecino")


def _upsert_neighbor(
    db: Session,
    user: User,
    nombre: str,
    direccion: str,
    telefono: str,
    no_casa: int,
    id_estado: int,
) -> Vecino:
    neighbor = db.query(Vecino).filter(Vecino.idCodigo == user.idCodigo).first()
    codigo_unico = generate_unique_neighbor_code(no_casa, user.idCodigo)

    if neighbor is None:
        neighbor = Vecino(
            idCodigo=user.idCodigo,
            codigoUnico=codigo_unico,
            nombre=nombre,
            direccion=direccion,
            telefono=telefono,
            noCasa=no_casa,
            idEstado=id_estado,
        )
    else:
        neighbor.codigoUnico = codigo_unico
        neighbor.nombre = nombre
        neighbor.direccion = direccion
        neighbor.telefono = telefono
        neighbor.noCasa = no_casa
        neighbor.idEstado = id_estado

    db.add(neighbor)
    db.flush()
    return neighbor


def _build_user_response(user: User, neighbor: Vecino | None, detail: str) -> dict:
    is_neighbor_member = user.idTipoMiembro == 3 and neighbor is not None
    return {
        "detail": detail,
        "idUsuario": user.idCodigo,
        "nombre": user.nombre,
        "correo": user.correo,
        "idRol": user.idRol,
        "idTipoMiembro": user.idTipoMiembro,
        "idEstado": user.idEstado,
        "telefono": neighbor.telefono if is_neighbor_member else "",
        "direccion": neighbor.direccion if is_neighbor_member else "",
        "noCasa": neighbor.noCasa if is_neighbor_member else None,
        "codigoUnico": neighbor.codigoUnico if is_neighbor_member else None,
        "fechaCreacion": _format_datetime(user.fechaCreacion),
        "fechaModificacion": _format_datetime(user.fechaModificacion),
    }


def _sync_neighbor_for_update(
    db: Session,
    user: User,
    nombre: str,
    id_tipo_miembro: int,
    id_estado: int,
    telefono: str | None,
    direccion: str | None,
    no_casa: int | None,
) -> Vecino | None:
    neighbor = db.query(Vecino).filter(Vecino.idCodigo == user.idCodigo).first()

    if id_tipo_miembro == 3:
        return _upsert_neighbor(
            db=db,
            user=user,
            nombre=nombre,
            direccion=(direccion or "").strip(),
            telefono=(telefono or "").strip(),
            no_casa=int(no_casa),
            id_estado=id_estado,
        )

    if neighbor is not None:
        neighbor.idEstado = 2
        db.add(neighbor)
        db.flush()

    return neighbor


def search_user_by_id(db: Session, id_usuario: int) -> dict:
    if id_usuario <= 0:
        raise ValueError("idUsuario debe ser mayor a cero")

    user = db.query(User).filter(User.idCodigo == id_usuario).first()
    if not user:
        raise LookupError("Usuario no encontrado")

    neighbor = db.query(Vecino).filter(Vecino.idCodigo == user.idCodigo).first()

    return _build_user_response(user, neighbor, detail="Usuario encontrado")


def create_user_protected(
    db: Session,
    password: str,
    nombre: str,
    correo: str,
    id_rol: int,
    id_tipo_miembro: int,
    telefono: str | None,
    direccion: str | None,
    no_casa: int | None,
) -> dict:
    _validate_member_type(id_tipo_miembro)
    _validate_catalog_references(db, id_rol=id_rol, id_tipo_miembro=id_tipo_miembro, id_estado=1)
    _validate_neighbor_data(id_tipo_miembro, direccion, telefono, no_casa)

    if not password or not password.strip():
        raise ValueError("La contraseña es requerida")

    now = now_local()
    hashed_password = bcrypt_sha256.hash(password)

    user = User(
        contrasena=hashed_password,
        nombre=nombre,
        correo=correo,
        idRol=id_rol,
        idTipoMiembro=id_tipo_miembro,
        idEstado=1,
        fechaCreacion=now,
        fechaModificacion=now,
        isActive="",
    )
    db.add(user)
    db.flush()

    neighbor = None
    if id_tipo_miembro == 3:
        neighbor = _upsert_neighbor(
            db=db,
            user=user,
            nombre=nombre,
            direccion=(direccion or "").strip(),
            telefono=(telefono or "").strip(),
            no_casa=int(no_casa),
            id_estado=1,
        )

    return _build_user_response(user, neighbor, detail="Usuario creado exitosamente")


def update_user_protected(
    db: Session,
    id_usuario: int,
    nombre: str,
    correo: str,
    id_rol: int,
    id_tipo_miembro: int,
    id_estado: int,
    telefono: str | None,
    direccion: str | None,
    no_casa: int | None,
    password: str | None = None,
) -> dict:
    if id_usuario <= 0:
        raise ValueError("idUsuario debe ser mayor a cero")

    _validate_member_type(id_tipo_miembro)
    _validate_catalog_references(db, id_rol=id_rol, id_tipo_miembro=id_tipo_miembro, id_estado=id_estado)
    _validate_neighbor_data(id_tipo_miembro, direccion, telefono, no_casa)

    user = db.query(User).filter(User.idCodigo == id_usuario).first()
    if not user:
        raise LookupError("Usuario no encontrado")

    user.nombre = nombre
    user.correo = correo
    user.idRol = id_rol
    user.idTipoMiembro = id_tipo_miembro
    user.idEstado = id_estado
    user.fechaModificacion = now_local()

    if password is not None and password.strip():
        user.contrasena = bcrypt_sha256.hash(password)

    db.add(user)
    db.flush()

    neighbor = _sync_neighbor_for_update(
        db=db,
        user=user,
        nombre=nombre,
        id_tipo_miembro=id_tipo_miembro,
        id_estado=id_estado,
        telefono=telefono,
        direccion=direccion,
        no_casa=no_casa,
    )

    return _build_user_response(user, neighbor, detail="Usuario modificado exitosamente")
