// Mude o número a cada atualização. O progresso não fica aqui: atualizar nunca apaga nada.
const V = 'russo-v5';
const ARQ = ['./', 'index.html', 'estilo.css', 'aulas.js', 'palavras.js', 'peneira.js', 'novas.js', 'papos.js', 'nova.js', 'papo.js', 'sinc.js', 'app.js', 'trilha.js', 'manifest.webmanifest', 'abertura.jpg', 'abertura.mp4', 'icone-180.png', 'icone-192.png', 'icone-512.png',
  ...['russo-one-latin', 'russo-one-latin-ext', 'russo-one-cyrillic'].map((n) => `f/${n}-400-normal.woff2`), ...['latin', 'latin-ext', 'cyrillic'].map((n) => `f/rubik-${n}-wght-normal.woff2`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(ARQ.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('russo-') && n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: V }).then((r) => (!r ? fetch(e.request) : e.request.headers.has('range') ? pedaco(r, e.request.headers.get('range')) : r)));
});
// O iPhone pede vídeo aos pedaços e só toca se a resposta for 206
async function pedaco(r, pedido) {
  const b = await r.blob(), n = b.size, m = /^bytes=(\d*)-(\d*)$/.exec(pedido.trim()); if (!m || (!m[1] && !m[2])) return new Response(b, { headers: r.headers });
  const de = m[1] ? +m[1] : Math.max(0, n - m[2]), ate = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (de > ate) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(b.slice(de, ate + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${de}-${ate}/${n}`, 'Content-Length': String(ate - de + 1), 'Accept-Ranges': 'bytes' } });
}
