#!/usr/bin/env node
/**
 * Slim zero-dependency static offline backup server for workshop-ui/dist/.
 */
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, "dist");
const parsedPort = Number(process.env.PORT || 3777);
const PORT = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 3777;
const HAS_LAN_FLAG = process.argv.includes("--lan");
const HOST = HAS_LAN_FLAG ? "0.0.0.0" : process.env.HOST || "127.0.0.1";
const IS_LAN_BOUND = HOST === "0.0.0.0";

export const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".pdf": "application/pdf",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".mp3": "audio/mpeg",
};

const VPN_IFACE_RE =
  /^(?:utun|tun|tap|wg|ppp)\d*$|tap-windows|wintun|\b(?:utun|tun|tap|wg)\d*\b|tailscale|wireguard|openvpn|cisco|anyconnect|zscaler|forti(?:net|client)|globalprotect|pulse|juniper|nordlynx|proton|mullvad|warp|zerotier|hamachi|\bvpn\b/i;
const VIRTUAL_IFACE_RE =
  /vethernet|\bwsl\b|hyper-v|docker|virtualbox|vboxnet|vmware|vmnet|^br-|^veth|^virbr|podman|lxc|lxd|teredo|isatap|npcap|loopback/i;
const LAN_IFACE_RE =
  /wi-?fi|wlan|drahtlos|ethernet|^eth\d*$|^en\d+$|^enp\d|^ens\d|^eno\d|^wlp\d|^wlo\d|\blan\b/i;
const WIFI_IFACE_RE = /wi-?fi|wlan|drahtlos|^wlp\d|^wlo\d/i;

function isPrivateRfc1918(address) {
  const parts = String(address || "").split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return false;
  }
  const [o1, o2] = parts;
  return o1 === 10 || (o1 === 172 && o2 >= 16 && o2 <= 31) || (o1 === 192 && o2 === 168);
}

function isCgnatAddress(address) {
  const parts = String(address || "").split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return false;
  }
  return parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127;
}

export function classifyNetworkInterface(name, address) {
  const ifaceName = String(name || "").trim();
  const addr = String(address || "").trim();
  if (isCgnatAddress(addr) || VPN_IFACE_RE.test(ifaceName)) {
    return "vpn";
  }
  if (VIRTUAL_IFACE_RE.test(ifaceName)) {
    return "virtual";
  }
  if (LAN_IFACE_RE.test(ifaceName)) {
    return "lan";
  }
  return "other";
}

const KIND_PRIORITY = { lan: 0, other: 1, virtual: 2, vpn: 3 };

export function getLanInterfaces(ifacesOverride = os.networkInterfaces()) {
  const byAddress = new Map();
  let ifaces = ifacesOverride;
  if (!ifaces || typeof ifaces !== "object") {
    try {
      ifaces = os.networkInterfaces();
    } catch {
      return [];
    }
  }

  for (const [name, entries] of Object.entries(ifaces)) {
    if (!Array.isArray(entries)) continue;
    for (const info of entries) {
      if (!info || info.internal) continue;
      const isV4 = info.family === "IPv4" || info.family === 4;
      const addr = String(info.address || "").trim();
      if (!isV4 || !addr) continue;
      if (addr.startsWith("127.") || addr.startsWith("169.254.")) continue;

      const kind = classifyNetworkInterface(name, addr);
      const existing = byAddress.get(addr);
      if (!existing || KIND_PRIORITY[kind] < KIND_PRIORITY[existing.kind]) {
        byAddress.set(addr, { address: addr, name, kind });
      }
    }
  }

  return Array.from(byAddress.values()).sort((a, b) => {
    const kindDiff = KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind];
    if (kindDiff !== 0) return kindDiff;

    const privDiff = Number(isPrivateRfc1918(b.address)) - Number(isPrivateRfc1918(a.address));
    if (privDiff !== 0) return privDiff;

    if (a.kind === "lan") {
      const wifiDiff = Number(WIFI_IFACE_RE.test(b.name)) - Number(WIFI_IFACE_RE.test(a.name));
      if (wifiDiff !== 0) return wifiDiff;
    }

    return a.name.localeCompare(b.name) || a.address.localeCompare(b.address);
  });
}

export function getLanUrls(ifacesOverride, port = PORT) {
  const urls = [];
  const interfaces = getLanInterfaces(ifacesOverride);
  for (const iface of interfaces) {
    if (iface.kind === "lan" || iface.kind === "other") {
      urls.push(`http://${iface.address}:${port}/`);
    }
  }
  return [...new Set(urls)];
}

function getCacheControl(pathname, filePath) {
  if (pathname === "/sw.js" || path.basename(filePath).toLowerCase() === "sw.js") {
    return "no-cache";
  }
  if (pathname.startsWith("/assets/")) {
    return "public, max-age=31536000, immutable";
  }
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".html" || ext === ".json") {
    return "no-cache";
  }
  return "public, max-age=3600";
}

const sendText = (res, status, msg) => {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(msg);
};

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") return sendText(res, 405, "Method Not Allowed");

  let urlObj;
  let pathname;
  try {
    urlObj = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
    pathname = decodeURIComponent(urlObj.pathname);
  } catch {
    return sendText(res, 400, "Bad Request");
  }
  if (pathname.includes("\0")) return sendText(res, 400, "Bad Request");
  const search = urlObj.search || "";

  if (pathname === "/api/lan-info") {
    const payload = JSON.stringify({
      host: HOST,
      port: PORT,
      isLanBound: IS_LAN_BOUND,
      lanUrls: getLanUrls(),
      interfaces: getLanInterfaces(),
    });
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-cache",
      "Content-Length": String(Buffer.byteLength(payload, "utf8")),
    });
    if (req.method === "HEAD") return res.end();
    return res.end(payload);
  }

  if (pathname === "/beamer/" || pathname === "/beamer-presenter/" || pathname === "/hub/") {
    const targetHash =
      pathname === "/beamer-presenter/"
        ? "/#/beamer-presenter"
        : pathname === "/hub/"
          ? "/#/hub"
          : "/#/beamer";
    res.writeHead(302, {
      Location: `${targetHash}${search}`,
      "Cache-Control": "no-cache",
    });
    return res.end();
  }

  const modMatch = urlObj.pathname.match(
    /^\/(m\/[^/?#]+(?:\/(?:beamer-presenter|beamer|hub|start|methods|stages|paths))?)\/?$/i
  );
  if (modMatch) {
    res.writeHead(302, {
      Location: `/#/${modMatch[1]}${search}`,
      "Cache-Control": "no-cache",
    });
    return res.end();
  }

  if (!fs.existsSync(DIST_DIR)) return sendText(res, 500, "workshop-ui/dist fehlt. Bitte zuerst 'node scripts/build_modules.mjs' und in workshop-ui 'npm run build' ausführen.");

  const reqRel =
    pathname === "/" || pathname === "/beamer" || pathname === "/beamer-presenter" || pathname === "/hub"
      ? "index.html"
      : pathname.replace(/^\/+/, "");
  let filePath = path.resolve(DIST_DIR, reqRel);
  const rel = path.relative(DIST_DIR, filePath);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return sendText(res, 403, "Forbidden");

  let stat = null;
  try {
    stat = fs.statSync(filePath);
  } catch {
    stat = null;
  }

  if (!stat || stat.isDirectory()) {
    if (path.extname(reqRel)) return sendText(res, 404, "Not Found");
    filePath = path.join(DIST_DIR, "index.html");
    try {
      stat = fs.statSync(filePath);
    } catch {
      return sendText(res, 404, "Not Found");
    }
  }

  const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  const cacheControl = getCacheControl(pathname, filePath);
  const rangeHeader = req.headers.range;

  if (rangeHeader && /^bytes=\d*-\d*$/i.test(rangeHeader)) {
    const [rawStart, rawEnd] = rangeHeader.replace(/^bytes=/i, "").split("-");
    const start = rawStart ? Number(rawStart) : Math.max(0, stat.size - Number(rawEnd || 0));
    const end = rawStart && rawEnd ? Math.min(stat.size - 1, Number(rawEnd)) : stat.size - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= stat.size) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      return res.end();
    }
    res.writeHead(206, {
      "Content-Type": contentType,
      "Cache-Control": cacheControl,
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": String(end - start + 1),
    });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(filePath, { start, end })
      .on("error", () => !res.headersSent && sendText(res, 500, "Read Error"))
      .pipe(res);
    return;
  }

  res.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": cacheControl,
    "Accept-Ranges": "bytes",
    "Content-Length": String(stat.size),
  });
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(filePath).on("error", () => !res.headersSent && sendText(res, 500, "Read Error")).pipe(res);
});

server.on("error", (err) => {
  console.error(`[server] Fehler auf ${HOST}:${PORT}: ${err.message}`);
  process.exit(1);
});

const isDirectRun = (() => {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(fs.realpathSync(path.resolve(process.argv[1]))).href;
  } catch {
    return import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
  }
})();

if (isDirectRun) {
  for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => server.close(() => process.exit(0)));

  server.listen(PORT, HOST, () => {
    const displayHost = IS_LAN_BOUND ? "127.0.0.1" : HOST;
    const lanUrls = IS_LAN_BOUND ? getLanUrls() : [];
    const lanLine = lanUrls.length
      ? `\n  LAN-Adressen  : ${lanUrls.join(", ")}`
      : IS_LAN_BOUND
        ? "\n  LAN-Modus     : gebunden auf 0.0.0.0 (keine externe IPv4-Schnittstelle erkannt)"
        : "";
    console.log(`\nvirtual7 Prompt-Werkstatt (Offline-Backup)\n  Workshop-App  : http://${displayHost}:${PORT}/\n  Präsentation  : http://${displayHost}:${PORT}/#/slides\n  Workshop-Hub  : http://${displayHost}:${PORT}/#/hub\n  Trainer-Bühne : http://${displayHost}:${PORT}/#/beamer${lanLine}\n`);
  });
}
