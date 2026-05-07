import argparse
import json
import sys
import time
from pathlib import Path
from typing import Any
from urllib import error, request
from urllib.parse import urlparse


def load_json_array(input_file: Path, label: str) -> list[dict[str, Any]]:
    if not input_file.exists():
        raise FileNotFoundError(f"No existe el archivo {label}: {input_file}")

    with input_file.open("r", encoding="utf-8") as f:
        data = json.load(f)

    if not isinstance(data, list):
        raise ValueError(f"El JSON de {label} debe ser una lista")

    return data


def _build_opener(base_url: str, use_system_proxy: bool):
    if use_system_proxy:
        return request.build_opener()

    host = (urlparse(base_url).hostname or "").lower()
    if host in {"localhost", "127.0.0.1"}:
        return request.build_opener(request.ProxyHandler({}))

    return request.build_opener()


def _http_post_json(
    opener,
    url: str,
    payload: dict[str, Any],
    timeout_seconds: int,
    extra_headers: dict[str, str] | None = None,
) -> tuple[int, str]:
    headers = {"Content-Type": "application/json"}
    if extra_headers:
        headers.update(extra_headers)

    body = json.dumps(payload).encode("utf-8")
    req = request.Request(url, data=body, headers=headers, method="POST")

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


def do_login(
    opener,
    base_url: str,
    login_usercode: str,
    login_password: str,
    timeout_seconds: int,
) -> str:
    endpoint = f"{base_url}/auth/login"
    status_code, response_text = _http_post_json(
        opener,
        endpoint,
        {"usercode": login_usercode, "password": login_password},
        timeout_seconds,
    )

    if not (200 <= status_code < 300):
        raise RuntimeError(f"Login fallido ({status_code}): {response_text}")

    try:
        payload = json.loads(response_text)
    except Exception as e:
        raise RuntimeError(f"Respuesta de login no es JSON valido: {e}") from e

    token = (payload.get("token") or "").strip()
    if not token:
        raise RuntimeError("Login exitoso pero no devolvio token")

    return token


def post_batch(
    opener,
    endpoint: str,
    payloads: list[dict[str, Any]],
    timeout_seconds: int,
    headers: dict[str, str],
    delay_ms: int,
    stop_on_error: bool,
    label: str,
) -> tuple[int, int]:
    ok_count = 0
    err_count = 0
    total = len(payloads)

    print(f"Iniciando lote {label}: {total} registros")
    for i, payload in enumerate(payloads, start=1):
        status_code, response_text = _http_post_json(
            opener,
            endpoint,
            payload,
            timeout_seconds,
            headers,
        )

        if 200 <= status_code < 300:
            ok_count += 1
            print(f"[{label} {i}/{total}] OK ({status_code})")
        else:
            err_count += 1
            print(f"[{label} {i}/{total}] ERROR ({status_code})")
            print(f"  Payload: {json.dumps(payload, ensure_ascii=False)}")
            print(f"  Respuesta: {response_text}")
            if stop_on_error:
                print("Proceso detenido por --stop-on-error")
                break

        if delay_ms > 0:
            time.sleep(delay_ms / 1000)

    return ok_count, err_count


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Crea preregistros y registros normales en lote usando login + token"
    )
    parser.add_argument(
        "--preregistros-input",
        required=True,
        help="Ruta del archivo JSON de preregistros",
    )
    parser.add_argument(
        "--registros-input",
        required=True,
        help="Ruta del archivo JSON de registros normales",
    )
    parser.add_argument(
        "--base-url",
        default="http://127.0.0.1:8000",
        help="Base URL del API",
    )
    parser.add_argument(
        "--login-usercode",
        required=True,
        help="Usercode para hacer login y obtener token",
    )
    parser.add_argument(
        "--login-password",
        required=True,
        help="Password para login",
    )
    parser.add_argument(
        "--corporativo",
        required=True,
        help="Valor del header Corporativo",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=20,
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

    login_usercode = str(args.login_usercode).strip()
    corporativo = str(args.corporativo).strip()
    if corporativo != login_usercode:
        print(
            "[AVISO] --corporativo no coincide con --login-usercode. "
            "Se usara login-usercode para validar token."
        )
        corporativo = login_usercode

    try:
        preregistros = load_json_array(Path(args.preregistros_input), "preregistros")
        registros = load_json_array(Path(args.registros_input), "registros normales")
    except Exception as e:
        print(f"Error leyendo archivos de entrada: {e}")
        return 1

    base_url = args.base_url.rstrip("/")
    opener = _build_opener(base_url, args.use_system_proxy)

    try:
        token = do_login(
            opener,
            base_url,
            login_usercode,
            args.login_password,
            args.timeout,
        )
    except Exception as e:
        print(f"Error en login: {e}")
        return 1

    auth_headers = {
        "Authorization": f"Bearer {token}",
        "Corporativo": corporativo,
    }

    pre_endpoint = f"{base_url}/visits/create-pre-registry-visit"
    reg_endpoint = f"{base_url}/visits/create-registry-visit"

    pre_ok, pre_err = post_batch(
        opener,
        pre_endpoint,
        preregistros,
        args.timeout,
        auth_headers,
        args.delay_ms,
        args.stop_on_error,
        "PREREGISTRO",
    )

    reg_ok, reg_err = post_batch(
        opener,
        reg_endpoint,
        registros,
        args.timeout,
        auth_headers,
        args.delay_ms,
        args.stop_on_error,
        "REGISTRO_NORMAL",
    )

    print("\nResumen")
    print(f"  Preregistros OK: {pre_ok}")
    print(f"  Preregistros Error: {pre_err}")
    print(f"  Registros OK: {reg_ok}")
    print(f"  Registros Error: {reg_err}")

    return 0 if (pre_err + reg_err) == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
