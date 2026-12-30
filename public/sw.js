/* Venice Canal Historic District - service worker
 * Simple progressive-enhancement worker:
 *  - navigation requests: network-first, falling back to cache (offline)
 *  - same-origin static assets: stale-while-revalidate runtime caching
 * The worker never blocks requests and is safe on hosts that serve the
 * site behind the next-intl middleware.
 */
const CACHE = 'venicecanals-v2';
const OFFLINE_FALLBACK = '/zh';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key.startsWith('venicecanals-') && key !== CACHE).map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Keep regional maps out of both the HTTP cache and the worker's runtime cache.
  const regionalMap = /^\/(en|zh)\/regional-map(?:\/|\.html|\/index\.html)?$/.exec(url.pathname);
  if (regionalMap) {
    event.respondWith(
      fetch(request, { cache: 'no-store' }).catch(() => new Response(
        regionalMap[1] === 'zh'
          ? '暂时无法加载区域路线图。请联网后重试。'
          : 'The regional route map is unavailable offline. Reconnect and try again.',
        { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } }
      ))
    );
    return;
  }

  // Page navigations: network first, cached page as offline fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        try {
          const fresh = await fetch(request);
          if (fresh && fresh.ok) cache.put(request, fresh.clone());
          return fresh;
        } catch (err) {
          const cached = await cache.match(request, { ignoreSearch: true });
          if (cached) return cached;
          const fallback = await cache.match(OFFLINE_FALLBACK);
          if (fallback) return fallback;
          return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
        }
      })()
    );
    return;
  }

  // Other same-origin GET requests: stale-while-revalidate.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) cache.put(request, response.clone());
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })()
  );
});
