const CACHE_NAME = 'embedded-quiz-cache-v2.2.1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './questions.json',
  './words.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './vendor/tailwind.js',
  './vendor/atom-one-dark.min.css',
  './vendor/vue.global.prod.js',
  './vendor/marked.min.js',
  './vendor/purify.min.js',
  './vendor/highlight.min.js',
  './vendor/armasm.min.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) {
          return k.indexOf('embedded-quiz-cache-') === 0 && k !== CACHE_NAME;
        }).map(function (k) {
          return caches.delete(k);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 绝不拦截跨域请求（如 Gitee 云同步 API）或显式带 _t= 防缓存参数的更新检测请求
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has('_t') || url.searchParams.has('nocache')) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (cached) {
        const netFetch = fetch(req).then(function (res) {
          if (res && res.status === 200 && res.type === 'basic') {
            cache.put(req, res.clone());
          }
          return res;
        }).catch(function () {
          return cached;
        });
        // Cache-First 毫秒秒开，同时后台静默刷新缓存供下次使用
        return cached || netFetch;
      });
    })
  );
});
