// GymPro Service Worker – aggiornamento automatico
var CACHE_NAME = 'gympro-v4';
var FILES = [
  './',
  './index.html',
  './manifest.json'
];

// Installazione: metti in cache i file
self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(FILES);
    }).then(function() {
      return self.skipWaiting(); // Attiva subito il nuovo SW
    })
  );
});

// Attivazione: elimina vecchie cache
self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE_NAME; })
            .map(function(k) { return caches.delete(k); })
      );
    }).then(function() {
      return self.clients.claim(); // Prendi controllo di tutte le tab
    })
  );
});

// Fetch: prima la rete (sempre l'ultima versione), cache solo se offline
self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request, {cache: 'reload'}).then(function(response) {
      if (response && response.status === 200) {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function(c) { c.put(e.request, copy); });
      }
      return response;
    }).catch(function() {
      return caches.match(e.request).then(function(c) { return c || caches.match('./index.html'); });
    })
  );
});

// Messaggio dal client per forzare aggiornamento
self.addEventListener('message', function(e) {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});
