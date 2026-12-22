// Lets SOS Healthcard open with no internet.
// It keeps a copy of the app page only. It never stores health data or tokens.
var CACHE = "sos-healthcard-v1";

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE)
    .then(function (cache) { return cache.add(new Request("./index.html", { cache: "reload" })); })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) { event.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (event) {
  if (event.request.mode !== "navigate") return;
  var home = new URL("./", self.location).pathname;
  var path = new URL(event.request.url).pathname;
  if (path !== home && path !== home + "index.html") return;
  // Try the internet first. If that fails, open the saved page.
  event.respondWith(fetch(event.request).then(function (response) {
    if (response.ok) {
      var copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.put("./index.html", copy); }));
    }
    return response;
  }).catch(function () { return caches.match("./index.html"); }));
});
