/* Chord Coach — service worker (network-first, anti-staleness) */
const CACHE = "chord-coach-v6";
const SHELL = [
  "./",
  "index.html",
  "styles.css",
  "engine.js",
  "app.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // app shell : NETWORK-FIRST — toujours la dernière version en ligne ;
    // le cache n'est qu'un secours hors-ligne (plus jamais de mélange de versions).
    e.respondWith(
      fetch(req).then((res) => {
        if (res && res.status === 200) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
        return res;
      }).catch(() => caches.match(req))
    );
  } else if (url.hostname.includes("gstatic") || url.hostname.includes("googleapis")) {
    // polices Google : cache-first opportuniste (immuables)
    e.respondWith(
      caches.match(req).then((c) => c || fetch(req).then((res) => {
        const cp = res.clone(); caches.open(CACHE).then((ch) => ch.put(req, cp)); return res;
      }).catch(() => c))
    );
  }
});
