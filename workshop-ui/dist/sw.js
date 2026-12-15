const CACHE_NAME = "v7-workshop-hub-shell-v5-a7b82c84";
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
const PRECACHE_ASSETS = ["./assets/BeamerApp-BBwCIsi9.js","./assets/BeamerLiveFactCheckTab-Gi994_C6.js","./assets/BeamerPresenterPage-E73k1gk9.js","./assets/BeamerWarmupSlide-DglHGaz-.js","./assets/ContextWindowAnimatic-BB00RS1T.js","./assets/CopyButton-CbW9h20R.js","./assets/GlossaryTip-CJFThsfc.js","./assets/M365SafeToggle-DS41SZZn.js","./assets/McpPacketAnimatic--rvV5Ylh.js","./assets/ModuleHubPage-BfT_3VBT.js","./assets/ObsidianKnowledgeGraph-D5G7qlRk.js","./assets/ParticipantApp-CuxUWOgl.js","./assets/QrCodeSvg-BkvUeJer.js","./assets/RagRetrievalComparator-Cw1YsClk.js","./assets/SlidesDeckPage-CYbHrjEm.js","./assets/StageBackdrop-DNP6d0Eb.js","./assets/Step01Start-DPjYvBnm.js","./assets/Step02Methods-DzmHczxi.js","./assets/Step03Stages-CnC9gvt2.js","./assets/Step04GoalLab-DTuaNnZj.js","./assets/TrackChapterStep-B4rCLx3j.js","./assets/VaultReaderPage-BpLj5o5z.js","./assets/Virtual7Logo-ifak2C46.js","./assets/beamerSync-CQs05aHA.js","./assets/card-BVBzyIBr.js","./assets/collapsible-JiJ5V6Jr.js","./assets/corpus-engine-a_vQURp5.js","./assets/dialog-CsX3SoIh.js","./assets/glossary-BbxBlZha.js","./assets/goalTracks-BWMJub0i.js","./assets/index-BqZ4sZ-9.css","./assets/index-Cx9bTAfk.js","./assets/input-CVNiBqD6.js","./assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/jetbrains-mono-latin-ext-wght-normal-DBQx-q_a.woff2","./assets/jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2","./assets/normalizeFacilitator-T8yHFFOJ.js","./assets/plus-jakarta-sans-latin-ext-wght-normal-DmpS2jIq.woff2","./assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2","./assets/scalePhases-DOGCkI1j.js","./assets/separator-Bs8O4VeU.js","./assets/v7MasterDeck-CjWewYiD.js","./assets/vendor-beamer-B4KmX4wZ.js","./assets/vendor-d3-DMwnHsxv.js","./assets/vendor-icons-CLbAuOXo.js","./assets/vendor-motion-B4rtXbzh.js","./assets/vendor-radix-XVXWnb1x.js","./assets/vendor-react-CAioA8Ci.js","./assets/webMcp-sIt6wwLc.js"];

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
