const CACHE_NAME = "travel-discovery-v1";
const CORE_ASSETS = [
  "/",
  "/src/html/index.html",
  "/src/html/destination.html",
  "/src/css/styles.css",
  "/src/js/data.js",
  "/src/js/main.js",
  "/src/js/destination.js",
  "/src/images/sprite.svg",
  "/src/images/bali.svg",
  "/src/images/swiss-alps.svg",
  "/src/images/rome.svg",
  "/src/images/queenstown.svg",
  "/src/images/santorini.svg",
  "/src/images/kyoto.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match("/src/html/index.html"));
    })
  );
});
