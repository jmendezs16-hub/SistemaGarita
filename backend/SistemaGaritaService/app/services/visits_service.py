# -*- coding: utf-8 -*-
from datetime import datetime, timezone, date, timedelta
import secrets
from urllib.parse import quote_plus
from pathlib import Path
import base64

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.datosVisita import DatosVisita
from app.models.preRegistroVisitas import PreRegistroVisitas
from app.models.registroVisitas import RegistroVisitas
from app.models.user import User
from app.models.vehiculo import Vehiculo
from app.models.vecino import Vecino


# Guatemala usa UTC-6 todo el año (no hay horario de verano), por eso un offset fijo.
GUATEMALA_TZ = timezone(timedelta(hours=-6))


def now_local() -> datetime:
    """Hora local de Guatemala como datetime naive (las columnas son TIMESTAMP sin tz)."""
    return datetime.now(GUATEMALA_TZ).replace(tzinfo=None)


def today_local() -> date:
    """Fecha local de Guatemala."""
    return datetime.now(GUATEMALA_TZ).date()


def _generate_email_html(destinatario: str, asunto: str, mensaje: str, vecino_nombre: str, visitante_nombre: str) -> str:
    """Genera un archivo HTML con los datos del correo y lo guarda en la carpeta backend (sobrescribe anterior)"""
    
    # Obtener la ruta de SistemaGaritaService
    service_path = Path(__file__).parent.parent.parent
    image_path = service_path / "templates" / "visitantes.png"
    
    # Convertir imagen a base64 si existe
    image_base64 = ""
    if image_path.exists():
        with open(image_path, "rb") as img_file:
            image_base64 = base64.b64encode(img_file.read()).decode()
    
    # Generar HTML sin f-string para evitar conflictos con CSS
    image_src = f"data:image/png;base64,{image_base64}"
    
    html_content = """<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{asunto}</title>
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f5f5f5;
            margin: 0;
            padding: 20px;
        }}
        .container {{
            max-width: 600px;
            margin: 0 auto;
            background-color: white;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            padding: 30px;
        }}
        .header {{
            text-align: center;
            color: #333;
            border-bottom: 2px solid #007bff;
            padding-bottom: 20px;
            margin-bottom: 20px;
        }}
        .header h1 {{
            margin: 0;
            font-size: 24px;
        }}
        .image-container {{
            text-align: center;
            margin: 30px 0;
        }}
        .image-container img {{
            max-width: 200px;
            height: auto;
            border-radius: 8px;
        }}
        .content {{
            color: #555;
            line-height: 1.6;
            font-size: 14px;
        }}
        .footer {{
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #999;
            font-size: 12px;
        }}
        .info-box {{
            background-color: #f9f9f9;
            border-left: 4px solid #007bff;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{asunto}</h1>
        </div>
        
        <div class="image-container">
            <img src="{image_src}" alt="Visitantes">
        </div>
        
        <div class="content">
            <p>{mensaje}</p>
            
            <div class="info-box">
                <p><strong> -- Detalles de la visita --</strong></p>
                <p><strong>Vecino:</strong> {vecino_nombre}</p>
                <p><strong>Visitante:</strong> {visitante_nombre}</p>
                <p><strong>Correo destinatario:</strong> {destinatario}</p>
            </div>
            
            <p>Le recordamos que puede realizar el preregistro de su visita desde la web oficial, para agilizar el proceso.</p>
            <p>Si tiene preguntas o necesita más información, póngase en contacto con la administración de la garita.</p>
        </div>
        
        <div class="footer">
            <p>Este es un correo generado automáticamente por el Sistema de Garita.</p>
            <p>Fecha de generación: {fecha}</p>
        </div>
    </div>
</body>
</html>""".format(
        asunto=asunto,
        image_src=image_src,
        mensaje=mensaje,
        vecino_nombre=vecino_nombre,
        visitante_nombre=visitante_nombre,
        destinatario=destinatario,
        fecha=now_local().strftime('%d/%m/%Y %H:%M:%S')
    )
    
    # Guardar el HTML con nombre fijo en la carpeta templates (sobrescribe el anterior)
    html_file_path = service_path / "templates" / "notificacion_visita.html"
    
    with open(html_file_path, "w", encoding="utf-8") as f:
        f.write(html_content)
    
    return str(html_file_path)

def simulate_neighbor_email_notification(
    db: Session,
    id_vecino: int,
    id_datos_visita: int,
) -> None:
    """SIMULA EL ENVIO DE CORREO AL VECINO CUANDO TIENE UNA VISITA"""
    vecino = db.query(Vecino).filter(Vecino.idVecino == id_vecino).first()
    datos_visita = (
        db.query(DatosVisita)
        .filter(DatosVisita.idDatosVisita == id_datos_visita)
        .first()
    )

    if vecino and datos_visita:
        usuario_vecino = db.query(User).filter(User.idCodigo == vecino.idCodigo).first()
        _destinatario = usuario_vecino.correo if usuario_vecino else None

        _asunto = "Nueva visita hacia su domicilio"
        _mensaje = f"Estimado vecino {vecino.nombre if vecino else ''},\n\nTiene la visita de {datos_visita.nombreVisitante} en garita."
        
        # Generar archivo HTML para envío futuro con SMTP
        _generate_email_html(
            destinatario=_destinatario or "sin_correo",
            asunto=_asunto,
            mensaje=_mensaje,
            vecino_nombre=vecino.nombre or "Vecino",
            visitante_nombre=datos_visita.nombreVisitante or "Visitante"
        )


def verify_data_visit_id(db: Session, id_datos_visita: int) -> int:
    if id_datos_visita < 0:
        raise ValueError("idDatosVisita no puede ser negativo")

    if id_datos_visita == 0:
        placeholder_data = DatosVisita(
            nombreVisitante=None,
            identificacionVisitante=None,
            placaVehiculo=None,
            idVehiculos=None,
            direccionVisita="",
            idEstadoVisitante=1,
            fechaCreacion=now_local(),
        )
        db.add(placeholder_data)
        db.flush()
        return placeholder_data.idDatosVisita

    existing_data = (
        db.query(DatosVisita)
        .filter(DatosVisita.idDatosVisita == id_datos_visita)
        .first()
    )
    if not existing_data:
        raise LookupError("El idDatosVisita proporcionado no existe")

    return existing_data.idDatosVisita


def create_pre_registry_visit(db: Session, usercode: str, id_datos_visita: int) -> dict:
    try:
        usercode_int = int(usercode)
    except ValueError as exc:
        raise ValueError("usercode debe ser numerico") from exc

    user = db.query(User).filter(User.idCodigo == usercode_int).first()
    if not user:
        raise LookupError("Usuario no encontrado")

    if user.idEstado != 1:
        raise PermissionError("Usuario inactivo")

    vecino = db.query(Vecino).filter(Vecino.idCodigo == usercode_int).first()
    if not vecino:
        raise LookupError("No existe un vecino asociado al codigo de usuario")

    resolved_data_visit_id = verify_data_visit_id(db, id_datos_visita)

    registro = RegistroVisitas(
        idVecino=vecino.idVecino,
        idDatosVisita=resolved_data_visit_id,
        idUsuarioRegistro=user.idCodigo,
        idEstadoVisita=1,
        fechaCreacion=now_local(),
        fechaVisita=None,
        fechaFinVisita=None,
    )
    db.add(registro)
    db.flush()

    qr_data = f"PRV-{registro.idRegistroVisita}-{secrets.token_urlsafe(8)}"
    preregistro = PreRegistroVisitas(
        dataQr=qr_data,
        idRegistroVisita=registro.idRegistroVisita,
    )
    db.add(preregistro)
    db.flush()

    qr_image_url = (
        "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data="
        + quote_plus(qr_data)
    )

    return {
        "detail": "Pre-registro creado exitosamente",
        "idPreregistro": preregistro.idPreregistro,
        "idRegistroVisita": registro.idRegistroVisita,
        "dataQr": qr_data,
        "qrImageUrl": qr_image_url,
    }


def cancel_pre_registry_visit(db: Session, usercode: str, id_registro_visita: int) -> dict:
    try:
        usercode_int = int(usercode)
    except ValueError as exc:
        raise ValueError("usercode debe ser numerico") from exc

    vecino = db.query(Vecino).filter(Vecino.idCodigo == usercode_int).first()
    if not vecino:
        raise LookupError("No existe un vecino asociado al codigo de usuario")

    registro = (
        db.query(RegistroVisitas)
        .filter(RegistroVisitas.idRegistroVisita == id_registro_visita)
        .first()
    )
    if not registro:
        raise LookupError("Pre-registro no encontrado")

    if registro.idVecino != vecino.idVecino:
        raise PermissionError("El pre-registro no pertenece a este vecino")

    # Solo se puede cancelar mientras esta Pendiente (1) y la visita aun no llega.
    if registro.idEstadoVisita != 1 or registro.fechaVisita is not None:
        raise ValueError("Solo se puede cancelar un pre-registro pendiente sin llegada")

    # Lo cerramos (Finalizada): el QR queda invalido porque el lookup exige estado Pendiente.
    registro.idEstadoVisita = 3
    registro.fechaFinVisita = now_local()
    db.add(registro)
    db.flush()

    return {
        "detail": "Pre-registro cancelado. El codigo QR ya no es valido.",
        "idRegistroVisita": registro.idRegistroVisita,
    }


def create_registry_visit(
    db: Session,
    usercode: str,
    codigo_unico: str,
    nombre_visitante: str,
    identificacion_visitante: str | None,
    placa_vehiculo: str | None,
    id_vehiculos: int,
    direccion_visita: str,
) -> dict:
    try:
        usercode_int = int(usercode)
    except ValueError as exc:
        raise ValueError("usercode debe ser numerico") from exc

    user = db.query(User).filter(User.idCodigo == usercode_int).first()
    if not user:
        raise LookupError("Usuario no encontrado")

    if user.idEstado != 1:
        raise PermissionError("Usuario inactivo")

    if not codigo_unico or not codigo_unico.strip():
        raise ValueError("codigoUnico es requerido")

    vecino = (
        db.query(Vecino)
        .filter(Vecino.codigoUnico == codigo_unico.strip())
        .first()
    )
    if not vecino:
        raise LookupError("No existe un vecino asociado al codigoUnico proporcionado")

    if not direccion_visita or not direccion_visita.strip():
        raise ValueError("direccionVisita es requerida")

    id_estado_visitante = 1

    datos_para_registro = DatosVisita(
        nombreVisitante=nombre_visitante,
        identificacionVisitante=identificacion_visitante,
        placaVehiculo=placa_vehiculo,
        idVehiculos=id_vehiculos,
        direccionVisita=direccion_visita,
        idEstadoVisitante=id_estado_visitante,
        fechaCreacion=now_local(),
    )
    db.add(datos_para_registro)
    db.flush()

    nuevo_registro = RegistroVisitas(
        idVecino=vecino.idVecino,
        idDatosVisita=datos_para_registro.idDatosVisita,
        idUsuarioRegistro=user.idCodigo,
        idEstadoVisita=2,
        fechaCreacion=now_local(),
        fechaVisita=now_local(),
        fechaFinVisita=None,
    )
    db.add(nuevo_registro)
    db.flush()

    simulate_neighbor_email_notification(
        db,
        vecino.idVecino,
        datos_para_registro.idDatosVisita,
    )

    return {
        "detail": "Registro de visita creado exitosamente",
        "idRegistroVisita": nuevo_registro.idRegistroVisita,
        "idDatosVisita": datos_para_registro.idDatosVisita,
        "idEstadoVisita": nuevo_registro.idEstadoVisita,
    }


def update_registry_visit(
    db: Session,
    usercode: str,
    id_registry_visit: int,
    id_datos_visita: int,
    nombre_visitante: str | None,
    identificacion_visitante: str | None,
    placa_vehiculo: str | None,
    id_vehiculos: int | None,
    direccion_visita: str | None,
    id_estado_visitante: int | None,
    id_estado_visita: int | None,
    fecha_visita: datetime | None,
    fecha_fin_visita: datetime | None,
) -> dict:
    try:
        usercode_int = int(usercode)
    except ValueError as exc:
        raise ValueError("usercode debe ser numerico") from exc

    if id_datos_visita < 0:
        raise ValueError("idDatosVisita no puede ser negativo")

    if id_registry_visit <= 0:
        raise ValueError("idRegistryVisit debe ser mayor a cero")

    user = db.query(User).filter(User.idCodigo == usercode_int).first()
    if not user:
        raise LookupError("Usuario no encontrado")

    if user.idEstado != 1:
        raise PermissionError("Usuario inactivo")

    registro = (
        db.query(RegistroVisitas)
        .filter(RegistroVisitas.idRegistroVisita == id_registry_visit)
        .first()
    )
    if not registro:
        raise LookupError("Registro de visita no encontrado")

    datos_visita = (
        db.query(DatosVisita)
        .filter(DatosVisita.idDatosVisita == id_datos_visita)
        .first()
    )
    if not datos_visita:
        raise LookupError("Datos de visita no encontrados")

    if registro.idDatosVisita != id_datos_visita:
        raise ValueError("idDatosVisita no corresponde al registro y no puede modificarse")

    if nombre_visitante is not None:
        datos_visita.nombreVisitante = nombre_visitante
    if identificacion_visitante is not None:
        datos_visita.identificacionVisitante = identificacion_visitante
    if placa_vehiculo is not None:
        datos_visita.placaVehiculo = placa_vehiculo
    if id_vehiculos is not None:
        datos_visita.idVehiculos = id_vehiculos
    if direccion_visita is not None:
        datos_visita.direccionVisita = direccion_visita
    if id_estado_visitante is not None:
        datos_visita.idEstadoVisitante = id_estado_visitante

    if registro.idUsuarioRegistro is None:
        registro.idUsuarioRegistro = user.idCodigo
    registro.idEstadoVisita = id_estado_visita if id_estado_visita is not None else registro.idEstadoVisita
    registro.fechaVisita = fecha_visita if fecha_visita is not None else (registro.fechaVisita or now_local())
    if fecha_fin_visita is not None:
        registro.fechaFinVisita = fecha_fin_visita
    elif id_estado_visita == 3 and registro.fechaFinVisita is None:
        # Dar salida: si el front no manda la hora, la fijamos en local.
        registro.fechaFinVisita = now_local()

    db.add(datos_visita)
    db.add(registro)
    db.flush()

    simulate_neighbor_email_notification(
        db,
        registro.idVecino,
        datos_visita.idDatosVisita,
    )

    return {
        "detail": "Registro de visita actualizado exitosamente",
        "idRegistroVisita": registro.idRegistroVisita,
        "idDatosVisita": datos_visita.idDatosVisita,
        "idEstadoVisita": registro.idEstadoVisita,
        "fechaVisita": registro.fechaVisita,
        "fechaFinVisita": registro.fechaFinVisita,
    }


def get_visits_history_by_neighbor(db: Session, id_vecino: int) -> list[dict]:
    vecino = db.query(Vecino).filter(Vecino.idCodigo == id_vecino).first()
    if not vecino:
        raise LookupError("Vecino no encontrado")

    today = today_local()
    first_day_current_month = today.replace(day=1)
    prev_month = first_day_current_month.month - 1 or 12
    prev_year = first_day_current_month.year if first_day_current_month.month > 1 else first_day_current_month.year - 1
    first_day_previous_month = date(prev_year, prev_month, 1)

    registros = (
        db.query(RegistroVisitas, DatosVisita)
        .join(DatosVisita, RegistroVisitas.idDatosVisita == DatosVisita.idDatosVisita)
        .filter(
            RegistroVisitas.idVecino == vecino.idVecino,
            RegistroVisitas.fechaVisita >= first_day_previous_month,
            DatosVisita.idEstadoVisitante == 1,
        )
        .order_by(RegistroVisitas.fechaVisita.desc())
        .all()
    )

    return [
        {
            "idDatosVisita": dv.idDatosVisita,
            "nombreVisitante": dv.nombreVisitante,
            "fechaCreacion": dv.fechaCreacion,
        }
        for rv, dv in registros
    ]


def get_active_visit_by_neighbor(db: Session, id_vecino: int) -> dict:
    vecino = db.query(Vecino).filter(Vecino.idCodigo == id_vecino).first()
    if not vecino:
        raise LookupError("Vecino no encontrado")

    today = today_local()
    yesterday = today - timedelta(days=1)

    # Tomamos el registro MAS RECIENTE del vecino (creado ayer/hoy), sin importar su estado.
    ultimo_registro = (
        db.query(RegistroVisitas, DatosVisita)
        .join(DatosVisita, RegistroVisitas.idDatosVisita == DatosVisita.idDatosVisita)
        .filter(
            RegistroVisitas.idVecino == vecino.idVecino,
            func.date(RegistroVisitas.fechaCreacion).in_([yesterday, today]),
        )
        .order_by(RegistroVisitas.idRegistroVisita.desc())
        .first()
    )

    # Solo cuenta como visita "activa" (esperando o en curso) si su ultimo registro
    # esta Pendiente (1) o En curso (2) y aun no ha dado salida. Si ya dio salida
    # (Finalizada, 3) no se muestra banner aunque existan preregistros viejos sin llegar.
    resp_exist_registry = False
    datos_visita_response = None
    if ultimo_registro:
        rv, dv = ultimo_registro
        if rv.idEstadoVisita in (1, 2) and rv.fechaFinVisita is None:
            resp_exist_registry = True
            datos_visita_response = {
                "idRegistroVisita": rv.idRegistroVisita,
                "idDatosVisita": dv.idDatosVisita,
                "idEstadoVisita": rv.idEstadoVisita,
                "fechaCreacionRegistro": rv.fechaCreacion,
                "nombreVisitante": dv.nombreVisitante,
                "identificacionVisitante": dv.identificacionVisitante,
                "placaVehiculo": dv.placaVehiculo,
                "direccionVisita": dv.direccionVisita,
            }

    return {
        "existRegistry": resp_exist_registry,
        "datosVisita": datos_visita_response,
    }


def get_vehicle_options(db: Session) -> list[dict]:
    vehiculos = db.query(Vehiculo).order_by(Vehiculo.idVehiculos.asc()).all()

    return [
        {
            "idVehiculos": vehiculo.idVehiculos,
            "descripcion": vehiculo.descripcion,
        }
        for vehiculo in vehiculos
    ]


def get_pre_registry_visit_by_qr(db: Session, codigo_qr: str) -> dict:
    preregistro = (
        db.query(PreRegistroVisitas)
        .filter(PreRegistroVisitas.dataQr == codigo_qr)
        .first()
    )

    if not preregistro:
        raise LookupError("No existe pre-registro asociado al código QR proporcionado")

    registro_visita = (
        db.query(RegistroVisitas)
        .filter(RegistroVisitas.idRegistroVisita == preregistro.idRegistroVisita)
        .first()
    )
    if not registro_visita:
        raise LookupError("No se encontró el registro de visita asociado al pre-registro")

    if registro_visita.idEstadoVisita != 1:
        raise PermissionError(
            "La visita no está pendiente, QR invalido."
        )

    datos_visita = (
        db.query(DatosVisita)
        .filter(DatosVisita.idDatosVisita == registro_visita.idDatosVisita)
        .first()
    )
    if not datos_visita:
        raise LookupError("No se encontraron datos de visita asociados al pre-registro")

    return {
        "idRegistroVisita": preregistro.idRegistroVisita,
        "datosVisita": {
            "idDatosVisita": datos_visita.idDatosVisita,
            "nombreVisitante": datos_visita.nombreVisitante,
            "identificacionVisitante": datos_visita.identificacionVisitante,
            "placaVehiculo": datos_visita.placaVehiculo,
            "idVehiculos": datos_visita.idVehiculos,
            "direccionVisita": datos_visita.direccionVisita,
            "idEstadoVisitante": datos_visita.idEstadoVisitante,
            "fechaCreacion": datos_visita.fechaCreacion,
        },
    }
