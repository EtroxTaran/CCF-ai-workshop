const CACHE_NAME = "v7-workshop-hub-shell-v5-5c5341cb";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-maskable.svg",
  "./modules/catalog.json",
  "./modules/prompt-werkstatt-tierwelt/data.json",
  "./modules/prompt-werkstatt-tierwelt/searchIndex.json",
  "./modules/context-engineering-projekt/data.json",
  "./modules/context-engineering-projekt/searchIndex.json",
];
const PRECACHE_ASSETS = ["./assets/BeamerApp-DJYfBETx.js","./assets/BeamerLiveFactCheckTab-Bs97V7HK.js","./assets/BeamerPresenterPage-Cv1_WZcw.js","./assets/BeamerWarmupSlide-CVJXCp-M.js","./assets/CopyButton-CA0jTw_I.js","./assets/GlossaryTip-DQFRq23T.js","./assets/McpPacketAnimatic-Cg7hC_M3.js","./assets/ModuleHubPage-BMR1HP66.js","./assets/ObsidianKnowledgeGraph-DfzCnPAm.js","./assets/ParticipantApp-DBptEK2j.js","./assets/QrCodeSvg-BkvUeJer.js","./assets/SlidesDeckPage-CP6-QAza.js","./assets/StageBackdrop-DNP6d0Eb.js","./assets/Step01Start-czD2z_7z.js","./assets/Step02Methods-hV-g6X-E.js","./assets/Step03Stages-Co6uGspa.js","./assets/Step04GoalLab-Dg6-SP8d.js","./assets/VaultReaderPage-CjtRuCvY.js","./assets/Virtual7Logo-DaUADSTm.js","./assets/beamerSync-B5TY8-9_.js","./assets/card-CKpcLg6Q.js","./assets/collapsible-Dyi7E0iH.js","./assets/dialog-1xpeYxBM.js","./assets/goalTracks-retcdXcK.js","./assets/index-BqZ4sZ-9.css","./assets/index-Dc549qQQ.js","./assets/input-DoXao35T.js","./assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/jetbrains-mono-latin-ext-wght-normal-DBQx-q_a.woff2","./assets/jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2","./assets/normalizeFacilitator-T8yHFFOJ.js","./assets/plus-jakarta-sans-latin-ext-wght-normal-DmpS2jIq.woff2","./assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2","./assets/scalePhases-DOGCkI1j.js","./assets/separator-C40x8qcf.js","./assets/v7MasterDeck-CjWewYiD.js","./assets/vendor-beamer-B4KmX4wZ.js","./assets/vendor-d3-DMwnHsxv.js","./assets/vendor-icons-BEfMQFtG.js","./assets/vendor-motion-B4rtXbzh.js","./assets/vendor-radix-XVXWnb1x.js","./assets/vendor-react-CAioA8Ci.js","./assets/webMcp-sIt6wwLc.js"];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  const urls = Array.from(new Set([...SHELL_ASSETS, ...PRECACHE_ASSETS]));
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(urls.map((assetUrl) => cache.add(assetUrl)))
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("sw.js")) return;

  const pathSegments = url.pathname.split(/\/+/).filter(Boolean);

  if (pathSegments.includes("api") || url.pathname.endsWith("api/lan-info")) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(JSON.stringify({ error: "offline", isLanBound: false, lanUrls: [] }), {
            status: 503,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
            },
          })
      )
    );
    return;
  }

  if (pathSegments.includes("assets")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response.ok && response.type === "basic") {
              const clone = response.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, clone))
                .catch(() => undefined);
            }
            return response;
          })
          .catch(
            () =>
              new Response("Asset offline", {
                status: 503,
                headers: { "Content-Type": "text/plain; charset=utf-8" },
              })
          );
      })
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && response.type === "basic") {
            const clone = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, clone))
              .catch(() => undefined);
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match("./index.html"))
            .then((cached) => cached || caches.match("./"))
            .then(
              (cached) =>
                cached ||
                new Response("Offline", {
                  status: 503,
                  headers: { "Content-Type": "text/html; charset=utf-8" },
                })
            )
        )
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.type === "basic") {
          const clone = response.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, clone))
            .catch(() => undefined);
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then(
          (cached) =>
            cached ||
            new Response("Offline", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            })
        )
      )
  );
});
