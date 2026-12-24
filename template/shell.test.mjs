// The offline shell of a page and of an app (files/tools/sw.js), in Chromium: two apps on one address, and what an app shows with no network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { chromium } from '@playwright/test';

const SHELL = readFileSync(new URL('files/tools/sw.js', import.meta.url), 'utf8');
const LIST = ['./', './index.html', './games/pool/index.html', './words.txt'];
const site = {};            // address -> text; a test changes it
let server, browser, origin, asked = [];

function app(name, version, first = '') {
  const page = title => `<!doctype html><title>${title}</title><script>navigator.serviceWorker.register('/${name}/sw.js')</script>${title}`;
  Object.assign(site, { [`/${name}/`]: page(`${name} ${version}`), [`/${name}/index.html`]: page(`${name} ${version}`), [`/${name}/games/pool/index.html`]: page(`${name} pool`),
    [`/${name}/games/pool/`]: page(`${name} pool`), [`/${name}/words.txt`]: `${name} ${version}`,
    [`/${name}/sw.js`]: SHELL.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(LIST)).replace('__FIRST__', first) });
}

before(async () => {
  server = createServer((q, r) => {
    const path = new URL(q.url, 'http://x').pathname, body = site[path];
    asked.push(path);
    const type = path.endsWith('.js') ? 'text/javascript' : path.endsWith('.txt') ? 'text/plain' : 'text/html';
    // ten minutes in the browser's own cache, as GitHub Pages says it
    r.writeHead(body === undefined ? 404 : 200, { 'content-type': type, 'cache-control': path.endsWith('sw.js') ? 'no-cache' : 'max-age=600' }).end(body ?? 'not there');
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  origin = `http://127.0.0.1:${server.address().port}`;
  const exe = process.env.VERIFY_CHROMIUM;
  browser = await chromium.launch(exe ? { executablePath: exe } : {});
});
after(async () => { await browser?.close(); server?.closeAllConnections(); server?.close(); });

/** Opens the app and waits until its worker, of this version, has the page. */
async function open(page, name, version) {
  await page.goto(`${origin}/${name}/`);
  await page.evaluate(async want => {
    const reg = await navigator.serviceWorker.ready;
    await reg.update();
    while (!(await caches.keys()).includes(want) || reg.installing || reg.waiting || reg.active?.state !== 'activated') await new Promise(r => setTimeout(r, 20));
  }, `shell /${name}/ ${version}`);
}
const stores = page => page.evaluate(async () => (await caches.keys()).sort());
const text = page => page.locator('body').innerText();

test('two apps on one address: a new build of one leaves the store of the other', { timeout: 60000 }, async () => {
  const context = await browser.newContext(), page = await context.newPage();
  app('one', '1'); app('two', '1');
  await open(page, 'one', '1');
  await open(page, 'two', '1');
  assert.deepEqual(await stores(page), ['shell /one/ 1', 'shell /two/ 1']);
  // stores with the name from before: one is of app one, one of an app that has not got the new shell yet
  await page.evaluate(async () => { for (const [key, at] of [['shell-aaa', '/one/'], ['shell-bbb', '/three/']]) await (await caches.open(key)).put(at, new Response('old')); });
  app('one', '2');
  await open(page, 'one', '2');
  assert.deepEqual(await stores(page), ['shell /one/ 2', 'shell /two/ 1', 'shell-bbb']);
  await context.setOffline(true);
  await page.goto(`${origin}/two/`);
  assert.equal(await text(page), 'two 1');
  await page.goto(`${origin}/one/`);
  assert.equal(await text(page), 'one 2');
  await context.close();
});

test('the install takes each file from the network, not from the cache of the browser', { timeout: 60000 }, async () => {
  const context = await browser.newContext(), page = await context.newPage();
  app('fresh', '1');
  await open(page, 'fresh', '1');
  await page.evaluate(() => fetch('/fresh/words.txt'));          // now the browser has it for ten minutes
  app('fresh', '2');
  await open(page, 'fresh', '2');
  await context.setOffline(true);
  assert.equal(await page.evaluate(async () => (await (await caches.open('shell /fresh/ 2')).match('/fresh/words.txt')).text()), 'fresh 2');
  await context.close();
});

test('with no network: a folder with and without its slash, and an address that is not there', { timeout: 60000 }, async () => {
  const context = await browser.newContext(), page = await context.newPage();
  app('hub', '1');
  await open(page, 'hub', '1');
  await context.setOffline(true);
  for (const [at, to, says] of [['games/pool/', 'games/pool/', 'hub pool'], ['games/pool', 'games/pool/', 'hub pool'], ['no/such?x=1', '', 'hub 1'], ['?from=home', '?from=home', 'hub 1']]) {
    await page.goto(`${origin}/hub/${at}`);
    assert.equal(page.url(), `${origin}/hub/${to}`, at);
    assert.equal(await text(page), says, at);
  }
  assert.equal(await page.evaluate(() => fetch('/hub/no.json').then(() => 'answer', () => 'error')), 'error');      // a file is never the first page
  await context.close();
});

test('the choice "cache": a start asks the network for no page, and a new build comes with the start after it', { timeout: 60000 }, async () => {
  for (const [first, name] of [['', 'network'], ['cache', 'cache']]) {
    const context = await browser.newContext(), page = await context.newPage();
    app(name, '1', first);
    await open(page, name, '1');
    asked = [];
    await page.goto('about:blank');
    await page.goto(`${origin}/${name}/?${name}`);
    assert.equal(asked.includes(`/${name}/`), first !== 'cache', name);
    app(name, '2', first);
    await open(page, name, '2');
    await page.goto(`${origin}/${name}/`);
    assert.equal(await text(page), `${name} 2`);
    await context.close();
  }
});
