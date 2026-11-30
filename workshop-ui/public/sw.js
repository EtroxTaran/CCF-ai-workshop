const CACHE_NAME = "v7-workshop-hub-shell-v5";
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
const PRECACHE_ASSETS = []; // __VITE_PRECACHE_ASSETS__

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
