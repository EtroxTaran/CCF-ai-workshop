@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
if "%PORT%"=="" set "PORT=3777"
set "STAGE_URL=http://127.0.0.1:%PORT%/#/beamer"

set "LAN_MODE=0"
set "LAN_HINT="
set "NODE_EXTRA="
set "PY_BIND=127.0.0.1"
for %%A in (%*) do (
    if /I "%%~A"=="--lan" (
        set "LAN_MODE=1"
        set "LAN_HINT= --lan"
        set "NODE_EXTRA=--lan"
        set "PY_BIND=0.0.0.0"
    )
)

echo.
echo ============================================================
echo   virtual7 CCF Prompt-Werkstatt - Trainer-Buehne (#/beamer)
echo ============================================================
echo   Primaere Online-URL : https://etroxtaran.github.io/CCF-ai-workshop/#/beamer
echo   Workshop-Hub        : https://etroxtaran.github.io/CCF-ai-workshop/#/hub
echo   Lokales Backup      : %STAGE_URL%  ^(App: http://127.0.0.1:%PORT%/ · Hub: http://127.0.0.1:%PORT%/#/hub^)
if "%LAN_MODE%"=="1" (
    echo   LAN-Modus           : aktiv ^(Bind 0.0.0.0:%PORT% — Netzwerk-URLs folgen^)
)
echo.

if not exist "workshop-ui\dist\index.html" (
    echo [FEHLER] workshop-ui\dist\index.html fehlt.
    echo Nutze online https://etroxtaran.github.io/CCF-ai-workshop/#/beamer
    echo oder baue lokal mit: node scripts/build_modules.mjs ^&^& cd workshop-ui ^&^& npm install ^&^& npm run build
    pause
    exit /b 1
)

where node >nul 2>&1
if errorlevel 1 goto :find_python
node -e "process.exit(parseInt(process.versions.node,10)>=18?0:1)" >nul 2>&1
if errorlevel 1 (
    echo [WARNUNG] Gefundenes Node.js ist aelter als v18 - weiche auf Python-Backup aus...
    goto :find_python
)
node -e "const n=require('net'),p=Number(process.argv[1]),h=process.argv[2];if(!Number.isFinite(p)||p<=0)process.exit(1);const s=n.createConnection({host:'127.0.0.1',port:p},()=>{s.end();process.exit(0);});s.on('error',()=>{const srv=n.createServer();srv.once('error',()=>process.exit(0));srv.listen({port:p,host:h,exclusive:true},()=>srv.close(()=>process.exit(1)));});setTimeout(()=>process.exit(1),500);" "%PORT%" "%PY_BIND%" >nul 2>&1
if not errorlevel 1 goto :port_busy
echo [OK] Node.js 18+ gefunden - starte statischen Offline-Backup-Server fuer Trainer-Buehne ^(#/beamer^)...
start "" cmd /c "(timeout /t 2 /nobreak >nul 2>&1 || ping -n 3 127.0.0.1 >nul) && start ^"^" ^"%STAGE_URL%^""
node workshop-ui\server.mjs %NODE_EXTRA%
if errorlevel 1 pause
goto :eof

:find_python
set "PY_CMD="
where py >nul 2>&1
if not errorlevel 1 (
    call py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >nul 2>&1
    if not errorlevel 1 set "PY_CMD=py -3"
)
if defined PY_CMD goto :check_python_port
call python -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >nul 2>&1
if not errorlevel 1 set "PY_CMD=python"
if defined PY_CMD goto :check_python_port
call python3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >nul 2>&1
if not errorlevel 1 set "PY_CMD=python3"
if not defined PY_CMD goto :no_runtime

:check_python_port
call %PY_CMD% -c "import socket,sys;s=socket.socket();s.settimeout(0.5);sys.exit(0 if s.connect_ex(('127.0.0.1',int(sys.argv[1])))==0 else 1)" "%PORT%" >nul 2>&1
if not errorlevel 1 goto :port_busy
call %PY_CMD% -c "import socket,sys;s=socket.socket();hasattr(socket,'SO_EXCLUSIVEADDRUSE') and s.setsockopt(socket.SOL_SOCKET,socket.SO_EXCLUSIVEADDRUSE,1);s.bind((sys.argv[2],int(sys.argv[1])));s.close()" "%PORT%" "%PY_BIND%" >nul 2>&1
if errorlevel 1 goto :port_busy

echo [INFO] Kein Node.js gefunden - starte statischen Offline-Backup-Server fuer Trainer-Buehne ueber Python ^(#/beamer^)...
if "%LAN_MODE%"=="1" (
    echo [LAN] Erreichbar im lokalen Netzwerk unter http://^<DEINE-LAN-IP^>:%PORT%/#/beamer ^(siehe ipconfig^)
)
start "" cmd /c "(timeout /t 2 /nobreak >nul 2>&1 || ping -n 3 127.0.0.1 >nul) && start ^"^" ^"%STAGE_URL%^""
call %PY_CMD% -m http.server %PORT% --bind %PY_BIND% --directory workshop-ui\dist
if errorlevel 1 pause
goto :eof

:port_busy
echo [FEHLER] Port %PORT% ist bereits belegt.
echo Starte mit anderem Port, z. B.:
echo   cmd.exe    : set PORT=3778 ^&^& %~nx0%LAN_HINT%
echo   PowerShell : $env:PORT=3778; .\%~nx0%LAN_HINT%
pause
exit /b 1

:no_runtime
echo [FEHLER] Weder Node.js noch Python 3.7+ gefunden.
echo Nutze direkt die primaere GitHub-Pages-URL:
echo   https://etroxtaran.github.io/CCF-ai-workshop/#/beamer
echo Oder nutze alternativ presentation\CCF_HandsOn_Prompt_Werkstatt.pptx.
pause
exit /b 1
