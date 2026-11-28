@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
if "%PORT%"=="" set "PORT=3777"
set "APP_URL=http://127.0.0.1:%PORT%/"

set "LAN_MODE=0"
set "NODE_EXTRA="
set "PY_BIND=127.0.0.1"
for %%A in (%*) do (
    if /I "%%~A"=="--lan" (
        set "LAN_MODE=1"
        set "NODE_EXTRA=--lan"
        set "PY_BIND=0.0.0.0"
    )
)

echo.
echo ============================================================
echo   virtual7 CCF Prompt-Werkstatt - Offline-Backup (#/)
echo ============================================================
echo   Primaere Online-URL : https://etroxtaran.github.io/CCF-ai-workshop/
echo   Workshop-Hub        : https://etroxtaran.github.io/CCF-ai-workshop/#/hub
echo   Lokales Backup      : %APP_URL%  ^(Hub: %APP_URL%#/hub · Buehne: %APP_URL%#/beamer^)
if "%LAN_MODE%"=="1" (
    echo   LAN-Modus           : aktiv ^(Bind 0.0.0.0:%PORT% — Netzwerk-URLs folgen^)
)
echo.

if not exist "workshop-ui\dist\index.html" (
    echo [FEHLER] workshop-ui\dist\index.html fehlt.
    echo Nutze online https://etroxtaran.github.io/CCF-ai-workshop/
    echo oder baue lokal mit: node scripts/build_modules.mjs ^&^& cd workshop-ui ^&^& npm install ^&^& npm run build
    pause
    exit /b 1
)

where node >nul 2>&1
if not errorlevel 1 (
    node -e "process.exit(parseInt(process.versions.node,10)>=18?0:1)" >nul 2>&1
    if not errorlevel 1 (
        echo [OK] Node.js 18+ gefunden - starte statischen Offline-Backup-Server fuer Workshop-App ^(#/^)...
        start "" cmd /c "(timeout /t 2 /nobreak >nul 2>&1 || ping -n 3 127.0.0.1 >nul) && start ^"^" ^"%APP_URL%^""
        node workshop-ui\server.mjs %NODE_EXTRA%
        if errorlevel 1 pause
        goto :eof
    ) else (
        echo [WARNUNG] Gefundenes Node.js ist aelter als v18 - weiche auf Python-Backup aus...
    )
)

set "PY_CMD="
call python -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >nul 2>&1
if not errorlevel 1 set "PY_CMD=python"
if defined PY_CMD goto :run_python
call py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >nul 2>&1
if not errorlevel 1 set "PY_CMD=py -3"
if defined PY_CMD goto :run_python
call python3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >nul 2>&1
if not errorlevel 1 set "PY_CMD=python3"

:run_python

if defined PY_CMD (
    echo [INFO] Kein Node.js gefunden - starte statischen Offline-Backup-Server ueber Python ^(#/^)...
    if "%LAN_MODE%"=="1" (
        echo [LAN] Erreichbar im lokalen Netzwerk unter http://^<DEINE-LAN-IP^>:%PORT%/ ^(siehe ipconfig^)
    )
    start "" cmd /c "(timeout /t 2 /nobreak >nul 2>&1 || ping -n 3 127.0.0.1 >nul) && start ^"^" ^"%APP_URL%^""
    call %PY_CMD% -m http.server %PORT% --bind %PY_BIND% --directory workshop-ui\dist
    if errorlevel 1 pause
    goto :eof
)

echo [FEHLER] Weder Node.js noch Python 3.7+ gefunden.
echo Nutze direkt die primaere GitHub-Pages-URL:
echo   https://etroxtaran.github.io/CCF-ai-workshop/
echo Oder oeffne alternativ README.md und aufgaben.md.
pause
exit /b 1
