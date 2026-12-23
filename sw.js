// Zorgt dat de site opent bij haperende wifi en dat je hem als app kunt installeren.
// Altijd eerst het netwerk, dus een nieuwe versie is er meteen. Alleen onze eigen openbare bestanden
// komen in de bewaarplaats. Alles van de database (leerlinggegevens) gaat hier buitenom.
const VAK = 'ictassen-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('ictassen-') && k !== VAK) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.href.startsWith(self.registration.scope) || e.request.headers.has('range')) return;
  e.respondWith((async () => {
    const vak = await caches.open(VAK);
    const sleutel = u.origin + u.pathname;
    try {
      const res = await fetch(e.request);
      if (res.ok && res.type === 'basic') e.waitUntil(vak.put(sleutel, res.clone()));
      return res;
    } catch (fout) {
      const oud = await vak.match(sleutel);
      if (oud) return oud;
      throw fout;
    }
  })());
});
