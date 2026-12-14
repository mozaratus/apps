const CACHE_NAME = 'ptit-carre-v1';
const urlsToCache = [
  '/',
  '/global.css',
  '/build/bundle.css',
  '/build/bundle.js',
  '/favicon.png',
  '/FT_icones.gif'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
}); 