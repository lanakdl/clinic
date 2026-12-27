// แชทคลินิก: หน้าแอปโหลดเวอร์ชันล่าสุดก่อน (ไม่มีเน็ตใช้แคช) · แจ้งเตือนเด้งจอ (Web Push) · ไม่แคช API
var C = 'chat-v14', FILES = ['chat.html', 'chat.webmanifest', 'chat-192.png', 'chat-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var key = /chat\.html$|\/$/.test(u.pathname) ? 'chat.html' : e.request;
  if (key === 'chat.html') {   // หน้าแอป: โหลดเวอร์ชันล่าสุดก่อน (รอเน็ต 4 วิ) ถ้าเน็ตช้า/ไม่มี ค่อยใช้ของในแคช
    e.respondWith(caches.open(C).then(function (c) {
      var net = fetch(e.request, { cache: 'no-store' }).then(function (r) { if (r && r.ok) c.put(key, r.clone()); return r; });
      var slow = new Promise(function (ok) { setTimeout(ok, 4000); }).then(function () { return c.match(key, { ignoreSearch: true }); });
      return Promise.race([net.catch(function () { return c.match(key, { ignoreSearch: true }); }), slow.then(function (h) { return h || net; })]);
    }));
    return;
  }
  e.respondWith(caches.open(C).then(function (c) { return c.match(key, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(e.request).then(function (r) { if (r && r.ok) c.put(key, r.clone()); return r; }).catch(function () { return hit; });
    return hit || net; }); }));
});
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'แชทคลินิก', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'แชทคลินิก', { body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag, icon: 'chat-192.png', badge: 'chat-192.png', data: { url: d.url || 'chat.html' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var url = new URL(String((e.notification.data && e.notification.data.url) || 'chat.html').replace(/^\//, ''), self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ws) {
    for (var w of ws) { if (w.url.indexOf('chat.html') >= 0 && 'focus' in w) { w.navigate && w.navigate(url); return w.focus(); } }
    return clients.openWindow(url); }));
});
