// The offline shell: keeps the files of one build and serves them when there is no network. tools/build.mjs fills the three names.
// The folder of the app is in the name of its store: all apps of one GitHub Pages account share one place for stores.
const SCOPE = self.registration.scope, APP = `shell ${new URL(SCOPE).pathname} `, CACHE = APP + '__VERSION__';
const FILES = __FILES__;
const CACHE_FIRST = '__FIRST__' === 'cache'; // "shell": "cache" in package.json: the start waits for no network, and a new build comes with the start after it

// `reload`: a file from the network, not an older one from the browser's own cache
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(clean().then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(answer(e.request)); });

/** Deletes the older stores of this app, and of no other one. `shell-` is the name from before: such a store is ours when it holds our first page. */
async function clean() {
  for (const key of await caches.keys()) {
    const old = key.startsWith(APP) ? key !== CACHE : key.startsWith('shell-') && await (await caches.open(key)).match(SCOPE);
    if (old) await caches.delete(key);
  }
}

async function answer(request) {
  const store = await caches.open(CACHE), url = request.url.split(/[?#]/)[0];
  const kept = at => store.match(at.endsWith('/') && at !== SCOPE ? at + 'index.html' : at);
  if (CACHE_FIRST) { const hit = await kept(url); if (hit) return hit; }
  try { return await fetch(request); } catch {
    const hit = await kept(url);
    if (hit || request.mode !== 'navigate') return hit ?? Response.error();
    return Response.redirect(await kept(url + '/') ? url + '/' : SCOPE); // a folder without its slash; an address that is not there
  }
}
