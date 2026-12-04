const CACHE_NAME = "v7-workshop-hub-shell-v5-28a661c4";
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
const PRECACHE_ASSETS = ["./assets/AudioGuideChip-2c4mvnGn.js","./assets/BeamerApp-CfASycnn.js","./assets/BeamerLiveFactCheckTab-C3oQ6sNB.js","./assets/BeamerPresenterPage-DHKBWXye.js","./assets/BeamerPromptBattleView---V2Tqc9.js","./assets/BeamerWarmupSlide-BNkU_Yyh.js","./assets/CopyButton-DCmgfTFd.js","./assets/GlossaryTip-HmpOJwxm.js","./assets/McpPacketAnimatic-zTjf2NRo.js","./assets/ModuleHubPage-D_B_bE5p.js","./assets/ObsidianKnowledgeGraph-DiSk4U-T.js","./assets/ParticipantApp-CFaoI5nB.js","./assets/StageBackdrop-DNP6d0Eb.js","./assets/StageMiniDiagram-BEZUslW3.js","./assets/Step01Start-BG04h_Mv.js","./assets/Step02Methods-BwQxHcVw.js","./assets/Step03Stages-D8ZEjXrU.js","./assets/Step04GoalLab-BUs61mfy.js","./assets/VaultReaderPage-BAaqXYJI.js","./assets/goalTracks-C6g3SK2w.js","./assets/index-CqEFGhQ3.js","./assets/index-wEwp0cLK.css","./assets/input-CiM3HGjA.js","./assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/jetbrains-mono-latin-ext-wght-normal-DBQx-q_a.woff2","./assets/jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2","./assets/normalizeFacilitator-T8yHFFOJ.js","./assets/plus-jakarta-sans-latin-ext-wght-normal-DmpS2jIq.woff2","./assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2","./assets/scalePhases-CnoeT3Qc.js","./assets/separator-fSdy9ZE2.js","./assets/vendor-beamer-B4KmX4wZ.js","./assets/vendor-d3-DMwnHsxv.js","./assets/vendor-icons-DqFsYeuA.js","./assets/vendor-motion-B4rtXbzh.js","./assets/vendor-radix-l5T518hV.js","./assets/vendor-react-CAioA8Ci.js"];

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
