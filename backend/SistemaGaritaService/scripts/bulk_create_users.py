import argparse
import json
import sys
import time
from pathlib import Path
from typing import Any
from urllib import error, request
from urllib.parse import urlparse


def load_users(input_file: Path) -> list[dict[str, Any]]:
    if not input_file.exists():
        raise FileNotFoundError(f"No existe el archivo: {input_file}")

    with input_file.open("r", encoding="utf-8") as f:
        data = json.load(f)

    if not isinstance(data, list):
        raise ValueError("El JSON debe ser una lista de usuarios")

    return data


def _build_opener(endpoint: str, use_system_proxy: bool):
    if use_system_proxy:
        return request.build_opener()

    host = (urlparse(endpoint).hostname or "").lower()
    if host in {"localhost", "127.0.0.1"}:
        return request.build_opener(request.ProxyHandler({}))

    return request.build_opener()


def post_user(
    endpoint: str,
    user_payload: dict[str, Any],
    timeout_seconds: int,
    use_system_proxy: bool,
) -> tuple[int, str]:
    opener = _build_opener(endpoint, use_system_proxy)
    body = json.dumps(user_payload).encode("utf-8")
    req = request.Request(
        endpoint,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with opener.open(req, timeout=timeout_seconds) as resp:
            response_text = resp.read().decode("utf-8")
            return resp.status, response_text
    except error.HTTPError as e:
        try:
            detail = e.read().decode("utf-8")
        except Exception:
            detail = str(e)
        return e.code, detail
    except Exception as e:
        return 0, str(e)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Crea usuarios en lote llamando al endpoint /auth/create-user"
    )
    parser.add_argument(
        "--input",
        required=True,
        help="Ruta del archivo JSON con la lista de usuarios",
    )
    parser.add_argument(
        "--endpoint",
        default="http://127.0.0.1:8000/auth/create-user",
        help="URL completa del endpoint create-user",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=15,
        help="Timeout por request en segundos",
    )
    parser.add_argument(
        "--delay-ms",
        type=int,
        default=0,
        help="Pausa entre requests en milisegundos",
    )
    parser.add_argument(
        "--stop-on-error",
        action="store_true",
        help="Detiene el proceso al primer error",
    )
    parser.add_argument(
        "--use-system-proxy",
        action="store_true",
        help="Usa el proxy del sistema incluso para localhost",
    )

    args = parser.parse_args()

    try:
        users = load_users(Path(args.input))
    except Exception as e:
        print(f"Error leyendo archivo de entrada: {e}")
        return 1

    total = len(users)
    ok_count = 0
    error_count = 0

    print(f"Iniciando carga masiva: {total} usuarios")
    for i, user in enumerate(users, start=1):
        status_code, response_text = post_user(
            args.endpoint,
            user,
            args.timeout,
            args.use_system_proxy,
        )
        user_name = user.get("nombre") or user.get("correo") or "sin_nombre"

        if 200 <= status_code < 300:
            ok_count += 1
            print(f"[{i}/{total}] OK ({status_code}) -> {user_name}")
        else:
            error_count += 1
            print(f"[{i}/{total}] ERROR ({status_code}) -> {user_name}")
            print(f"  Respuesta: {response_text}")
            if args.stop_on_error:
                print("Proceso detenido por --stop-on-error")
                break

        if args.delay_ms > 0:
            time.sleep(args.delay_ms / 1000)

    print("\nResumen")
    print(f"  Exitosos: {ok_count}")
    print(f"  Errores:  {error_count}")

    return 0 if error_count == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
