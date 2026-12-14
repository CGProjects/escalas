const CACHE = "escalas-20261214-031938";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  // La página de revisión (/revision/) no es la app: ni se guarda ni se sirve desde la caché.
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin || new URL(e.request.url).pathname.includes("/revision/")) return;
  const page = e.request.mode === "navigate" || /\/(index\.html)?$/.test(new URL(e.request.url).pathname);
  e.respondWith(caches.open(CACHE).then(async cache => {
    if (page) {
      // La página: primero la red (siempre la última versión); sin conexión, la copia guardada.
      try {
        const r = await fetch(e.request, { cache: "no-store" });
        if (r.ok) { cache.put("index.html", r.clone()); return r; }
      } catch (err) { /* sin conexión */ }
      return (await cache.match("index.html")) || (await cache.match("./"));
    }
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || cache.match("index.html");
  }));
});