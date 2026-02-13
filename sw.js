const CACHE_NAME = 'brain-stretcher-v1';
const urlsToCache = [
  './',
  './index.html',
  './css/main.css',
  './js/main.js',
  './manifest.json',
  'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap'
];

// Installation - cache resources
self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        return self.skipWaiting();
      })
      .catch(function(error) {
        console.error('Service Worker: Błąd instalacji:', error);
      })
  );
});

// Activation - clean old caches
self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.map(function(cacheName) {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
    .then(() => {
      return self.clients.claim();
    })
    .catch(function(error) {
      console.error('Service Worker: Błąd aktywacji:', error);
    })
  );
});

// Fetch event listener - offline support
self.addEventListener('fetch', function(event) {
  // Strategy: Cache first, then network
  event.respondWith(
    caches.match(event.request)
      .then(function(response) {
        // If in cache - return from cache
        if (response) {
          return response;
        }
        
        // If not in cache - fetch from network
        return fetch(event.request)
          .then(function(response) {
            // Check if response is valid
            if(!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Clone response and add to cache
            var responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(function(cache) {
                cache.put(event.request, responseToCache);
              });
            
            return response;
          })
          .catch(function() {
            // If no internet and not in cache - return offline page
            if (event.request.destination === 'document') {
              return caches.match('./index.html');
            }
          });
      })
  );
});

// Message handler (e.g. for cache updates)
self.addEventListener('message', function(event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
