/* ============================================================
   Service Worker — Sabor Kebab Pizzería
   Estrategia: Cache-first para assets estáticos,
               Network-first para HTML y datos
   ============================================================ */
var CACHE = "sk-v1";
var STATIC = [
  "/",
  "/index.html",
  "/styles.css",
  "/main.js",
  "/lib/manifest.js",
  "/lib/gsap.min.js",
  "/assets/favicon.svg",
  "/assets/manifest.json"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(STATIC); })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  /* Never intercept cross-origin or non-GET */
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  /* HTML: network-first */
  if (e.request.headers.get("accept") && e.request.headers.get("accept").indexOf("text/html") !== -1) {
    e.respondWith(
      fetch(e.request).catch(function () { return caches.match("/index.html"); })
    );
    return;
  }
  /* Static assets: cache-first */
  e.respondWith(
    caches.match(e.request).then(function (cached) {
      return cached || fetch(e.request).then(function (res) {
        if (res && res.status === 200) {
          var clone = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, clone); });
        }
        return res;
      });
    })
  );
});
