/* طقس بكره — service worker
 *
 * الاستراتيجية: الشبكة الأول، والكاش بديل. الصفحات بتتجاب من النت كل مرة،
 * ولو النت قطع بترجع آخر نسخة اتخزنت — بشرط إنها تكون حديثة. الأصول الثابتة
 * (خطوط/أيقونات/ملفات البناء) بتتجاب من الكاش الأول لأنها مش بتتغير في نفس
 * النشرة.
 *
 * قاعدة العمر (٢٢ ديسمبر ٢٠٢٦): قبل كده الكاش كان بيحتفظ بالصفحات للأبد،
 * والنسخة اللي اتخزنت يوم ١٠ ديسمبر اتعرضت لزائر يوم ٢٢ بنفس شكل الصفحة
 * الحية — توقع عمره ١٢ يوم بيبان حالي. دلوقتي أي صفحة مخزنة أقدم من ساعة
 * ما بتتخدمش؛ بنروح لصفحة «مفيش نت» بدل ما ندّعي إن التوقع ده النهاردة.
 */
const VERSION = 'v4-2026-12-27';
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const OFFLINE_URL = '/offline';
/** أقصى عمر لصفحة تتخدم من الكاش. أطول من كده = ادّعاء كاذب إنها حديثة. */
const MAX_PAGE_AGE_MS = 60 * 60 * 1000;
const STAMP = 'x-sw-cached-at';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGES);
      try {
        await cache.add(new Request(OFFLINE_URL, { cache: 'reload' }));
      } catch (e) {
        /* لو الصفحة مش راجعة وقت التثبيت، مش مشكلة: الكاش هيتعبى من الزيارات */
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== PAGES && k !== ASSETS).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

function isAsset(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/fonts/') ||
    /\.(?:css|js|png|jpg|jpeg|svg|webp|woff2?|ico)$/.test(url.pathname)
  );
}

/** بيحفظ الصفحة ومعاها وقت التخزين، عشان نعرف عمرها بعدين. */
async function putStamped(cache, req, res) {
  try {
    const headers = new Headers(res.headers);
    headers.set(STAMP, new Date().toISOString());
    const body = await res.clone().arrayBuffer();
    await cache.put(req, new Response(body, { status: res.status, statusText: res.statusText, headers }));
  } catch (e) {
    /* فشل التخزين مش فشل زيارة */
  }
}

/** صفحة مخزنة، بس لو عمرها أقل من ساعة. */
async function freshHit(cache, req) {
  const hit = await cache.match(req, { ignoreSearch: true });
  if (!hit) return null;
  const at = hit.headers.get(STAMP);
  if (!at) return null;
  const age = Date.now() - Date.parse(at);
  if (!Number.isFinite(age) || age > MAX_PAGE_AGE_MS) return null;
  return hit;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // الـAPI بيتخطى الكاش بالكامل: أرقام طازة أو مفيش أرقام.
  if (url.pathname.startsWith('/api/')) return;

  if (isAsset(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSETS);
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      })(),
    );
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGES);
        try {
          const res = await fetch(req);
          if (res && res.ok) await putStamped(cache, req, res);
          return res;
        } catch (e) {
          // (٢٧ ديسمبر) مفيش خدمة صفحة مخزنة بعد كده. السبب: صفحة مخزنة من
          // نشرة قديمة بتشاور على ملفات JS اتغيّر اسمهام في النشرة الجديدة،
          // فالمتصفح بيطلب ملفات 404 والصفحة تفضل بيضا. «مفيش نت» بتقول
          // الحقيقة، والصفحة البيضا بتخلّي الزائر يفتكر الموقع باظ.
          const off = await cache.match(OFFLINE_URL, { ignoreSearch: true });
          if (off) return off;
          return new Response('مفيش نت، ومفيش نسخة حديثة مخزنة من الصفحة دي. افتح الصفحة لما النت يرجع.', {
            status: 503,
            headers: { 'content-type': 'text/plain; charset=utf-8' },
          });
        }
      })(),
    );
  }
});

/* ---------- إشعارات الويب (٢٣ ديسمبر ٢٠٢٦) ----------
 *
 * الإشعار بييجي من عندنا (سيرفرنا) مش من جوجل، وبيوصف توقع بكره لمحافظة
 * الزائر. الضغط على الإشعار بيفتح صفحة المحافظة نفسها.
 */
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'طقس بكره';
  const options = {
    body: data.body || 'توقع بكره جاهز على طقس بكره.',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: data.tag || 'taqs-daily',
    renotify: false,
    data: { url: data.url || '/' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of all) {
        if (c.url.includes(url)) return c.focus();
      }
      return self.clients.openWindow(url);
    })(),
  );
});
