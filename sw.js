const CACHE_NAME = 'losenos-r9-22-twa-v6.22.0';
const COURSES_CACHE = 'losenos-cursos-offline-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './version.json',
  './privacidad.html',
  './terminos.html',
  './icon-192.png',
  './icon-512.png',
  './icon-192-maskable.png',
  './icon-512-maskable.png'
];

self.addEventListener('install', (event) => {
  // Parche R9.22: sin skipWaiting() automático; el paquete espera decisión explícita del usuario
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== COURSES_CACHE)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.data.type === 'CACHE_COURSE' && event.data.url) {
    event.waitUntil(
      caches.open(COURSES_CACHE).then((cache) =>
        fetch(event.data.url, { cache: 'no-store' }).then((res) => {
          if (res && res.status === 200) return cache.put(event.data.url, res);
        }).catch(() => {})
      )
    );
    return;
  }
  if (event.data.type === 'DELETE_COURSE' && event.data.url) {
    event.waitUntil(
      caches.open(COURSES_CACHE).then((cache) => cache.delete(event.data.url)).catch(() => {})
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Jamás interceptar peticiones externas (Firebase Auth, Firestore, Google, Gemini API)
  if (url.origin !== self.location.origin) return;

  // Sonda anti-caché (?t=TIMESTAMP) siempre directo a red sin cachear (detector real de red)
  if (url.searchParams.has('t')) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
    );
    return;
  }

  // Módulos modulares online (cursos/*.json): Network-First con respaldo EXCLUSIVO si fue descargado offline
  if (url.pathname.includes('/cursos/')) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.status === 200) {
            // Actualizar copia offline únicamente si el usuario ya descargó este curso
            const copy = res.clone();
            caches.open(COURSES_CACHE).then((c) => {
              c.match(req).then((existing) => {
                if (existing) c.put(req, copy);
              });
            });
          }
          return res;
        })
        .catch(() => caches.open(COURSES_CACHE).then((c) => c.match(req)))
    );
    return;
  }

  // Network-First para núcleo HTML y metadatos JSON
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
    );
    return;
  }

  // Stale-While-Revalidate para estáticos locales (íconos)
  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = (event.notification && event.notification.data) || {};
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({ type: 'OPEN_NOTIF', ...data });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('./index.html');
      }
    })
  );
});
