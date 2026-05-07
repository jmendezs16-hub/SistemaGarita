from datetime import date, datetime, time

from sqlalchemy.orm import Session
from sqlalchemy import case, func

from app.models.datosVisita import DatosVisita
from app.models.estadoVisita import EstadoVisita
from app.models.preRegistroVisitas import PreRegistroVisitas
from app.models.registroVisitas import RegistroVisitas
from app.models.user import User
from app.models.vecino import Vecino
from app.models.vehiculo import Vehiculo


MAX_LOG_VISITS_RESULTS = 100


def _fmt_datetime(value: datetime | None) -> str | None:
	if value is None:
		return None
	return value.strftime("%Y-%m-%d %H:%M")


def search_log_visits(
	db: Session,
	usercode: str | None = None,
	requester_role_id: int | None = None,
	fecha_ingreso: date | None = None,
	fecha_salida: date | None = None,
	placa: str | None = None,
	estado_visita: str | None = None,
	id_vecino: int | None = None,
	codigo_vecino: str | None = None,
) -> list[dict]:
	usercode_int = None
	if usercode:
		try:
			usercode_int = int(usercode)
		except (TypeError, ValueError) as exc:
			raise ValueError("usercode debe ser numerico") from exc

	query = (
		db.query(
			RegistroVisitas.idRegistroVisita.label("idRegistroVisita"),
			RegistroVisitas.idDatosVisita.label("idDatosVisita"),
			RegistroVisitas.fechaVisita.label("fechaHoraIngreso"),
			RegistroVisitas.fechaFinVisita.label("fechaHoraSalida"),
			Vecino.idVecino.label("idVecino"),
			Vecino.codigoUnico.label("codigoVecino"),
			Vecino.nombre.label("nombreVecino"),
			DatosVisita.nombreVisitante.label("nombreVisitante"),
			DatosVisita.identificacionVisitante.label("identificacionVisitante"),
			DatosVisita.placaVehiculo.label("placa"),
			Vehiculo.descripcion.label("tipoVehiculo"),
			DatosVisita.direccionVisita.label("direccionVisita"),
			User.idCodigo.label("idUsuarioRegistro"),
			User.nombre.label("nombreUsuarioRegistro"),
			EstadoVisita.descripcion.label("estadoVisita"),
			case(
				(PreRegistroVisitas.idPreregistro.isnot(None), 1),
				else_=2
			).label("idTipoVisita"),
		)
		.join(DatosVisita, DatosVisita.idDatosVisita == RegistroVisitas.idDatosVisita)
		.join(Vecino, Vecino.idVecino == RegistroVisitas.idVecino)
		.join(User, User.idCodigo == RegistroVisitas.idUsuarioRegistro)
		.join(EstadoVisita, EstadoVisita.idEstadoVisita == RegistroVisitas.idEstadoVisita)
		.outerjoin(Vehiculo, Vehiculo.idVehiculos == DatosVisita.idVehiculos)
		.outerjoin(PreRegistroVisitas, PreRegistroVisitas.idRegistroVisita == RegistroVisitas.idRegistroVisita)
	)

	# Solo el rol Vecino queda restringido a sus propios registros (si tiene usercode).
	if requester_role_id == 4 and usercode_int is not None:
		query = query.filter(Vecino.idCodigo == usercode_int)

	if fecha_ingreso:
		# Filtrar por fecha de ingreso usando rango de datetime (00:00:00 a 23:59:59)
		start_ingreso = datetime.combine(fecha_ingreso, time.min)
		end_ingreso = datetime.combine(fecha_ingreso, time.max)
		fecha_ingreso_field = func.coalesce(RegistroVisitas.fechaVisita, RegistroVisitas.fechaCreacion)
		query = query.filter(fecha_ingreso_field >= start_ingreso).filter(fecha_ingreso_field <= end_ingreso)

	if fecha_salida:
		# Filtrar por fecha de salida usando rango de datetime
		start_salida = datetime.combine(fecha_salida, time.min)
		end_salida = datetime.combine(fecha_salida, time.max)
		query = query.filter(RegistroVisitas.fechaFinVisita >= start_salida).filter(RegistroVisitas.fechaFinVisita <= end_salida)

	if placa and placa.strip():
		query = query.filter(DatosVisita.placaVehiculo.ilike(f"%{placa.strip()}%"))

	if estado_visita and estado_visita.strip():
		estado_visita_value = estado_visita.strip()
		if estado_visita_value.isdigit():
			query = query.filter(RegistroVisitas.idEstadoVisita == int(estado_visita_value))
		else:
			query = query.filter(EstadoVisita.descripcion.ilike(f"%{estado_visita_value}%"))

	if id_vecino is not None:
		if id_vecino < 0:
			raise ValueError("idVecino no puede ser negativo")
		query = query.filter(RegistroVisitas.idVecino == id_vecino)

	if codigo_vecino and codigo_vecino.strip():
		query = query.filter(func.lower(Vecino.codigoUnico) == codigo_vecino.strip().lower())

	rows = (
		query.order_by(RegistroVisitas.fechaCreacion.desc())
		.limit(MAX_LOG_VISITS_RESULTS)
		.all()
	)

	return [
		{
			"idRegistroVisita": row.idRegistroVisita,
			"idDatosVisita": row.idDatosVisita,
			"fechaHoraIngreso": _fmt_datetime(row.fechaHoraIngreso),
			"fechaHoraSalida": _fmt_datetime(row.fechaHoraSalida),
			"idVecino": row.idVecino,
			"codigoVecino": row.codigoVecino,
			"nombreVecino": row.nombreVecino,
			"nombreVisitante": row.nombreVisitante,
			"identificacionVisitante": row.identificacionVisitante,
			"placa": row.placa,
			"tipoVehiculo": row.tipoVehiculo,
			"direccionVisita": row.direccionVisita,
			"idUsuarioRegistro": row.idUsuarioRegistro,
			"nombreUsuarioRegistro": row.nombreUsuarioRegistro,
			"estadoVisita": row.estadoVisita,
			"idTipoVisita": row.idTipoVisita,
		}
		for row in rows
	]

