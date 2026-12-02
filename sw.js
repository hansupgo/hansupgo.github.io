/* 한숲GO 서비스 워커: 게임 파일을 저장해 두어 빨리 열리고, 인터넷이 끊겨도 화면이 뜨게 한다.
 * - 이 사이트 파일: 네트워크 먼저(업데이트가 바로 보이게), 안 되면 저장본
 * - 지도·3D 라이브러리(cdnjs)와 글꼴: 저장본으로 바로 열고 뒤에서 새로 받기
 * - 지도 타일, 친구 공유(Firebase) 같은 그 밖의 요청: 건드리지 않음
 */
const CACHE = 'hansupgo-v1';
const SHELL = ['./', 'index.html', 'css/game.css', 'js/app.js', 'js/install.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
const LIB_HOSTS = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('hansupgo-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then((r) => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
    );
    return;
  }

  if (LIB_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return res;
        }).catch(() => hit || Response.error());
        return hit || net;
      })
    );
  }
  // 그 밖의 주소는 브라우저가 평소대로 처리
});
