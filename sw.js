const CACHE_NAME = 'warzone-zero-v33';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/warzone-zero-logo.jpg',
  './assets/icon.svg',
  './vendor/three.module.min.js',
  './js/audio.js',
  './js/textures.js',
  './js/map.js',
  './js/weapons.js',
  './js/bots.js',
  './js/controls.js',
  './js/multiplayer.js',
  './js/vehicles.js',
  './js/main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first (no-store) for GET assets only; never intercept POST or /api/ LAN sync!
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.url.includes('/api/')) return;
  event.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
