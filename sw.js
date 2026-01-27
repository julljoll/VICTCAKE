
const CACHE_NAME = 'appstore-pwa-v3';
const urlsToCache = [
  '/',
  '/index.html',
  '/index.tsx',
  '/App.tsx',
  '/constants.ts',
  '/components/Header.tsx',
  '/components/Hero.tsx',
  '/components/Store.tsx',
  '/components/PurchaseSection.tsx',
  '/components/CookieConsent.tsx',
  '/components/LoginModal.tsx',
  '/components/AdminPanel.tsx',
  '/components/icons/Logo.tsx',
  '/components/icons/MenuIcon.tsx',
  '/components/icons/CloseIcon.tsx'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Do not cache API calls or dynamic content if any
  if (url.pathname.startsWith('/api')) {
      return;
  }
  
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
