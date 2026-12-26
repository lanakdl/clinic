// แชทคลินิก: เปิดจากแคชทันที แล้วโหลดเวอร์ชันใหม่เก็บไว้เบื้องหลัง (ครั้งต่อไปได้ของใหม่) · ไม่แคช API
var C = 'chat-v2', FILES = ['chat.html', 'chat.webmanifest', 'chat-192.png', 'chat-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var key = /chat\.html$|\/$/.test(u.pathname) ? 'chat.html' : e.request;
  e.respondWith(caches.open(C).then(function (c) { return c.match(key, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(e.request).then(function (r) { if (r && r.ok) c.put(key, r.clone()); return r; }).catch(function () { return hit; });
    return hit || net; }); }));
});
