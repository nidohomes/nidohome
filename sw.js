// Permite instalar Nido y abrirlo sin conexión. Primero la red; si falla, la última copia guardada.
const C = 'nido-1';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'nube.js', 'firebase-config.js', 'manifest.webmanifest', 'icono-192.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nido-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const copia = r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; };
  if (u.origin === location.origin) e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(copia).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
  else if ((u.host === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) || u.host === 'fonts.gstatic.com' || u.host === 'fonts.googleapis.com') e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(copia)));
});
