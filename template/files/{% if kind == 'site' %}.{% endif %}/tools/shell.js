// The offline shell: the first visit keeps the home and what each page needs; each page and picture that a person opens is kept too.
// tools/build.py fills the two names. From the template: do not edit.
// The scope is in the names: the sites of one account on GitHub Pages share one store.
const HOME = `site ${new URL(self.registration.scope).pathname} `;
const SHELL = HOME + '__VERSION__', SEEN = HOME + 'seen';
const FILES = __FILES__;

self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(HOME) && k !== SHELL && k !== SEEN).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET' && e.request.url.startsWith(self.registration.scope)) e.respondWith(answer(e));
});

async function answer(e) {
  try {
    const got = await fetch(e.request);
    if (got.status === 200) {
      const copy = got.clone();
      e.waitUntil(caches.open(SEEN).then(c => c.put(e.request, copy)));
    }
    return got;
  } catch {
    const kept = await caches.match(e.request, { ignoreSearch: true });
    if (kept) return kept;
    if (e.request.mode !== 'navigate') return Response.error();
    const folder = e.request.url.split(/[?#]/)[0] + '/';                 // the address of a page without its slash
    return Response.redirect(await caches.match(folder) ? folder : new URL('offline/', self.registration.scope));
  }
}
