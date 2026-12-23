/* ============================================================================
   EQUIPMALL V15.1 — SERVICE WORKER PWA SECURISE
   Regle stricte : les donnees de stock, prix et API Supabase sont Network-Only.
   Seule la coquille applicative (assets statiques hashés, icones) est mise en cache.
   ============================================================================ */
const SHELL_CACHE = 'eqm15-shell-v1';
const SHELL_ASSETS = ['/', '/manifest.webmanifest', '/favicon.png', '/icons/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS).catch(() => undefined))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== SHELL_CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // REGLE DE SECURITE : Jamais de cache hors-ligne sur Supabase, APIs ou catalogues JSON dynamiques
  if (
    url.hostname.includes('supabase.co') ||
    url.pathname.startsWith('/rest/') ||
    url.pathname.startsWith('/functions/') ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/data/')
  ) {
    event.respondWith(fetch(req));
    return;
  }

  // Navigation HTML : Network-First avec repli cache shell
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(req, copy)).catch(() => undefined);
          return res;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  // Assets statiques hashes Vite (/assets/*, /icons/*) : Cache-First avec mise a jour reseau
  if (url.origin === self.location.origin && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/'))) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((c) => c.put(req, copy)).catch(() => undefined);
          }
          return res;
        });
      })
    );
  }
});
