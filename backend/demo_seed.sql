-- Datos demo para que las gráficas del dashboard sean ilustrativas.
-- Se ejecuta UNA vez (servicio seed-demo, idempotente) DESPUÉS del seed por API,
-- porque la API no permite fechas pasadas. Inserta historial con fechaVisita
-- repartida en varios meses/horas, visitantes que repiten y varios guardias.

DO $$
DECLARE
  v_jose int;
  v_jeremy int;
  u_angie int;
  u_jose int;
  u_jeremy int;
  u_admin int;
  nombres text[] := ARRAY[
    'Maria Lopez','Maria Lopez','Maria Lopez','Maria Lopez','Maria Lopez','Maria Lopez','Maria Lopez','Maria Lopez',
    'Carlos Perez','Carlos Perez','Carlos Perez','Carlos Perez','Carlos Perez','Carlos Perez',
    'Ana Morales','Ana Morales','Ana Morales','Ana Morales','Ana Morales',
    'Luis Gomez','Luis Gomez','Luis Gomez','Luis Gomez',
    'Sofia Rivera','Sofia Rivera','Sofia Rivera',
    'Diego Castro','Diego Castro','Diego Castro',
    'Valeria Navas','Valeria Navas',
    'Roberto Diaz','Roberto Diaz',
    'Paola Herrera','Fernando Ruiz','Pedro Marroquin','Lucia Ortiz','Andrea Soto','Kevin Lopez','Elena Cruz'
  ];
  horas int[] := ARRAY[7, 8, 8, 9, 12, 13, 16, 17, 17, 18, 19];
  users_pool int[];
  n int;
  i int;
  d_id int;
  r_id int;
  v_mes int; v_dia int; v_hora int; v_min int;
  f_visita timestamp;
  v_vehiculo int;
  v_placa text;
  v_vecino int;
  v_user int;
BEGIN
  SELECT v."idVecino" INTO v_jose
    FROM "Vecinos" v JOIN "Usuarios" u ON u."idCodigo" = v."idCodigo"
    WHERE u."nombre" = 'Jose Ramirez' LIMIT 1;
  SELECT v."idVecino" INTO v_jeremy
    FROM "Vecinos" v JOIN "Usuarios" u ON u."idCodigo" = v."idCodigo"
    WHERE u."nombre" = 'Jeremy Orozco' LIMIT 1;
  SELECT "idCodigo" INTO u_angie FROM "Usuarios" WHERE "nombre" = 'Angie Galvez' LIMIT 1;
  SELECT "idCodigo" INTO u_jose FROM "Usuarios" WHERE "nombre" = 'Jose Ramirez' LIMIT 1;
  SELECT "idCodigo" INTO u_jeremy FROM "Usuarios" WHERE "nombre" = 'Jeremy Orozco' LIMIT 1;
  SELECT "idCodigo" INTO u_admin FROM "Usuarios" WHERE "nombre" = 'Jefferson Mendez' LIMIT 1;

  IF v_jose IS NULL OR v_jeremy IS NULL OR u_angie IS NULL THEN
    RAISE NOTICE '[demo] Faltan vecinos/usuarios base; se omite la carga demo.';
    RETURN;
  END IF;

  -- Angie (seguridad) da la mayoría de accesos; los demás algunos.
  users_pool := ARRAY[u_angie, u_angie, u_angie, u_jose, u_jeremy, u_admin];
  n := array_length(nombres, 1);

  FOR i IN 1..n LOOP
    v_mes  := 1 + (i % 5);                 -- Ene..May 2026
    v_dia  := 1 + ((i * 7) % 27);
    v_hora := horas[1 + (i % 11)];         -- picos en 8 y 17
    v_min  := (i * 13) % 60;
    f_visita := make_timestamp(2026, v_mes, v_dia, v_hora, v_min, 0);

    v_vehiculo := 1 + (i % 5);             -- 1..5 (3 = Peaton)
    IF v_vehiculo = 3 THEN
      v_placa := NULL;
    ELSE
      v_placa := 'P' || lpad(i::text, 3, '0');
    END IF;

    IF (i % 3) = 0 THEN v_vecino := v_jeremy; ELSE v_vecino := v_jose; END IF;
    v_user := users_pool[1 + (i % 6)];

    INSERT INTO "DatosVisita"(
      "nombreVisitante", "identificacionVisitante", "placaVehiculo",
      "idVehiculos", "direccionVisita", "idEstadoVisitante", "fechaCreacion"
    )
    VALUES (
      nombres[i], '00' || lpad(i::text, 6, '0'), v_placa,
      v_vehiculo, 'Calle Demo ' || i, 1, f_visita - interval '10 minutes'
    )
    RETURNING "idDatosVisita" INTO d_id;

    INSERT INTO "RegistroVisitas"(
      "idVecino", "idDatosVisita", "idUsuarioRegistro", "idEstadoVisita",
      "fechaCreacion", "fechaVisita", "fechaFinVisita"
    )
    VALUES (
      v_vecino, d_id, v_user, 3,
      f_visita - interval '10 minutes', f_visita,
      f_visita + (interval '1 hour' * (1 + (i % 3)))
    )
    RETURNING "idRegistroVisita" INTO r_id;

    -- ~1/3 fueron preregistradas (para la gráfica "Tipo de visita").
    IF (i % 3) = 0 THEN
      INSERT INTO "PreregistroVisitas"("dataQr", "idRegistroVisita")
      VALUES ('PRV-DEMO-' || r_id, r_id);
    END IF;
  END LOOP;

  RAISE NOTICE '[demo] Insertadas % visitas historicas.', n;
END $$;
