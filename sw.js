/* Kanon psychologa: skorupa aplikacji trzymana w urządzeniu. Bazę (baza/*.bin) aplikacja przechowuje sama, po odszyfrowaniu. */
const W = 'kanon-a9b167bab0', P = ["./", "manifest.webmanifest", "ikona-180.png", "ikona-192.png", "ikona-512.png", "ikona-maska-512.png", "czcionki/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2", "czcionki/atkinson-hyperlegible-next-latin-wght-normal.woff2", "czcionki/gabarito-latin-ext-wght-normal.woff2", "czcionki/gabarito-latin-wght-normal.woff2"];
const adres = u => new URL(u, self.registration.scope).href, ZN = new Set(P.map(adres));
addEventListener('install', e => e.waitUntil(caches.open(W).then(c => c.addAll(P.map(u => new Request(adres(u), { cache: 'reload' })))).then(() => self.skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kanon-') && x !== W).map(x => caches.delete(x)))).then(() => self.clients.claim())));
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const cel = q.mode === 'navigate' ? adres('./') : ZN.has(u.origin + u.pathname) ? u.origin + u.pathname : null; if (!cel) return;
  e.respondWith(caches.open(W).then(c => c.match(cel)).then(r => r ?? fetch(q)));
});
