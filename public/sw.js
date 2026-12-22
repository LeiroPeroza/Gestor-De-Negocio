const CACHE_NAME = "mi-negocio-cache-v2";

function urlEnScope(rutaRelativa) {
  return new URL(rutaRelativa, self.registration.scope).href;
}

self.addEventListener("install", (event) => {
  const precacheUrls = [
    urlEnScope("./"),
    urlEnScope("index.html"),
    urlEnScope("manifest.json"),
    urlEnScope("icons/icon-192.png"),
    urlEnScope("icons/icon-512.png"),
  ];
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(precacheUrls))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;

  // No interceptar métodos de escritura ni esquemas externos
  if (req.method !== "GET") return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // Nunca cachear ni interceptar peticiones a Supabase ni a DolarAPI
  if (
    url.hostname.endsWith("supabase.co") ||
    url.hostname.endsWith("dolarapi.com")
  ) {
    return;
  }

  // Navegación SPA: Network-First con respaldo offline al index.html del scope actual
  if (req.mode === "navigate") {
    const indexUrl = urlEnScope("index.html");
    event.respondWith(
      fetch(req)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(indexUrl, copy));
          }
          return response;
        })
        .catch(() => caches.match(indexUrl))
    );
    return;
  }

  // Recursos estáticos del mismo origen: Network-First con fallback a caché
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((response) => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return response;
        })
        .catch(() => caches.match(req))
    );
  }
});
