const CACHE_NAME = "v7-workshop-hub-shell-v5-9c3c6062";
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
const PRECACHE_ASSETS = ["./assets/BeamerApp-DJ4AtW-j.js","./assets/BeamerLiveFactCheckTab-C8SZs2tx.js","./assets/BeamerPresenterPage-Bx1zUUG_.js","./assets/BeamerPromptBattleView-yAi6-SEA.js","./assets/BeamerWarmupSlide-CQZzfFRC.js","./assets/CopyButton-CH7k-4iD.js","./assets/GlossaryTip-CycS9g0f.js","./assets/ModuleHubPage-CCOpURUj.js","./assets/ObsidianKnowledgeGraph-DGoOnozA.js","./assets/ParticipantApp-DUvLPy4F.js","./assets/StageBackdrop-DNP6d0Eb.js","./assets/StageMiniDiagram-BEZUslW3.js","./assets/Step01Start-oQZZ79C1.js","./assets/Step02Methods-BDBCqIGt.js","./assets/Step03Stages-cR-o3NK6.js","./assets/Step04GoalLab-VcftizfN.js","./assets/Virtual7Logo-EYUi2Gy7.js","./assets/beamerSync-DiUPkVlU.js","./assets/dialog-CpSyikGL.js","./assets/goalTracks-sDtbm5eZ.js","./assets/index-B6IqJNsd.js","./assets/index-Cuqh-K-q.css","./assets/input-DSl2QoS1.js","./assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/jetbrains-mono-latin-ext-wght-normal-DBQx-q_a.woff2","./assets/jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2","./assets/normalizeFacilitator-yUbq0RtP.js","./assets/plus-jakarta-sans-latin-ext-wght-normal-DmpS2jIq.woff2","./assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2","./assets/scalePhases-DEbhml5a.js","./assets/vendor-beamer-B4KmX4wZ.js","./assets/vendor-d3-DMwnHsxv.js","./assets/vendor-icons-SRry7ur4.js","./assets/vendor-motion-B4rtXbzh.js","./assets/vendor-radix-5HEdBeWU.js","./assets/vendor-react-CAioA8Ci.js"];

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
