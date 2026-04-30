const STATIC_CACHE = "travel-static-v2";
const RUNTIME_CACHE = "travel-runtime-v2";
const IMAGE_CACHE = "travel-images-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./destination.html",
  "./css/styles.css",
  "./js/data.js",
  "./js/main.js",
  "./js/destination.js",
  "./images/sprite.svg",
  "./images/bali.webp",
  "./images/swiss-alps.svg",
  "./images/rome.svg",
  "./images/queenstown.svg",
  "./images/santorini.svg",
  "./images/kyoto.svg",
  "./fonts/poppins-latin-400.woff2",
  "./fonts/poppins-latin-500.woff2",
  "./fonts/poppins-latin-700.woff2"
];

const isStaticAsset = (pathname) =>
  pathname.endsWith(".css") ||
  pathname.endsWith(".js") ||
  pathname.endsWith(".woff2") ||
  pathname.endsWith(".svg") ||
  pathname.endsWith(".png") ||
  pathname.endsWith(".jpg") ||
  pathname.endsWith(".jpeg") ||
  pathname.endsWith(".webp");

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(CORE_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => ![STATIC_CACHE, RUNTIME_CACHE, IMAGE_CACHE].includes(key)).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const url = new URL(event.request.url);
  const isCDNRequest = url.origin === "https://cdn.jsdelivr.net";
  const isNavigationRequest = event.request.mode === "navigate";
  const isImageRequest = event.request.destination === "image";

  if (isNavigationRequest) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match("./index.html");
          return cachedPage || Response.error();
        })
    );
    return;
  }

  if (isImageRequest) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const refresh = fetch(event.request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(IMAGE_CACHE).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || refresh;
      })
    );
    return;
  }

  if (isStaticAsset(url.pathname) || isCDNRequest) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(isCDNRequest ? RUNTIME_CACHE : STATIC_CACHE).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
    return;
  }
});
