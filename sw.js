var CACHE_PREFIX = 'privat24-';
var CACHE_NAME = CACHE_PREFIX + 'v15';
var urlsToCache = [
  './coat.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(urlsToCache);
    }).then(function() { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(names.filter(function(name) {
        return name.indexOf(CACHE_PREFIX) === 0 && name !== CACHE_NAME;
      }).map(function(name) { return caches.delete(name); }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event) {
  var request = event.request;
  var url = new URL(request.url);
  // Keep navigation, authentication, API traffic and third-party requests on the network.
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      !/\.(png|jpg|jpeg|webp|gif|svg|ico|css|js|woff2?)$/i.test(url.pathname)) return;

  var cacheWrite = Promise.resolve();
  function networkResponse() {
    return fetch(request).then(function(result) {
      if (!result.ok) throw new Error('Asset request failed: ' + result.status);
    if (result.ok && result.type === 'basic' && (!/\.(png|jpg|jpeg|webp|gif|svg|ico)$/i.test(url.pathname) || (result.headers.get('content-type') || '').startsWith('image/'))) {
      var copy = result.clone();
      cacheWrite = caches.open(CACHE_NAME).then(function(cache) {
        return cache.put(request, copy);
      }).catch(function() { /* Storage errors must not discard a network response. */ });
    }
      return result;
    });
  }
  function cachedResponse() {
    return caches.open(CACHE_NAME).then(function(cache) {
      return cache.match(request).then(function(cached) {
        if (cached && /\.(png|jpg|jpeg|webp|gif|svg|ico)$/i.test(url.pathname) && !(cached.headers.get('content-type') || '').startsWith('image/')) return undefined;
        return cached;
      });
    }).catch(function() { return undefined; });
  }
  // Images and fonts are fixed within this cache version. Reuse them immediately.
  // Styles and scripts still check the network so new application changes appear.
  var response = /\.(css|js)$/i.test(url.pathname)
    ? networkResponse().catch(function() {
        return cachedResponse().then(function(cached) { return cached || Response.error(); });
      })
    : cachedResponse().then(function(cached) { return cached || networkResponse(); })
      .catch(function() { return Response.error(); });
  event.respondWith(response);
  event.waitUntil(response.then(function() { return cacheWrite; }));
});
