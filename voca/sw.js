/* KIMHYUNJIN VOCA — 앱 화면(이 폴더의 파일)을 폰에 저장해 두고 바로 띄움.
   매번 뒤에서 최신 파일을 받아 저장 → 고친 내용은 다음에 열 때 반영. (서버 데이터는 저장하지 않음) */
const CACHE = 'voca-shell-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('voca-shell-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== self.location.origin) return;
  const base = self.registration.scope.replace(self.location.origin, '');
  if (u.pathname.indexOf(base) !== 0 || /sw\.js$/.test(u.pathname)) return;
  const key = (u.pathname === base || /index\.html$/.test(u.pathname)) ? base : u.pathname; // 주소 뒤 ?k=코드 는 무시
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (hit) {
      const net = fetch(req, { cache: 'no-cache' }).then(function (r) {
        if (r && r.ok) c.put(key, r.clone());
        return r;
      });
      if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
      return net;
    });
  }));
});
