// What the log of a red test says of a page that hangs (stands-still.ts), proved with pages that hang on purpose: one burns in a loop of a script, one waits in the code of the browser for an answer that never comes.
import { expect, test, type Page } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import { saysWhatStandsStill, standsStill } from './stands-still';

let server: Server, at = '';
test.beforeAll(async () => {
  server = createServer((q, r) => { if (q.url !== '/never') r.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><title>x</title><p>A page'); });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  at = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
});
test.afterAll(() => { server.closeAllConnections(); server.close(); });
saysWhatStandsStill();
test.describe.configure({ timeout: 60_000 }); // a page that hangs is asked four things, and each has its own limit

const hangs = async (page: Page, plant: () => void) => { await page.goto(at); await page.evaluate(plant); await page.waitForTimeout(1500); return standsStill(page); };

test('a page that answers: one line, and nothing more is asked', async ({ page }) => {
  await page.goto(at);
  const said = await standsStill(page);
  expect(said).toMatch(/^what stands still\? The script of the page answers: yes \("visible"\)\. The page gets a frame: yes \("\d+ ms"\)\. A second page of this browser gets one: yes \("\d+ ms"\)\.$/);
});

test('a loop in a script: the log says that it burns, and names its function and line', async ({ page, browserName }) => {
  const said = await hangs(page, () => { setTimeout(function goesRound() { for (;;) document.body.offsetHeight; }, 50); });
  console.log(said);
  expect(said).toContain('The script of the page answers: no answer in 4000 ms. The page gets a frame: no answer in 4000 ms.');
  if (browserName !== 'chromium') return; // the rest is asked of Chromium alone
  if (process.platform === 'linux') expect(said).toMatch(/renderer \d+: main thread burns/);
  expect(said).toMatch(/The script is in: goesRound [^<]*:\d+:\d+/);
});

test('a wait in the code of the browser: the log says that it does not burn, and names what it waits in', async ({ page, browserName }) => {
  const said = await hangs(page, () => { setTimeout(function waitsForEver() { const ask = new XMLHttpRequest(); ask.open('GET', '/never', false); ask.send(); }, 50); });
  console.log(said);
  expect(said).toContain('The script of the page answers: no answer in 4000 ms. The page gets a frame: no answer in 4000 ms.');
  if (browserName !== 'chromium') return;
  if (process.platform === 'linux') expect(said).not.toContain('main thread burns');
  expect(said).toContain('The script is in: no script could be stopped');
  expect(said).toMatch(/CrRendererMain \d+ is since \d+\.\d s in: .*waitsForEver.* > URLLoader::loadSynchronously/);
});
