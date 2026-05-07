# -*- coding: utf-8 -*-
# app/services/auth_service.py
import os
import base64
import hashlib
from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError
from dotenv import load_dotenv
from app.models.user import User
from app.models.registrosAplicacion import RegistrosAplicacion
from app.models.rolModulo import RolModulo
from app.models.vecino import Vecino
from cryptography.fernet import Fernet
from sqlalchemy.orm import Session
import app.db.database
from passlib.hash import bcrypt, bcrypt_sha256

load_dotenv()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", 30))
INVALID_CREDENTIALS_MESSAGE = "Usuario o contraseña incorrectos"


class UserNotFoundError(LookupError):
    pass


class InvalidCredentialsError(PermissionError):
    pass

# VALIDAR QUE EL USUARIO EXISTE EN LA BASE DE DATOS
def exist_user(usercode: str, db: Session, error_message: str = "Usuario no encontrado") -> User:
    user = db.query(User).filter(User.idCodigo == usercode).first()
    if not user:
        raise UserNotFoundError(error_message)

    return user

# VALIDA QUE LA CONTRASEÑA ES CORRECTA PARA EL USUARIO
def auth_user(password: str, user: User) -> None:
    stored_hash = user.contrasena or ""

    if not stored_hash:
        raise InvalidCredentialsError(INVALID_CREDENTIALS_MESSAGE)

    try:
        if bcrypt_sha256.identify(stored_hash):
            if not bcrypt_sha256.verify(password, stored_hash):
                raise InvalidCredentialsError(INVALID_CREDENTIALS_MESSAGE)
        elif bcrypt.identify(stored_hash):
            if not bcrypt.verify(password, stored_hash):
                raise InvalidCredentialsError(INVALID_CREDENTIALS_MESSAGE)
        else:
            # Hash desconocido o dato corrupto en BD.
            raise InvalidCredentialsError(INVALID_CREDENTIALS_MESSAGE)
    except (ValueError, TypeError):
        # Evita romper /login cuando el hash almacenado es inválido.
        raise InvalidCredentialsError(INVALID_CREDENTIALS_MESSAGE)

def registry_event_application(db: Session, usercode: str, success: int, message: str):
    log_entry = RegistrosAplicacion(
        fechaCreacion=datetime.now(),
        usuario=usercode,
        idSeveridad=success, ## 1 para éxito, 2 para advertencia y 3 para error
        mensaje=message
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)


def get_modules_by_role(db: Session, role_id: int) -> list[int]:
    role_modules = (
        db.query(RolModulo.idModulo)
        .filter(RolModulo.idRol == role_id)
        .order_by(RolModulo.idModulo.asc())
        .all()
    )
    return [row.idModulo for row in role_modules]


def get_neighbor_unique_code_by_usercode(db: Session, usercode: int) -> str | None:
    neighbor = db.query(Vecino).filter(Vecino.idCodigo == usercode).first()
    if not neighbor:
        return None
    return neighbor.codigoUnico


def generate_unique_neighbor_code(no_casa: int, id_codigo: int) -> str:
    return f"VN-A{no_casa}{id_codigo}"

# CREA EL USUARIO EN LA BASE DE DATOS
def create_user(
    db: Session,
    password: str,
    nombre: str,
    correo: str,
    id_rol: int,
    id_tipo_miembro: int,
) -> User:
    # bcrypt_sha256 evita el límite de 72 bytes de bcrypt y mantiene seguridad.
    hashed_password = bcrypt_sha256.hash(password)
    new_user = User(
        contrasena=hashed_password,
        nombre=nombre,
        correo=correo,
        idRol=id_rol,
        idTipoMiembro=id_tipo_miembro,
        idEstado=1,  # Asumimos que el nuevo usuario está activo por defecto
        fechaCreacion=datetime.now(),
        fechaModificacion=datetime.now(),
        isActive=""  # Inicialmente sin token activo
    )
    db.add(new_user)
    db.flush()
    return new_user


def create_neighbor(
    db: Session,
    id_codigo: int,
    nombre: str,
    direccion: str,
    telefono: str,
    no_casa: int,
) -> Vecino:
    codigo_unico = generate_unique_neighbor_code(no_casa, id_codigo)

    new_neighbor = Vecino(
        idCodigo=id_codigo,
        codigoUnico=codigo_unico,
        nombre=nombre,
        direccion=direccion,
        telefono=telefono,
        noCasa=no_casa,
        idEstado=1  # Asumimos que el nuevo vecino está activo por defecto  ,
    )
    db.add(new_neighbor)
    db.flush()
    return new_neighbor

# ACTUALIZA EL USUARIO EN LA BASE DE DATOS (USADO PARA GUARDAR EL TOKEN ENCRIPTADO)
def update_user(db: Session, user: User) -> User:
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

# GENERA EL TOKEN JWT CON LA INFORMACIÓN DEL USUARIO
def generate_jwt_token(data: dict) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRE_MINUTES)
    data.update({"exp": expire})
    return jwt.encode(data, JWT_SECRET_KEY, algorithm="HS256")

def _derive_fernet_key(secret: str) -> bytes:
    # Fernet requiere 32 bytes codificados en urlsafe base64.
    digest = hashlib.sha256(secret.encode("utf-8")).digest()
    return base64.urlsafe_b64encode(digest)

# ENCRIPTA EL TOKEN JWT CON LA LLAVE PRIVADA DEL USUARIO
def encrypt_with_private_key(access_token: str, key_source: str) -> str:  # noqa: N802
    fernet_key = _derive_fernet_key(key_source)
    f = Fernet(fernet_key)
    return is_active_to_str(access_token, f)

# FUNCION HELPER PARA CONVERTIR EL TOKEN ENCRIPT
def is_active_to_str(token: str, f: Fernet) -> str:
    # ENCRIPTA EL TOKEN CON LA LLAVE PRIVADA Y LUEGO
    # CONVIERTE EL TOKEN ENCRIPTADO A STRING PARA PODER GUARDARLO EN LA BASE DE DATOS
    pre_active = str(f.encrypt(token.encode("utf-8")))
    respuesta = pre_active.split("'")[1]
    return respuesta

# FUNCION PARA DESENCRIPTAR EL TOKEN USANDO LA LLAVE PRIVADA DEL USUARIO
def decrypt_with_private_key(encrypted_token: str, key_source: str) -> str:  # noqa: N802
    """
    Desencripta un token encriptado usando la clave privada del usuario.
    
    Args:
        encrypted_token: Token encriptado como string
        key: Clave privada del usuario (bytes)
        
    Returns:
        JWT token desencriptado como string
        
    Raises:
        ValueError: Si no se puede desencriptar
    """
    try:
        fernet_key = _derive_fernet_key(key_source)
        f = Fernet(fernet_key)
        
        # Reconstruir el formato de bytes que espera Fernet
        # El formato original era b'token_encriptado', pero se guardó solo 'token_encriptado'
        encrypted_bytes = encrypted_token.encode('utf-8')
        
        # Desencriptar
        decrypted_bytes = f.decrypt(encrypted_bytes)
        return decrypted_bytes.decode('utf-8')
        
    except Exception as e:
        raise ValueError(f"Error al desencriptar token: {str(e)}")

# FUNCION PARA VALIDAR EL TOKEN JWT DESENCRIPTADO
def validate_jwt_token(token: str) -> dict:
    """
    Valida un token JWT y retorna el payload si es válido.
    
    Args:
        token: JWT token como string
        
    Returns:
        dict: Payload del JWT si es válido
        
    Raises:
        ValueError: Si el token es inválido
    """
    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=["HS256"])
        return payload
    except JWTError as e:
        raise ValueError(f"Token JWT inválido: {str(e)}")

# FUNCION PARA VERIFICAR SI EL TOKEN JWT HA EXPIRADO
def is_token_expired(payload: dict) -> bool:
    """
    Verifica si un token JWT ha expirado.
    
    Args:
        payload: Payload del JWT
        
    Returns:
        bool: True si ha expirado, False si aún es válido
    """
    try:
        exp_timestamp = payload.get("exp")
        if not exp_timestamp:
            return True
        
        current_time = datetime.now(timezone.utc).timestamp()
        return current_time > exp_timestamp
    except Exception:
        return True

# FUNCION PRINCIPAL DE VALIDACIÓN DE TOKENS PARA KONG
def validate_user_token(session: Session, encrypted_token: str, usercode: str) -> dict:
    """
    Función principal de validación de tokens para Kong.
    
    Valida un token encriptado completo:
    1. Obtiene la clave privada del usuario desde la BD
    2. Desencripta el token usando la clave privada
    3. Valida el JWT desencriptado
    4. Verifica que el token no haya expirado
    5. Confirma que el token pertenece al usuario
    6. Verifica que el usuario esté activo en la BD
    
    Args:
        session: Sesión de base de datos
        encrypted_token: Token encriptado que envía el cliente
        usercode: Número de codigo unico del usuario
        
    Returns:
        dict: Resultado de la validación con la siguiente estructura:
        {
            "valid": bool,
            "payload": dict (si es válido),
            "user": dict (si es válido),
            "error": str (si es inválido)
        }
    """
    try:
        # Normaliza el usercode recibido por header (normalmente string)
        # para compararlo correctamente con el claim "code" del JWT.
        try:
            normalized_usercode = int(str(usercode).strip())
        except (ValueError, TypeError):
            return {
                "valid": False,
                "error": "Usercode inválido en header"
            }

        # 1. Obtener usuario de la base de datos
        try:
            user = exist_user(str(normalized_usercode), session, "Usuario no encontrado en la base de datos")
        except UserNotFoundError as e:
            return {
                "valid": False,
                "error": str(e)
            }
               
        # 2. Verificar que el token encriptado coincida con el almacenado en la BD
        if user.isActive != encrypted_token:
            return {
                "valid": False,
                "error": "Token no coincide con el token activo del usuario"
            }
        
        # 3. Desencriptar el token usando la clave privada del usuario
        try:
            jwt_token = decrypt_with_private_key(encrypted_token, user.contrasena)
        except ValueError as e:
            return {
                "valid": False,
                "error": f"Error al desencriptar token: {str(e)}"
            }
        
        # 4. Validar el JWT desencriptado
        try:
            payload = validate_jwt_token(jwt_token)
        except ValueError as e:
            return {
                "valid": False,
                "error": f"JWT inválido: {str(e)}"
            }
        
        # 5. Verificar que no haya expirado
        if is_token_expired(payload):
            print( " ===== TOKEN ESTÁ EXPIRADO ==== ")
            return {
                "valid": False,
                "error": "Token ha expirado"
            }
        
        # 6. Verificar que el subject del token coincida con el usuario solicitante
        try:
            token_usercode = int(payload.get("code"))
        except (ValueError, TypeError):
            return {
                "valid": False,
                "error": "Token sin usercode válido"
            }

        if token_usercode != normalized_usercode:
            return {
                "valid": False,
                "error": "Token no pertenece al usuario especificado"
            }
        
        # 7. Verificar que el usuario esté en estado activo
        if user.idEstado != 1:
            return {
                "valid": False,
                "error": "Usuario no activo"
            }
        
        # 8. Todo válido - retornar información completa
        return {
            "valid": True,
            "user": {
                "code": user.idCodigo,
                "nombre": user.nombre,
                "idRol": user.idRol,
                "tipoMiembro": user.idTipoMiembro or 0,
                "idEstado": user.idEstado
            }
        }
        
    except Exception as e:
        # Error inesperado - log para debugging pero no exponer detalles internos
        print(f"Error inesperado en validate_user_token: {str(e)}")  # noqa: T201
        return {
            "valid": False,
            "error": "Error interno durante la validación"
        }
