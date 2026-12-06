// TrenOn — funciona offline depois do primeiro acesso
const C = 'cotalaser-v86';
const CORE = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = e.request.url;
  if (!u.startsWith(self.location.origin) && !u.includes('cdnjs.cloudflare.com')) return; // Google/Drive: nunca cachear
  // rede primeiro, ignorando o cache HTTP do navegador (senão o GitHub Pages
  // devolve a versão antiga por até 10 min e a atualização não chega)
  const same = u.startsWith(self.location.origin);
  const req = same ? new Request(e.request.url, { cache: 'reload', credentials: 'same-origin' }) : e.request;
  e.respondWith(
    fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
