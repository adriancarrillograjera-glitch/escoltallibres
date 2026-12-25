// EscoltaLlibres: guarda la app en el dispositivo para que funcione sin conexión.
// La versión cambia sola cada vez que cambia algún archivo, y eso dispara la actualización.
const VERSION = "d5024589d10a";
const CACHE = "escoltallibres-" + VERSION;
const FILES = ["./", "index.html", "novedades.json", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("escoltallibres-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", (e) => { if (e.data === "skipWaiting") self.skipWaiting(); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(caches.match(r, { cacheName: CACHE, ignoreSearch: true }).then((m) => m || fetch(r).catch(() => caches.match("index.html", { cacheName: CACHE }))));
    return;
  }
  e.respondWith(caches.match(r, { cacheName: CACHE, ignoreSearch: true }).then((m) => m || fetch(r)));
});
