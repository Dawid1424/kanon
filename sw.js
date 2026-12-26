/* Kanon psychologa: skorupa aplikacji trzymana w urządzeniu. Bazę (baza/*.bin) aplikacja przechowuje sama, po odszyfrowaniu. */
const W = 'kanon-86ac265e09', P = {"./": "45551ad7c860d547a91e3f2569f861d520ecc25e2f28f7e39299599df00d1a4f", "manifest.webmanifest": "04b9d192daa60da9febaa28edfb3c2529e514d3ef80a37c36fcf76baa6c76009", "ikona-180.png": "0b60c1fbb515c0a273f133380b7e511f202687c44847451d57a5c108d2f034c2", "ikona-192.png": "bbb9f826079a3e03691f3906cc006952794d2dede8988e755c367b75c4d6aa77", "ikona-512.png": "dded6273184e3022b761ce1580323508fddba3eada40513f7a3aa914edfc0157", "ikona-maska-512.png": "b7e2cf514be3e4565f3aca8bfc508f61982ee17715c263ecb5d30432f4e0cebc", "czcionki/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2": "1737c04f5f04aed14bca3a97e5833cc6202b248c612e72880fc2388a47cc2827", "czcionki/atkinson-hyperlegible-next-latin-wght-normal.woff2": "0a86f2809c02d36f64c82fb06bab8feb83f7148d6debfcc1d173617d8f537c5d", "czcionki/gabarito-latin-ext-wght-normal.woff2": "db3473a93cb95b04a4079cf82173531a74d014c3d43579260164c79bafd02075", "czcionki/gabarito-latin-wght-normal.woff2": "3f68614d6f0567cfe10c321e8b2bd93fb837b03ac84ca743c64bd0d8fdcc07b0"}; // plik: jego odcisk SHA-256
const adres = u => new URL(u, self.registration.scope).href, ZN = new Set(Object.keys(P).map(adres));
const odcisk = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
async function wez(c, u) {
  const s = await caches.match(adres(u)); if (s && await odcisk(await s.clone().arrayBuffer()) === P[u]) return c.put(adres(u), s);
  const r = await fetch(adres(u) + '?w=' + W, { cache: 'reload' }), b = r.ok && await r.arrayBuffer(); if (!b || await odcisk(b) !== P[u]) throw new Error('to jeszcze nie ta wersja: ' + u);
  return c.put(adres(u), new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') ?? '' } }));
}
addEventListener('install', e => e.waitUntil(caches.open(W).then(c => Promise.all(Object.keys(P).map(u => wez(c, u)))).then(() => self.skipWaiting(), async z => { await caches.delete(W); throw z })));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kanon-') && x !== W).map(x => caches.delete(x)))).then(() => self.clients.claim())));
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const cel = q.mode === 'navigate' ? adres('./') : ZN.has(u.origin + u.pathname) ? u.origin + u.pathname : null; if (!cel) return;
  e.respondWith(caches.open(W).then(c => c.match(cel)).then(r => r ?? fetch(q)));
});
