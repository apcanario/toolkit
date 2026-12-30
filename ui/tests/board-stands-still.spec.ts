// What the log of a red test says of a page that hangs (stands-still.ts), proved with pages that hang on purpose: one burns in a loop of a script, one waits in the code of the browser for an answer that never comes.
import { expect, test, type Page } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import { saysWhatStandsStill, standsStill, unfinished } from './stands-still';

let server: Server, at = '';
test.beforeAll(async () => {
  server = createServer((q, r) => { if (q.url !== '/never') r.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><title>x</title><p>A page'); });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  at = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
});
test.afterAll(() => { server.closeAllConnections(); server.close(); });
saysWhatStandsStill();
test.describe.configure({ timeout: 60_000 }); // a page that hangs is asked four things, and each has its own limit

const hangs = async (page: Page, plant: () => void, ms = 1500) => { await page.goto(at); await page.evaluate(plant); await page.waitForTimeout(ms); return standsStill(page); };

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

test('a wait in the code of the browser: the log says that it does not burn, and names what it waits in, as it was when the page fell silent, for a red test asks late', async ({ page, browserName }) => {
  const said = await hangs(page, () => { setTimeout(function waitsForEver() { const ask = new XMLHttpRequest(); ask.open('GET', '/never', false); ask.send(); }, 50); }, 13_000);
  console.log(said);
  expect(said).toContain('The script of the page answers: no answer in 4000 ms. The page gets a frame: no answer in 4000 ms.');
  if (browserName !== 'chromium') return;
  if (process.platform === 'linux') expect(said).not.toContain('main thread burns');
  expect(said).toContain('The script is in: no script could be stopped');
  // read after ten seconds of silence, and not after the 13 and all the questions
  const since = said.match(/CrRendererMain \d+ is since (\d+\.\d) s in: .*waitsForEver.* > URLLoader::loadSynchronously/);
  expect(+since![1]).toBeGreaterThan(9);
  expect(+since![1]).toBeLessThan(13);
  if (process.platform === 'linux') expect(said).toMatch(/The threads: renderer \d+\n {4}\S+ \d+ S in \S*futex/);
});

test('tiles that are left undone, the fault of Chromium that made pages hang: the log counts them, and says when the collection came', () => {
  const task = (name: string, ts: number, tid: number, args = {}) => ({ ph: 'X', name, pid: 7, tid, ts, dur: 1, args }), named = (tid: number, name: string) => ({ ph: 'M', name: 'thread_name', pid: 7, tid, ts: 0, args: { name } });
  const said = unfinished(JSON.stringify({ traceEvents: [named(1, 'CrRendererMain'), named(2, 'Compositor'), task('TaskGraphRunner::RunTask', 500, 3), task('TileManager::ScheduleTasks', 1000, 2, { count: 24 }), task('TaskGraphRunner::RunTask', 1200, 3), task('V8.GC_MC_MARK', 3000, 1), task('Scheduler::BeginImplFrame', 10_001_000, 2)] }), [7]);
  expect(said).toContain('The last picture of 7: 24 tasks for its tiles were given 10.0 s ago, 1 ran since, and a garbage collection came 2.0 ms after them');
});
