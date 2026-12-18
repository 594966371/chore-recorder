// 家务打卡 PWA — Service Worker
// bump CACHE version to force update on all clients
const CACHE = "chore-recorder-v5";
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png"
];
const CDN_XLSX = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // cache:"reload" bypasses the browser HTTP cache (GitHub Pages max-age=600),
    // otherwise a new SW can store a stale index.html.
    await cache.addAll(CORE.map(u => new Request(u, { cache: "reload" })));
    try { await cache.add(CDN_XLSX); } catch (_) { /* offline install fallback */ }
  })());
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  // Pages (HTML): network-first so updates show up right away; cache when offline.
  if (sameOrigin && (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/"))) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req, { cache: "no-store" });
        if (res.ok) {
          const cache = await caches.open(CACHE);
          cache.put("./index.html", res.clone());
        }
        return res;
      } catch (_) {
        return (await caches.match("./index.html")) || (await caches.match(req, { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  // Other app files (icons, manifest): cache-first, fall back to network
  if (sameOrigin) {
    e.respondWith((async () => {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res.ok) {
          const cache = await caches.open(CACHE);
          cache.put(req, res.clone());
        }
        return res;
      } catch (_) {
        return (await caches.match("./index.html")) || Response.error();
      }
    })());
    return;
  }

  // CDN (SheetJS): cache-first, network fallback
  if (req.url === CDN_XLSX) {
    e.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res.ok) {
          const cache = await caches.open(CACHE);
          cache.put(req, res.clone());
        }
        return res;
      } catch (_) {
        return Response.error();
      }
    })());
  }
});
