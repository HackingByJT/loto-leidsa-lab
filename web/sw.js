/* LotoLeidsa Lab — service worker v1.10.0
   Historia descriptiva, no predicción. Licencia Apache 2.0.
   Rutas relativas: funciona en el subpath de GitHub Pages. */
'use strict';
var CACHE = 'lotoleidsa-lab-v1.10.0';
var SHELL = [
  './',
  './index.html',
  './widget.html',
  './widget.css',
  './widget.js',
  './boot.js',
  './.well-known/security.txt',
  './sitemap.xml',
  './robots.txt',
  './styles.css',
  './app.js',
  './data.js',
  './manifest.webmanifest',
  './assets/banner.svg',
  './assets/banner.png',
  './assets/favicon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isDataRequest(url) {
  return /\/(data\.js|api\/|feed\.xml|sitemap\.xml)$/.test(url.pathname) ||
    url.pathname.indexOf('/api/') >= 0;
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (isDataRequest(url)) {
    // Stale-while-revalidate: respuesta inmediata desde caché y
    // actualización en segundo plano para que lleguen sorteos nuevos.
    event.respondWith(
      caches.open(CACHE).then(function (cache) {
        return cache.match(req).then(function (cached) {
          var network = fetch(req).then(function (res) {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          }).catch(function () { return cached; });
          return cached || network;
        });
      })
    );
    return;
  }

  // App shell: cache-first con respaldo de red y fallback offline.
  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
