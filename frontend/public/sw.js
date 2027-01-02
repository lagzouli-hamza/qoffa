// Sans réseau, rend la dernière version du site gardée par src/offline.ts.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;

  const key = request.mode === "navigate" ? "/" : request;
  event.respondWith(
    fetch(request).catch(async () => (await caches.match(key)) ?? Response.error()),
  );
});
