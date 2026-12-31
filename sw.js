// Mude o número a cada atualização. O progresso não fica aqui: atualizar nunca apaga nada.
const V = 'russo-v4';
const ARQ = ['./', 'index.html', 'estilo.css', 'aulas.js', 'palavras.js', 'peneira.js', 'novas.js', 'papos.js', 'nova.js', 'papo.js', 'sinc.js', 'app.js', 'trilha.js', 'manifest.webmanifest', 'abertura.jpg', 'icone-180.png', 'icone-192.png', 'icone-512.png',
  ...['russo-one-latin', 'russo-one-latin-ext', 'russo-one-cyrillic'].map((n) => `f/${n}-400-normal.woff2`), ...['latin', 'latin-ext', 'cyrillic'].map((n) => `f/rubik-${n}-wght-normal.woff2`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(ARQ.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('russo-') && n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: V }).then((r) => r || fetch(e.request)));
});
