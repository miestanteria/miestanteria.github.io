// Primero internet (para ver siempre la última versión) y, sin conexión, lo guardado
const CACHE = "estanteria-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
    const url = new URL(e.request.url);
    const propio = url.origin === location.origin;
    const libreria = url.origin === "https://www.gstatic.com" || url.hostname.startsWith("fonts.");
    if (e.request.method !== "GET" || !(propio || libreria)) return;

    e.respondWith(
        fetch(e.request)
            .then(respuesta => {
                if (respuesta.ok) {
                    const copia = respuesta.clone();
                    e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia)));
                }
                return respuesta;
            })
            .catch(async () => (await caches.match(e.request)) || Response.error())
    );
});
