// GymPro Service Worker – aggiornamento automatico
var CACHE_NAME = 'gympro-v3';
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

// Fetch: usa cache ma controlla aggiornamenti in background
self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.match(e.request).then(function(cached) {
        var fetchPromise = fetch(e.request).then(function(response) {
          if (response && response.status === 200) {
            cache.put(e.request, response.clone());
          }
          return response;
        }).catch(function() { return cached; });
        return cached || fetchPromise;
      });
    })
  );
});

// Messaggio dal client per forzare aggiornamento
self.addEventListener('message', function(e) {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});
