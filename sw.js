/* Raaastgele internetsiz de açılır: sayfa, cepteki şarkılar ve son dinlenenler tarayıcıda durur.
   İnternet varken sayfa hep tazedir. Sürümleri site.py yazar. */
const KABUK = 'kabuk-b2086f6f', SON = 'sarki', SOZ = 'soz', EN = 40;                                  // EN: son dinlenenlerden kaçı dursun
const ILK = ['./', 'sarki/liste.json?v=49d4c37f', 'opus-decoder.min.js', 'site.webmanifest', 'simge-32.png', 'simge-192.png'], ES = { ignoreVary: true }, HER = { ignoreVary: true, ignoreSearch: true };
const koy = (e, f) => e.waitUntil(f().catch(() => { /* yer kalmadıysa saklanmaz, çalmaya engel değil */ }));

self.addEventListener('install', e => e.waitUntil(caches.open(KABUK).then(c => c.addAll(ILK.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('kabuk-') && k !== KABUK).map(k => caches.delete(k)))).then(() => self.clients.claim())));

async function gezi(e, u) {                                  // sayfa: önce internet; yoksa ya da çok yavaşsa eldeki
  const q = e.request, kok = u.pathname === '/' || u.pathname === '/index.html', elde = kok ? await (await caches.open(KABUK)).match('./', ES) : null;
  try { const r = await Promise.race([fetch(q), new Promise((_, h) => { if (elde) setTimeout(h, 5000); })]); if (kok && r.ok) { const y = r.clone(); koy(e, async () => (await caches.open(KABUK)).put('./', y)); } return r; }
  catch (h) { if (elde) return elde; const ad = u.pathname.slice(1).replace(/\.html$/, ''); if (/^[a-z0-9-]+$/.test(ad) && ad !== 'gizlilik') return Response.redirect('/#' + ad, 302); throw h; }
}
async function ses(e) {                                      // şarkı: elde varsa oradan, yoksa iner ve bir süre durur
  const q = e.request, v = await caches.match(q, ES); if (v) return v; const r = await fetch(q);
  if (r.status === 200) { const y = r.clone(); koy(e, async () => { const c = await caches.open(SON); await c.put(q, y); const K = await c.keys(); for (const k of K.slice(0, Math.max(0, K.length - EN))) await c.delete(k); }); } return r;
}
async function soz(e, u) {                                   // sözlerin zamanı: her dosyanın en yeni sürümü durur
  const q = e.request, c = await caches.open(SOZ), v = await c.match(q, ES); if (v) return v;
  try { const r = await fetch(q); if (r.status === 200) { const y = r.clone(); koy(e, async () => { for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname) await c.delete(k); await c.put(q, y); }); } return r; }
  catch (h) { const eski = await c.match(q, HER); if (eski) return eski; throw h; }
}
async function parca(e) { const q = e.request, c = await caches.open(KABUK), v = await c.match(q, ES); if (v) return v; try { const r = await fetch(q); if (r.status === 200) { const y = r.clone(); koy(e, () => c.put(q, y)); } return r; } catch (h) { const eski = await c.match(q, HER); if (eski) return eski; throw h; } }

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') return e.respondWith(gezi(e, u));
  if (u.pathname.endsWith('.webm')) return e.respondWith(ses(e));
  if (/\/sarki\/p[0-9a-z]+\.json$/.test(u.pathname)) return e.respondWith(soz(e, u));
  if (/\.(json|js|png|webmanifest)$/.test(u.pathname)) return e.respondWith(parca(e));
});
