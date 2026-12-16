// Работа без интернета. Весь набор файлов одной версии скачивается сразу и живёт вместе:
// если обновлять файлы по одному, новый код может встретиться со старым оформлением.
// Номер в CACHE ставит команда npm run version, руками его менять не нужно.
const CACHE = 'bagdar-v753873737c';
const FILES = ['./', 'index.html', 'style.css', 'pages.css', 'look.css', 'icon.svg', 'manifest.webmanifest',
  'fonts/yeseva.woff2', 'fonts/nunito.woff2', 'fonts/caveat.woff2', 'assets/lake.svg', 'assets/lake.png', 'assets/edge.svg',
  ...['sky-s', 'under-s', 'night-s', 'night', 'c-lake', 'portrait', 'stickers', 'p-stay', 'p-go', 'p-back', 's-compass', 's-careers', 's-city', 's-compare', 's-future', 's-try', 's-plan', 'hero-still'].map((x) => `assets/${x}.webp`),
  'src/app.js', 'src/ui.js', 'src/parts.js', 'src/tear.js', 'src/labs.js', 'src/suggest.js', 'src/journey.js', 'src/grow.js', 'src/i18n.js', 'src/match.js', 'src/plan.js', 'src/codec.js', 'src/store.js', 'src/find.js', 'src/assistant.js',
  ...['home', 'compass', 'careers', 'city', 'compare', 'future', 'plan', 'try', 'task', 'about', 'find', 'ai', 'story'].map((x) => `src/views/${x}.js`),
  ...['careers', 'city', 'compass', 'directions', 'forecast', 'growth', 'paths', 'practice', 'schools', 'sources'].map((x) => `data/${x}.js`)];

self.addEventListener('install', (e) => {
  // reload: берём файлы с сервера, а не из памяти браузера, где могла остаться прошлая версия.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const old = (await caches.keys()).filter((k) => /^(bagdar|roots)-/.test(k) && k !== CACHE);
    await Promise.all(old.map((k) => caches.delete(k)));
    await self.clients.claim();
    // Страницы первых версий не умеют обновляться сами (у них номер из одних цифр), обновляем их отсюда.
    if (old.some((k) => /-\d+$/.test(k))) for (const page of await self.clients.matchAll({ type: 'window' })) {
      const url = new URL(page.url);
      url.searchParams.set('v', CACHE);
      page.navigate(url.href).catch(() => {});
    }
  })());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    return saved || fetch(e.request);
  })());
});
