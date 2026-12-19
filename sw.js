// Sustituye a la app Escalas (v1) en los dispositivos que la tenían: solo guarda el mensaje.
// Borra únicamente las copias de Escalas; las de Aeropuerto y Turnos (misma web) no se tocan.
const CACHE = "escalas-v2.0.0";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png",
  "fonts/barlow-400.woff2", "fonts/barlow-600.woff2", "fonts/barlow-condensed-700.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "no-cache" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("escalas-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // Primero la red; sin conexión, la copia guardada.
  e.respondWith(fetch(e.request).catch(async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" && (await cache.match("./"))) || Response.error();
  }));
});
