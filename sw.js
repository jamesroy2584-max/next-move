// Retires the old Next Move offline copy and sends open pages to Spare Brain.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { return caches.delete(n); })); })
    .then(function () { return self.registration.unregister(); })
    .then(function () { return self.clients.matchAll({ type: "window" }); })
    .then(function (cs) { cs.forEach(function (c) { c.navigate("https://jamesroy2584-max.github.io/spare-brain/" + (new URL(c.url).hash || "")); }); }));
});
