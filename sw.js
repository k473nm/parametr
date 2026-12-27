const CACHE_NAME = "parametr-shell-v34";
const APP_SHELL = [
  "./",
  "./index.html",
  "./tools.html",
  "./factorization.html",
  "./graph.html",
  "./matrices.html",
  "./complex.html",
  "./stats.html",
  "./calculus.html",
  "./sequences.html",
  "./geometry.html",
  "./404.html",
  "./tiling.html",
  "./assets/css/style.css?v=10",
  "./assets/css/glass.css?v=2",
  "./assets/css/experience.css?v=2",
  "./assets/css/studio.css?v=1",
  "./assets/js/parser.js?v=1",
  "./assets/js/app.js?v=12",
  "./manifest.webmanifest",
  "./assets/icon.svg?v=2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("parametr-shell-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    !url.pathname.startsWith(new URL("./", self.registration.scope).pathname)
  ) {
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Always check the network first for page navigations so an installed
    // app cannot keep displaying an old HTML document after deployment.
    if (request.mode === "navigate") {
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response && response.ok) {
          await cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        return (await cache.match(request)) ||
          (await cache.match("./index.html")) ||
          Response.error();
      }
    }

    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response && response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      return Response.error();
    }
  })());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
