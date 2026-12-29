/* Offline support: caches the whole build on first visit, then serves it cache-first. */
const load = () => fetch('./precache.json', { cache: 'no-store' }).then(r => r.json());
self.addEventListener('install', e =>
  e.waitUntil(
    load().then(async m => {
      const c = await caches.open('cq-' + m.version);
      await c.addAll(['./', ...m.files]);
      await self.skipWaiting();
    }),
  ),
);
self.addEventListener('activate', e =>
  e.waitUntil(
    (async () => {
      const keep = await load()
        .then(m => 'cq-' + m.version)
        .catch(() => null);
      if (keep)
        for (const k of await caches.keys()) if (k.startsWith('cq-') && k !== keep) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(r => {
          const c = r.clone();
          caches
            .keys()
            .then(k => k.filter(x => x.startsWith('cq-')).at(-1))
            .then(n => n && caches.open(n).then(x => x.put('./', c)));
          return r;
        })
        .catch(() => caches.match('./', { ignoreSearch: true })),
    );
    return;
  }
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  // The account settings come from the network first, so that a change to them counts at once.
  if (u.pathname.endsWith('/firebase-config.json'))
    e.respondWith(fetch(e.request).catch(async () => (await saved()) ?? Response.error()));
  else e.respondWith(saved().then(r => r ?? fetch(e.request)));
});
