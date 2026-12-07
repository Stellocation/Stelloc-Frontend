/* Only public app shell pages and immutable build assets may be cached.
   Never store API, authenticated responses, wallet transactions or cookies. */
const CACHE = "stelloc-public-shell-v2";
const ROUTES = new Set(["/", "/allocations", "/allocations/new", "/funding", "/payments", "/approvals", "/records", "/team"]);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add("/")).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("authorization")) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (request.mode === "navigate") {
    if (!ROUTES.has(url.pathname)) return;
    event.respondWith(fetch(request).then(response => {
      if (response.ok && !response.headers.has("set-cookie") &&
          !/private|no-store/i.test(response.headers.get("cache-control") || "")) {
        const copy = response.clone();
        void caches.open(CACHE).then(cache => cache.put(url.pathname, copy));
      }
      return response;
    }).catch(async () => (await caches.match(url.pathname)) ?? (await caches.match("/")) ?? Response.error()));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(caches.match(request).then(cached => cached ?? fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        void caches.open(CACHE).then(cache => cache.put(request, copy));
      }
      return response;
    })));
  }
});
