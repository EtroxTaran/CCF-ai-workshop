#!/usr/bin/env bash
set -euo pipefail

SOURCE="${BASH_SOURCE[0]}"
while [ -L "$SOURCE" ]; do
  DIR="$(cd -P "$(dirname "$SOURCE")" >/dev/null 2>&1 && pwd)"
  TARGET="$(readlink "$SOURCE")"
  if [[ "$TARGET" != /* ]]; then
    SOURCE="$DIR/$TARGET"
  else
    SOURCE="$TARGET"
  fi
done
SCRIPT_DIR="$(cd -P "$(dirname "$SOURCE")" >/dev/null 2>&1 && pwd)"
cd "$SCRIPT_DIR"

PORT="${PORT:-3777}"
STAGE_URL="http://127.0.0.1:${PORT}/#/beamer"
LAN_MODE=0
LAN_HINT=""
NODE_ARGS=("workshop-ui/server.mjs")
PY_BIND="127.0.0.1"

while [ "$#" -gt 0 ]; do
  case "$1" in
    --lan)
      LAN_MODE=1
      LAN_HINT=" --lan"
      NODE_ARGS=("workshop-ui/server.mjs" "--lan")
      PY_BIND="0.0.0.0"
      ;;
  esac
  shift
done

echo ""
echo "============================================================"
echo "  virtual7 CCF Prompt-Werkstatt - Trainer-Bühne (#/beamer)"
echo "============================================================"
echo "  Primäre Online-URL : https://etroxtaran.github.io/CCF-ai-workshop/#/beamer"
echo "  Workshop-Hub       : https://etroxtaran.github.io/CCF-ai-workshop/#/hub"
echo "  Lokales Backup     : ${STAGE_URL} (App: http://127.0.0.1:${PORT}/ | Hub: http://127.0.0.1:${PORT}/#/hub)"
if [ "$LAN_MODE" -eq 1 ]; then
  echo "  LAN-Modus          : aktiv (Bind 0.0.0.0:${PORT} — Netzwerk-URLs folgen)"
fi
echo ""

if [ ! -f "workshop-ui/dist/index.html" ]; then
  echo "[FEHLER] workshop-ui/dist/index.html fehlt."
  echo "Nutze online https://etroxtaran.github.io/CCF-ai-workshop/#/beamer"
  echo "oder baue lokal mit: node scripts/build_modules.mjs && cd workshop-ui && npm install && npm run build"
  exit 1
fi

is_port_busy() {
  local port="$1"
  if command -v node >/dev/null 2>&1; then
    node -e "const n=require('net'),p=Number(process.argv[1]);if(!Number.isFinite(p)||p<=0)process.exit(1);const s=n.createConnection({host:'127.0.0.1',port:p},()=>{s.end();process.exit(0);});s.on('error',()=>process.exit(1));setTimeout(()=>process.exit(1),500);" "$port" >/dev/null 2>&1
    return $?
  elif command -v python3 >/dev/null 2>&1; then
    python3 -c "import socket,sys;s=socket.socket();s.settimeout(0.5);sys.exit(0 if s.connect_ex(('127.0.0.1',int(sys.argv[1])))==0 else 1)" "$port" >/dev/null 2>&1
    return $?
  elif command -v python >/dev/null 2>&1; then
    python -c "import socket,sys;s=socket.socket();s.settimeout(0.5);sys.exit(0 if s.connect_ex(('127.0.0.1',int(sys.argv[1])))==0 else 1)" "$port" >/dev/null 2>&1
    return $?
  fi
  return 1
}

if is_port_busy "$PORT"; then
  echo "[FEHLER] Port ${PORT} ist bereits belegt."
  echo "Starte mit anderem Port, z. B.: PORT=3778 $0${LAN_HINT}"
  exit 1
fi

wait_for_server() {
  local port="$1"
  local i=0
  while [ "$i" -lt 30 ]; do
    if command -v curl >/dev/null 2>&1; then
      if curl -fsS --max-time 1 "http://127.0.0.1:${port}/" >/dev/null 2>&1; then
        return 0
      fi
    elif is_port_busy "$port"; then
      return 0
    fi
    sleep 0.2
    i=$((i + 1))
  done
  return 1
}

open_browser() {
  local url="$1"
  (
    wait_for_server "$PORT" || true
    if command -v xdg-open >/dev/null 2>&1; then
      xdg-open "$url" >/dev/null 2>&1 || true
    elif command -v open >/dev/null 2>&1; then
      open "$url" >/dev/null 2>&1 || true
    elif command -v wslview >/dev/null 2>&1; then
      wslview "$url" >/dev/null 2>&1 || true
    fi
  ) &
}

if command -v node >/dev/null 2>&1 && node -e "process.exit(parseInt(process.versions.node,10)>=18?0:1)" >/dev/null 2>&1; then
  echo "[OK] Node.js 18+ gefunden - starte statischen Offline-Backup-Server für Trainer-Bühne (#/beamer)..."
  open_browser "$STAGE_URL"
  PORT="$PORT" exec node "${NODE_ARGS[@]}"
elif command -v node >/dev/null 2>&1; then
  echo "[WARNUNG] Gefundenes Node.js ist älter als v18 - weiche auf Python-Backup aus..."
fi

PY_CMD=""
if command -v python3 >/dev/null 2>&1 && python3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >/dev/null 2>&1; then
  PY_CMD="python3"
elif command -v python >/dev/null 2>&1 && python -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >/dev/null 2>&1; then
  PY_CMD="python"
fi

if [ -n "$PY_CMD" ]; then
  echo "[INFO] Kein Node.js gefunden - starte statischen Offline-Backup-Server für Trainer-Bühne über Python (#/beamer)..."
  if [ "$LAN_MODE" -eq 1 ]; then
    echo "[LAN] Erreichbar im lokalen Netzwerk unter http://<DEINE-LAN-IP>:${PORT}/#/beamer"
  fi
  open_browser "$STAGE_URL"
  exec "$PY_CMD" -m http.server "$PORT" --bind "$PY_BIND" --directory workshop-ui/dist
fi

echo "[FEHLER] Weder Node.js noch Python 3.7+ gefunden."
echo "Nutze direkt die primäre GitHub-Pages-URL:"
echo "  https://etroxtaran.github.io/CCF-ai-workshop/#/beamer"
echo "Oder nutze alternativ presentation/CCF_HandsOn_Prompt_Werkstatt.pptx."
exit 1
