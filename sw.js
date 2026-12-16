const cacheName = "llm-explorer-v1";
const assets = [
  "./", "./index.html", "./assessment.html", "./architecture.html", "./vector-search.html",
  "./comparison.html", "./security.html", "./research.html", "./css/style.css", "./js/main.js",
  "./js/architecture.js", "./js/vector-search.js", "./data/sample-vectors.json", "./assets/retrieval.svg",
  "./assets/icon-192.png", "./assets/icon-512.png", "./manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith("llm-explorer-") && key !== cacheName).map((key) => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(event.request)) || Response.error();
  }));
});
