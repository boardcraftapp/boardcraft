// BoardCraft service worker: makes the app installable and lets it open offline.
// Pages and scripts load fresh from the network when online (so updates show up right away)
// and fall back to the saved copy when offline. Food photos, icons and fonts are saved after
// the first view. Supabase, Stripe and other outside services are never touched.
var VERSION = "boardcraft-v1";
var CORE = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/js/store.js", "/js/icons.js", "/js/data.js", "/js/food.js", "/js/community.js",
  "/js/custom-food.js", "/js/style-board.js", "/js/account.js", "/js/parties.js",
  "/js/recipes.js", "/js/guests.js", "/js/inspo.js", "/js/app.js", "/js/install.js",
  "/img/icons/icon-192.png", "/img/icons/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function networkFirst(req, fallbackUrl) {
  return fetch(req).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(fallbackUrl || req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(fallbackUrl || req, { ignoreSearch: true });
  });
}

function cacheFirst(req) {
  return caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res && (res.ok || res.type === "opaque")) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  // Google Fonts: save after first load so the app looks right offline.
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") { e.respondWith(cacheFirst(req)); return; }

  // Everything else from another site (Supabase, Stripe, Amazon...) goes straight to the network.
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") { e.respondWith(networkFirst(req, "/index.html")); return; }
  if (url.pathname.indexOf("/img/") === 0) { e.respondWith(cacheFirst(req)); return; }
  e.respondWith(networkFirst(req));
});
