@echo off
setlocal

REM Ejecutar desde la carpeta backend\SistemaGaritaService
cd /d "%~dp0"

set "PY=.venv\Scripts\python.exe"
set "BASE_URL=http://127.0.0.1:8000"
set "USERS_INPUT=..\users.json"
set "PREREG_INPUT=..\preregistros.json"
set "REG_INPUT=..\registros_normales.json"

REM Usuario para login y header Corporativo (por defecto Angie: idCodigo 3)
set "LOGIN_USERCODE=1"
set "LOGIN_PASSWORD=supADMIN"
set "CORPORATIVO=%LOGIN_USERCODE%"

echo ==================================================
echo 1) Cargando usuarios desde %USERS_INPUT%
echo ==================================================
"%PY%" scripts\bulk_create_users.py --input "%USERS_INPUT%" --endpoint "%BASE_URL%/auth/create-user"
set USERS_EXIT=%ERRORLEVEL%

if %USERS_EXIT% neq 0 (
  echo.
  echo [AVISO] La carga de usuarios devolvio codigo %USERS_EXIT%.
  echo         Si ya existen usuarios, puedes ignorarlo y continuar.
)

echo.
echo ==================================================
echo 2) Creando preregistros y registros normales
echo ==================================================
"%PY%" scripts\bulk_create_visits.py ^
  --preregistros-input "%PREREG_INPUT%" ^
  --registros-input "%REG_INPUT%" ^
  --base-url "%BASE_URL%" ^
  --login-usercode "%LOGIN_USERCODE%" ^
  --login-password "%LOGIN_PASSWORD%" ^
  --corporativo "%CORPORATIVO%"
set VISITS_EXIT=%ERRORLEVEL%

echo.
if %VISITS_EXIT% neq 0 (
  echo [ERROR] El proceso de visitas finalizo con codigo %VISITS_EXIT%.
  endlocal & exit /b %VISITS_EXIT%
)

echo [OK] Proceso completado.
endlocal & exit /b 0
