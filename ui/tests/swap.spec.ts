// The switchboard: `python3 ui/gallery/board_build.py --one-file` first, then `cd ui && npx playwright test swap`.
import { writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { DESK, FEW, FORM, LOOKS, MODES, PARTS, REACHED, WHOLE, drawnNew } from './looks';
import { selector } from './each';
import { CAP, LIMIT, MOST, NORMAL, fixedWork, judge, judgeRounds, type Again } from './swap-judge';
import { fontsHere } from './drawn';

// eight looks in two modes: a test that opens each of them takes up to 30 s on a slow machine
test.describe.configure({ timeout: 90_000 });
// all tiles, on each machine: the time of a change of look is asked of the page that people have. The other tests take the page that has what they look at (looks.ts)
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
// The looks that draw a chart. After a look that has none, a chart is drawn in the frame after the change, when the browser says that it is in view again, and no time would hold it.
// So with the chart in view each of the four comes straight after another one of them: rcl and esc go first and are not timed (what rcl draws late would be in the time of the next one), and are timed at the end
const CHARTED = ['esc', 'grv', 'portfolio', 'rcl'];
// each look comes up seven times
const RUNS = 7 * LOOKS.length;
const theme = (page: Page, name: string) => page.locator(`#themes [value="${name}"]`);
/** From code, so that the tap does not take the focus: what is tested is the move of the nodes. */
const swapTo = (page: Page, name: string) => theme(page, name).evaluate((el: HTMLElement) => el.click());
const now = (page: Page) => new URL(page.url()).searchParams.get('theme');

/** By hand only: rlx gets slower by a fixed work. */
const plant = (page: Page, rounds: number) => page.evaluate(n => document.querySelector('#themes [value="rlx"]')!.addEventListener('click', () => { let x = 1; for (let i = 0; i < n; i++) x = Math.sin(x + i); (window as any).planted = x; }), rounds);

let noise: string[] = [];
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page }) => {
  noise = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); });
  page.on('pageerror', e => noise.push(String(e)));
  page.on('request', r => { if (!r.url().startsWith('data:') && ![FILE, FEW, WHOLE].includes(r.url().split('?')[0])) noise.push(`request ${r.url()}`); });
});
test.afterEach(() => { expect(noise, 'no console error, and no request that leaves the file').toEqual([]); });

test(`a swap of the 12 parts at CPU 6x is under ${LIMIT} ms in ${RUNS} of ${RUNS} runs`, async ({ page, browserName }, info) => {
  test.setTimeout(240_000); // a look that is really slow has many second looks: they must end in the judge, not in the clock
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => new MutationObserver(list => { for (const m of list) for (const e of m.removedNodes) if ((e as HTMLElement).inert) (window as any).warmed = true; }).observe(document.body, { childList: true }));
  });
  // The first page of a cold browser pays one time for things of the machine: in WebKit on a runner one of its first swaps takes 230 to 295 ms, and
  // nine new pages after it take 21 to 37 ms for the same swap (measured 22 Dec 2026). So one round goes first, and its times are in the line.
  const load = async () => {
    await page.goto(`${FILE}?theme=esc&mode=dark`);
    // the real fonts, all of them, are in the page before the first run
    expect(await page.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(e => { if (!f.family.includes('stand-in')) throw e; }))); return [...document.fonts].filter(f => f.status === 'loaded').length; })).toBeGreaterThanOrEqual(5);
    // the page first draws each other look one time out of sight (board.js, warm): the runs begin when that is over
    await page.waitForFunction(() => (window as any).warmed === true);
  };
  // a swap of `slow` ms or more is made again at once, five times, from the same look: the judge decides if it counts
  const measure = (runs: number, slow = Infinity) => page.evaluate(async ({ runs, slow }) => {
    // the frame is made after the animation callbacks; the message comes after it
    const frame = () => new Promise<void>(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); }));
    // Nobody taps a page that is not painted yet. On a cold runner WebKit takes seconds for its own first frames, with no swap
    // (6.9 s one time, then 0.2 to 0.7 s in the next browsers): the runs begin when two frames in a row are quick.
    const open = performance.now();
    for (let quick = 0; quick < 2;) { const from = performance.now(); await frame(); quick = performance.now() - from < 50 ? quick + 1 : 0; }
    const first = performance.now() - open, times: number[] = [], again: Record<number, number[]> = {}, rest = () => new Promise(done => setTimeout(done, 60));
    const swap = async (to: HTMLElement) => { const from = performance.now(); to.click(); await frame(); return performance.now() - from; };
    for (let i = 0; i < runs; i++) {
      const all = [...document.querySelectorAll<HTMLElement>('#themes [value]')], on = all.findIndex(e => e.ariaChecked === 'true'), off = all[(on + 1) % all.length];
      times.push(await swap(off));
      await rest();
      if (times[i] >= slow) for (let k = 0; k < 5; k++) { await swap(all[on]); await rest(); (again[i] ??= []).push(await swap(off)); await rest(); }
    }
    return { first, times, again };
  }, { runs, slow: slow === Infinity ? 1e9 : slow });
  await load();
  if (browserName === 'chromium') await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const cold = (await measure(LOOKS.length)).times;
  await load();
  // a proof, by hand only: SWAP_PLANT=<rounds> makes rlx slower by a fixed work, SWAP_RATE=<rate> makes the machine slower
  const { SWAP_PLANT, SWAP_RATE } = process.env;
  if (SWAP_RATE && browserName === 'chromium') await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +SWAP_RATE });
  if (SWAP_PLANT) await plant(page, +SWAP_PLANT);
  const before = await fixedWork(page), { first, times, again: second } = await measure(RUNS, LIMIT), after = await fixedWork(page);
  const work = (before + after) / 2, { runner, by, tooSlow, again, slow, tooMany } = judge(times, work, second as Again, browserName === 'chromium' ? NORMAL : null);
  const looked = again.map(i => `to ${LOOKS[(i + 1) % LOOKS.length]} ${(times[i] / by).toFixed(0)}, then ${second[i].map(t => (t / by).toFixed(0)).join(' ')}`).join('; ') || 'none';
  const each = LOOKS.map(look => { const own = times.filter((_, i) => LOOKS[(i + 1) % LOOKS.length] === look).sort((a, b) => a - b); return `${look} ${own[3].toFixed(0)}/${own[6].toFixed(0)}${by > 1 ? ` (${(own[3] / by).toFixed(0)}/${(own[6] / by).toFixed(0)})` : ''}`; }).join(', ');
  const sorted = [...times].sort((a, b) => a - b), said = `swap, tap to frame: median ${sorted[RUNS >> 1].toFixed(0)} ms, worst ${sorted.at(-1)!.toFixed(0)} ms, ${RUNS} runs, ${info.project.name}; the runner: fixed work ${before.toFixed(1)} and ${after.toFixed(1)} ms, normal ${NORMAL}, so ${runner.toFixed(2)}x slower, corrected by ${by.toFixed(2)}, corrected worst ${(sorted.at(-1)! / by).toFixed(0)} ms (in brackets for each look); second looks, corrected: ${looked}; the page's first frames, before the runs: ${first.toFixed(0)} ms; the round in the cold browser: ${cold.map(t => t.toFixed(0)).join(' ')}; to each look, median/worst: ${each}; all, the first is to ram: ${times.map(t => t.toFixed(0)).join(" ")}`;
  console.log(said);
  // the next build puts it in ui/gallery/records.json, and the page shows it from there
  if (browserName === 'chromium' && !SWAP_PLANT && !SWAP_RATE) writeFileSync(new URL('../gallery/out/swap.json', import.meta.url), JSON.stringify({ date: new Date().toISOString().slice(0, 10), cpu: 6, width: 390, runs: RUNS, looks: LOOKS.length, median: Math.round(sorted[RUNS >> 1]), worst: Math.round(sorted.at(-1)!), limit: LIMIT }));
  expect(tooSlow, `over the limit, and the runner too slow to judge: ${runner.toFixed(2)}x, the most is ${CAP}x. ${said}`).toBe(false);
  expect(slow.map(i => LOOKS[(i + 1) % LOOKS.length]), `slow at the second look too. ${said}`).toEqual([]);
  expect(tooMany, `${again.length} swaps needed a second look, the most is ${MOST}. ${said}`).toBe(false);
});

/** An instrument that has its look: it has a class of the theme that draws it by hand, or it stands in the place that the base gives it. Before that it has neither. */
const dressedIn = (cell: string) => `.played [data-cell="${cell}"] > :is([data-part][class*="pool-"], [data-place])`;

/** A slow chart, for the test that must find it: each time the chart lays a new picture, it measures one word after the other for so many ms more, each time after something new in it. So did the chart itself, eight times, before step TK-49.
    A time and no count, since step TK-59: 12 measures more were 160 ms before it, and one of them takes .5 to .9 ms now, as the machine is; 160 and 240 of them stood at the limit on a normal and on a fast runner.
    300 ms are 200 and the change itself after the largest correction (CAP), and no machine is so fast that it is less. */
const PLANTED = 300;
const slowChart = (page: Page, ms: number) => page.evaluate(ms => {
  const cell = document.getElementById('grid')!.shadowRoot!.querySelector('[data-cell="chart"]')!;
  new MutationObserver(list => {
    if (!list.some(m => [...m.addedNodes].some(n => (n as HTMLElement).dataset?.el === 'frame'))) return;
    const frame = cell.querySelector<HTMLElement>('[data-el="frame"]')!, tick = frame.querySelector<HTMLElement>('[data-el="tick"]')!;
    for (const from = performance.now(); performance.now() - from < ms;) { const word = tick.cloneNode(true) as HTMLElement; frame.append(word); void word.offsetWidth; word.remove(); }
    (window as any).slowed = ((window as any).slowed ?? 0) + 1;
  }).observe(cell, { childList: true, subtree: true });
}, ms);

// the chart is a tile of the grid, and the looks that do not draw it have no measure of it: what is asked of it is asked of the others. The last one is the proof that a slow one is found, in each run
const SEEN = ['instrument', 'sphere', 'thread', 'radar', 'facets', 'sphere-swap', 'picked-card', 'filter-rail', 'chart'].map(seen => ({ seen, planted: false }));
for (const { seen, planted: slowPart } of [...SEEN, { seen: 'chart', planted: true }]) test(slowPart ? `a planted slow ${seen} is found: a change of look at CPU 6x is over ${LIMIT} ms with it` : `with the ${seen} in view a change of look at CPU 6x stays under ${LIMIT} ms too`, async ({ page, browserName }) => {
  test.skip(slowPart && browserName !== 'chromium', 'there is no brake, so the planted work is short');
  test.setTimeout(240_000); // a second measure on a slow runner must end in the judge, not in the clock
  // the runner is measured at the top of the page: a ball that turns draws in each frame, and its cost would count as a slow runner
  const cpu = browserName === 'chromium' ? await page.context().newCDPSession(page) : null, slow = (rate: number) => cpu?.send('Emulation.setCPUThrottlingRate', { rate });
  const runner = async () => { await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500); expect(await page.locator('.played [data-part="sphere"]').evaluateAll(all => all.every(e => e.getBoundingClientRect().top > innerHeight)), 'no ball in view').toBe(true); return fixedWork(page); };
  // a proof, by hand only, as in the test above. SWAP_STALL=1: what is planted is a stall, in the first measure and gone in the second
  const { SWAP_PLANT, SWAP_STALL, SWAP_RATE = 6 } = process.env;
  const open = async (planted: boolean) => {
    await page.goto(`${FILE}?theme=esc&mode=dark`);
    await fontsHere(page);
    await page.waitForTimeout(1500); // the looks are drawn one time out of sight
    if (SWAP_PLANT && planted) await plant(page, +SWAP_PLANT);
    if (slowPart) await slowChart(page, PLANTED);
  };
  const look = async () => {
    if (seen === 'instrument') { await page.locator('#group-music').evaluate(e => e.scrollIntoView()); await expect(page.locator('.played [data-part="handpan"]')).toHaveClass(/lagoon/); }
    else if (seen === 'chart') { await page.locator('#grid [data-cell="chart"]').evaluate(e => e.scrollIntoView({ block: 'center' })); await expect(page.locator('#grid [data-cell="chart"] [data-el="frame"]')).toBeInViewport(); await page.waitForTimeout(1500); }
    else { await page.locator(`.played [data-cell="${seen}"]`).evaluate(e => e.scrollIntoView({ block: 'center' })); await expect(page.locator(dressedIn(seen))).toHaveCount(1); await page.waitForTimeout(3500); } // the points of the ball come out first
  };
  /** The times of each look, in the order of LOOKS, and the runner before and after them. One round more goes first and does not count: it warms the page. */
  const measure = async (rounds: number) => {
    await slow(+SWAP_RATE); const before = await runner(); await slow(1);
    await look();
    await slow(+SWAP_RATE);
    const way: [string, boolean][] = seen === 'chart' ? [...LOOKS.filter(l => !CHARTED.includes(l)).map(l => [l, true] as [string, boolean]), [CHARTED[3], false], [CHARTED[0], false], ...CHARTED.slice(1).map(l => [l, true] as [string, boolean]), [CHARTED[0], true]] : [...LOOKS.slice(1), LOOKS[0]].map(l => [l, true]);
    const { out: times, away } = await page.evaluate(async ({ way, rounds, chart }) => {
      const away: string[] = [];
      // the canvas of a look is drawn in the frame after the tap: two frames
      const frame = () => new Promise<void>(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); })), out: Record<string, number[]> = {};
      for (let round = 0; round <= rounds; round++) for (const [name, timed] of way) {
        const from = performance.now();
        document.querySelector<HTMLElement>(`#themes [value="${name}"]`)!.click();
        await frame();
        if (round && timed) (out[name] ??= []).push(performance.now() - from);
        // the tile has another height in a look that does not draw it: is the chart still what a person sees?
        if (chart.includes(name)) { const box = document.getElementById('grid')!.shadowRoot!.querySelector('[data-cell="chart"] [data-el="plot"]')!.getBoundingClientRect(); if (!box.height || box.bottom < 0 || box.top > innerHeight) away.push(name); }
        await new Promise(done => setTimeout(done, 60));
      }
      return { out, away };
    }, { way, rounds, chart: seen === 'chart' ? CHARTED : [] });
    expect(away, 'the looks in whose frame the chart was not in view').toEqual([]);
    return { rounds: LOOKS.map(name => times[name]), work: (before + await runner()) / 2 };
  };
  await open(true);
  const { one, two, slow: red, runner: slower, tooSlow } = await judgeRounds(await measure(3), async () => { await slow(1); await open(!SWAP_STALL); return measure(5); }, browserName === 'chromium' ? NORMAL : null);
  const line = ({ runner, work, by, times }: typeof one) => `the runner ${runner.toFixed(2)}x slower, fixed work ${work.toFixed(1)} ms, ${by.toFixed(2)}x corrected: ${LOOKS.map((name, i) => `${name} ${(times[i] / by).toFixed(0)}`).join(', ')}`;
  const said = `swap with the ${seen} in view, the middle of three; ${line(one)}${two ? `; over the limit, corrected: ${one.slow.map(i => `${LOOKS[i]} ${one.rounds[i].map(t => (t / one.by).toFixed(0)).join(' ')}`).join(', ')}; so all of it again on a new page, the middle of five; ${line(two)}` : ''}`;
  console.log(said);
  if (slowPart) {
    const found = red.map(i => LOOKS[i]), why = (text: string) => `${tooSlow ? 'the runner is too slow to judge; ' : ''}${text}. ${said}`;
    expect(await page.evaluate(() => (window as any).slowed), 'the chart was drawn again').toBeGreaterThan(5);
    expect(found.filter(look => CHARTED.includes(look)), why('the slow chart is found in each look that draws it')).toEqual(LOOKS.filter(look => CHARTED.includes(look)));
    expect(found.filter(look => !CHARTED.includes(look)), why('and no look without it')).toEqual([]);
    return;
  }
  // the limit is asked first of the corrected times: a runner beyond the cap is red only when it matters
  expect(red.map(i => LOOKS[i]), tooSlow ? `over the limit in both measures, and the runner too slow to judge: ${slower.toFixed(2)}x, the most is ${CAP}x. ${said}` : `over the limit in both measures. ${said}`).toEqual([]);
});

test('the judge: a slow runner is corrected up to the cap, a stall is forgiven, a slow look and many stalls are not', () => {
  const five = (t: number) => [t, t, t, t, t];
  expect(judge([199, 201], 50, { 1: five(150) }, 50)).toEqual({ runner: 1, by: 1, tooSlow: false, again: [1], slow: [], tooMany: false });
  expect(judge([199, 201], 50, { 1: [150, 150, 201, 201, 201] }, 50).slow).toEqual([1]);
  expect(judge([201], 50, {}, 50).slow, 'no second look').toEqual([0]);
  expect(judge([201], 25, { 0: five(201) }, 50).slow, 'a quick runner has no other limit').toEqual([0]);
  expect(judge([250], 65, { 0: five(250) }, 50)).toMatchObject({ by: 1.3, tooSlow: false, again: [], slow: [] });
  expect(judge([320], 65, { 0: five(320) }, 50).slow).toEqual([0]);
  expect(judge([210, 210, 210], 50, { 0: five(100), 1: five(100), 2: five(100) }, 50)).toMatchObject({ slow: [], tooMany: false });
  expect(judge([210, 210, 210, 210], 50, { 0: five(100), 1: five(100), 2: five(100), 3: five(100) }, 50)).toMatchObject({ slow: [], tooMany: true });
  // slower than the cap: the correction stays at the cap. What is under the limit with that is under it with more, so it is judged; what is not, is red as before
  expect(judge([100, 299], 90, {}, 50)).toEqual({ runner: 1.8, by: 1.5, tooSlow: false, again: [], slow: [], tooMany: false });
  expect(judge([301], 90, { 0: five(301) }, 50), 'under the limit with 1.8 alone').toMatchObject({ tooSlow: true, slow: [0] });
  expect(judge([310, 310, 310, 310], 90, { 0: five(100), 1: five(100), 2: five(100), 3: five(100) }, 50)).toMatchObject({ tooSlow: true, slow: [], tooMany: true });
  expect(judge([301], 75, { 0: five(301) }, 50), 'at the cap the look is slow, and not the runner').toMatchObject({ tooSlow: false, slow: [0] });
});

test('the judge of the tests with a part in view: a stall is forgiven when it is gone, a slow look is not', async () => {
  let asked = 0;
  const all = (work: number, last: number[], others = 150) => ({ work, rounds: [...Array(14).fill(last.map(() => others)), last] }), then = (work: number, last: number[], others?: number) => async () => { asked++; return all(work, last, others); }, five = (t: number) => Array(5).fill(t);
  // the middle and the runner of two red runs of 28 December 2026 (rstr 211 at 1.07x, scifi 200 at 1.39x); the first and the last of each three are not in their logs, and are chosen
  expect(await judgeRounds(all(55.7, [120, 226, 230]), then(55.7, five(116)))).toMatchObject({ one: { slow: [14] }, slow: [] });
  expect(await judgeRounds(all(72.5, [170, 279, 290]), then(55, five(180)))).toMatchObject({ one: { slow: [14] }, slow: [] });
  expect((await judgeRounds(all(52, [310, 310, 310], 320), then(52, five(150)))).slow, 'a machine that was slow for some seconds, over all looks').toEqual([]);
  expect(asked).toBe(3);
  expect((await judgeRounds(all(52, [120, 199, 400]), then(52, five(999)))).slow, 'one stall of three was never red, and nobody looks again').toEqual([]);
  expect(asked).toBe(3);
  expect((await judgeRounds(all(55.7, [226, 226, 226]), then(55.7, five(226)))).slow, 'a slow look').toEqual([14]);
  expect((await judgeRounds(all(52, [199.5, 199.5, 199.5]), then(52, five(199.5)))).slow, 'the time is rounded').toEqual([14]);
  expect((await judgeRounds(all(52, [199.4, 199.4, 199.4]), then(52, five(999)))).slow).toEqual([]);
  expect((await judgeRounds(all(52, [210, 210, 210]), then(52, [150, 150, 200, 201, 201]))).slow, 'the middle of the five').toEqual([14]);
  expect((await judgeRounds(all(52, [210, 210, 210]), then(52, five(150), 210))).slow, 'a look is slow when it is over in both: another one in the second measure is another stall').toEqual([]);
  expect((await judgeRounds(all(52, [210, 210, 210], 220), then(52, five(210), 220))).slow, 'all looks are slow').toHaveLength(15);
  expect((await judgeRounds(all(80, [320, 320, 320]), then(52, five(210)))).slow, 'the second measure has a runner of its own').toEqual([14]);
  expect(await judgeRounds(all(90, [310, 310, 310]), then(90, five(310))), 'over the limit with the cap').toMatchObject({ two: { by: 1.5 }, slow: [14], tooSlow: true });
  expect(await judgeRounds(all(90, [310, 310, 310]), then(52, five(260))), 'a runner that can be judged says it too').toMatchObject({ slow: [14], tooSlow: false });
});

test('the copy that is drawn out of sight goes away, and nobody reaches it', async ({ page }) => {
  await page.addInitScript(() => { const was = Element.prototype.attachShadow; Element.prototype.attachShadow = function (init) { (window as any).copy = [this, init.mode]; return was.call(this, init); }; });
  await page.goto(`${FEW}?theme=esc`);
  await expect.poll(() => page.evaluate(() => (window as any).copy?.[0].isConnected)).toBe(false);
  expect(await page.evaluate(() => { const [el, mode] = (window as any).copy; return [el.inert, el.ariaHidden, mode]; })).toEqual([true, 'true', 'closed']);
});

// what waits for a pause is a hundred parts, and as long as ten changes: 1.8 to 2 s at CPU 6x on 28 December 2026, when a frame took more than the 300 ms that began with the tap
test('a frame that is late does not take the pause away: what waits is not drawn in it, nor just after it', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc`);
  await page.locator('.played [data-cell="picked-card"]').evaluate(e => e.scrollIntoView({ block: 'center' }));
  // it is dressed when the board knows that the instruments are near: before that nothing of them waits
  await expect(page.locator(dressedIn('picked-card'))).toHaveCount(1);
  const waits = () => [document.getElementById('grid')!.shadowRoot!, ...[...document.querySelectorAll('.played')].flatMap(p => [...p.shadowRoot!.querySelectorAll('*')].flatMap(e => e.shadowRoot ?? []))].map(r => [...r.querySelectorAll<HTMLElement>('[data-cell]')].filter(c => c.style.contentVisibility === 'hidden').length).reduce(([grid, played], n, i) => i ? [grid, played + n] : [n, 0], [0, 0]);
  await expect.poll(() => page.evaluate(waits), 'the page is at rest').toEqual([0, 0]);
  const late = await page.evaluate(async waits => {
    const now = new Function(`return (${waits})()`), slow = (ms: number) => { const from = performance.now(); while (performance.now() - from < ms); };
    document.querySelector<HTMLElement>('#themes [value="portfolio"]')!.click();
    const first = now();
    await new Promise<void>(done => requestAnimationFrame(() => { slow(450); setTimeout(done, 100); })); // after its script the frame is made; then what is due comes, and then this
    return { first, then: now() };
  }, String(waits));
  expect(late.first[0], 'the tiles of the parts wait').toBeGreaterThan(50);
  expect(late.first[1], 'the instruments out of view wait').toBeGreaterThan(5);
  expect(late.then, 'all that waited waits still').toEqual(late.first);
  await expect.poll(() => page.evaluate(waits), 'and comes in the pause').toEqual([0, 0]);
});

test('in the frame of a change the board wears the drawings of what is in view alone, and each part looks as with all of them', async ({ page }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: 'reduce' }); // nothing may be on its way in one of the two measures
  await page.goto(`${WHOLE}?theme=esc&mode=light`);
  await fontsHere(page);
  const said = await page.evaluate(async () => {
    const root = document.getElementById('grid')!.shadowRoot!, based = ['esc', 'portfolio', 'rcl', 'grv'], wrong: string[] = [], seen = new Set<string>(), rules: number[][] = [], library: number[][] = [];
    const count = (sheets: CSSStyleSheet[]) => sheets.reduce((n, s) => n + s.cssRules.length, 0), frames = async (n: number) => { while (n--) await new Promise<void>(done => requestAnimationFrame(() => setTimeout(done))); };
    const look = (cells: Element[]) => new Map(cells.flatMap(c => [c, ...c.querySelectorAll('*')]).flatMap(el => ['', '::before', '::after'].map(p => { const s = getComputedStyle(el, p); return [`${(el.closest('[data-cell]') as HTMLElement).dataset.cell} ${el.localName} ${(el as HTMLElement).dataset?.el ?? ''}${p}`, el, p, p && s.content === 'none' ? '' : [...s].filter(n => !/^(transition|animation)/.test(n)).map(n => `${n}:${s.getPropertyValue(n)}`).join(';')] as const; })).map(([name, el, p, css], i) => [`${i} ${name}`, css] as const));
    const tiles = [...root.querySelectorAll<HTMLElement>('[data-cell]')], names = tiles.map(t => t.dataset.cell!);
    let at = 0;
    for (const name of names) {
      const cell = tiles[names.indexOf(name)];
      if (seen.has(name)) continue;
      while (root.querySelector('[data-board-tiles][style*="content-visibility"]')) await frames(1); // a script goes to no tile of a group that is left out for the pause
      cell.parentElement!.scrollIntoView({ block: 'start' });
      await frames(2);
      document.querySelector<HTMLElement>(`#themes [value="${based[++at % based.length]}"]`)!.click();
      for (let i = 0; i < 5; i++) await null; // what the library does with new markup
      const cells = tiles.filter(t => t.style.contentVisibility !== 'hidden' && t.parentElement!.style.display !== 'none' && t.querySelector('[data-place]'));
      for (const c of cells) seen.add(c.dataset.cell!);
      const worn = root.adoptedStyleSheets.slice(0, -1); // the last is the cut: nothing moves
      await frames(1); // settled(): the whole sheet, and no pause yet
      const all = [...root.adoptedStyleSheets], whole = look(cells);
      // all: the library, the frame of the board, what the look draws by hand, the base. In the frame of a change the first and the last are in pieces, round the two
      const base = (sheets: CSSStyleSheet[]) => count(sheets.slice(sheets.indexOf(all[2]) + 1)), lib = (sheets: CSSStyleSheet[]) => count(sheets.slice(0, sheets.indexOf(all[1])));
      rules.push([base(worn), base(all)]);
      library.push([lib(worn), lib(all)]);
      root.adoptedStyleSheets = worn; // the same moment, with the sheets of the frame
      const first = look(cells);
      root.adoptedStyleSheets = all;
      for (const [k, css] of first) if (css !== whole.get(k)) { const other = new Set(whole.get(k)?.split(';')); wrong.push(`${based[at % based.length]} ${k}: ${css.split(';').filter(x => !other.has(x)).slice(0, 4)}`); }
    }
    return { wrong, seen: seen.size, rules, library };
  });
  expect(said.wrong.slice(0, 20)).toEqual([]);
  expect(said.seen, 'each part that the base draws there, on main more than 80').toBeGreaterThan(REACHED ? Object.keys(DESK).length : 80);
  const share = (all: number[][]) => all.map(([few, all]) => few / all).sort((a, b) => a - b)[all.length >> 1], middle = share(said.rules), library = share(said.library);
  console.log(`${said.seen} parts, ${said.rules.length} changes, the rules of the base in the frame are ${(middle * 100).toFixed(0)} % of all in the middle, ${(Math.max(...said.rules.map(([f, a]) => f / a)) * 100).toFixed(0)} % at most; of the library ${(library * 100).toFixed(0)} % in the middle`);
  expect(middle, 'a third of the rules, in the middle').toBeLessThan(.34);
  expect(library, 'a third of the rules of the library too').toBeLessThan(.34);
});

// what the time of a change hangs on, counted and with no clock: it holds on each machine, and it is the same however many parts the library has
test('in the frame of a change only the tiles that a person sees are dressed, and only they have the names of the base', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc&mode=dark`);
  await fontsHere(page);
  const said = await page.evaluate(async based => {
    const root = document.getElementById('grid')!.shadowRoot!, cells = [...root.querySelectorAll<HTMLElement>('[data-cell]')], out: { dressed: number; extra: string[]; missing: string[]; names: string[] }[] = [];
    const rest = (ms: number) => new Promise(done => setTimeout(done, ms)), foot = document.getElementById('bar')!.getBoundingClientRect().top;
    const isSeen = (c: HTMLElement) => { const r = c.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < foot; }, chart = root.querySelector('[data-cell="chart"]')!;
    const at = [...cells.filter((_, i) => i % 12 === 5).map(c => [c, 'start'] as const), [chart, 'center'] as const];
    for (const [i, [cell, block]] of at.entries()) {
      while (root.querySelector('[data-board-tiles][style*="content-visibility"]')) await rest(20); // a script goes to no tile of a group that is left out for the pause
      cell.scrollIntoView({ block });
      await rest(700); // the pause: all of them are dressed
      document.querySelector<HTMLElement>(`#themes [value="${based[(i + 1) % based.length]}"]`)!.click();
      await new Promise(done => requestAnimationFrame(done));
      const dressed = cells.filter(c => c.style.contentVisibility !== 'hidden'), name = (c: HTMLElement) => c.dataset.cell!;
      out.push({ dressed: dressed.length, extra: dressed.filter(c => !isSeen(c)).map(name), missing: cells.filter(c => isSeen(c) && !dressed.includes(c)).map(name), names: cells.filter(c => !dressed.includes(c) && getComputedStyle(c).getPropertyValue('--a-ground')).map(name) });
    }
    return out;
  }, CHARTED);
  for (const one of said) expect(one, 'dressed and not seen, seen and not dressed, with the names and not dressed').toMatchObject({ extra: [], missing: [], names: [] });
  expect(said.at(-1)!.dressed, 'with the chart in the middle nothing else is seen').toBe(1);
  expect(Math.min(...said.map(one => one.dressed)), 'something is seen each time').toBeGreaterThan(0);
});

test('a group that nobody is near is left out as a whole till the pause, moves nothing, and is there when a person comes first', async ({ page }) => {
  // the pause of the board (PAUSE in board.js) takes 4 s here, so that what comes back before it does not come by it
  await page.addInitScript(() => { const was = window.setTimeout; (window as any).setTimeout = (f: TimerHandler, ms?: number, ...more: unknown[]) => was(f, ms === 300 ? 4000 : ms, ...more); });
  await page.goto(`${FILE}?theme=esc&mode=dark`);
  await fontsHere(page);
  await page.locator('.played [data-cell="thread"]').evaluate(e => e.scrollIntoView({ block: 'center' }));
  await expect(page.locator(dressedIn('thread'))).toHaveCount(1);
  const state = () => page.evaluate(() => { const all = [...document.getElementById('grid')!.shadowRoot!.querySelectorAll<HTMLElement>('[data-board-tiles]')]; return { away: all.filter(g => g.style.contentVisibility === 'hidden').length, all: all.length, high: all.map(g => g.offsetHeight), page: document.documentElement.scrollHeight, at: scrollY }; });
  await page.waitForTimeout(300); // the observers have said where all of it is
  const before = await state();
  await swapTo(page, 'grv');
  const after = await state();
  expect(after.away, 'no tile of the grid is near the thread').toBe(after.all);
  expect({ ...after, away: 0 }, 'no height and no place changes').toEqual({ ...before, away: 0 });
  const came = await page.evaluate(async () => {
    const root = document.getElementById('grid')!.shadowRoot!, chart = root.querySelector<HTMLElement>('[data-cell="chart"]')!, from = performance.now();
    root.querySelector('[data-board-tiles]:has([data-cell="chart"])')!.scrollIntoView({ block: 'start' });
    for (let i = 0; i < 8; i++) await new Promise<void>(done => requestAnimationFrame(() => setTimeout(done)));
    chart.scrollIntoView({ block: 'center' });
    for (let i = 0; i < 8; i++) await new Promise<void>(done => requestAnimationFrame(() => setTimeout(done)));
    const box = chart.getBoundingClientRect();
    return { ms: performance.now() - from, waits: chart.style.contentVisibility, drawn: !!chart.querySelector('[data-el="frame"]'), high: box.height, top: box.top, away: [...root.querySelectorAll<HTMLElement>('[data-board-tiles]')].filter(g => g.style.contentVisibility === 'hidden').length };
  });
  expect(came.ms, 'before the pause').toBeLessThan(4000);
  expect(came, 'the group and the tile are back').toMatchObject({ waits: '', drawn: true });
  expect(came.away, 'the others wait still').toBeGreaterThan(0);
  expect(came.high).toBeGreaterThan(100);
  await page.keyboard.press('Tab');
  expect((await state()).away, 'all are back for a key').toBe(0);
  // the names of the tiles stand in the page and not in a tile: the one that has the focus keeps it, also far away
  const name = page.locator('#grid > .cap .name').first();
  await name.focus();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  await page.keyboard.press('3');
  expect((await state()).away, 'the others are left out').toBeGreaterThan(3);
  await expect(name).toBeFocused();
  await swapTo(page, 'rcl');
  await expect.poll(async () => (await state()).away, { message: 'and with the pause', timeout: 15_000 }).toBe(0);
});

test('an instrument looks in the frame of a change as with all rules of the library, and has all of them after it', async ({ page }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: 'reduce' }); // nothing may be on its way in one of the two measures
  await page.goto(`${FILE}?theme=esc&mode=light`);
  await fontsHere(page);
  const said = await page.evaluate(async () => {
    const looks = [...document.querySelectorAll<HTMLButtonElement>('#themes [value]')], frames = async (n: number) => { while (n--) await new Promise<void>(done => requestAnimationFrame(() => setTimeout(done))); };
    const boxes = () => [...document.querySelectorAll('.played')].flatMap(p => [...p.shadowRoot!.querySelectorAll('*')]).filter(e => e.shadowRoot && (e as HTMLElement).offsetHeight), wrong: string[] = [], seen = new Set<string>(), few: number[][] = [];
    const count = (root: ShadowRoot) => root.adoptedStyleSheets.reduce((n, s) => n + s.cssRules.length, 0);
    // not content-visibility and the size that goes with it: in the frame the years of a thread that are out of view are left out (YEARS in board_instruments.js)
    const look = (root: ShadowRoot) => [...root.querySelectorAll('*')].flatMap(el => ['', '::before', '::after'].map(p => { const s = getComputedStyle(el, p); return p && s.content === 'none' ? '' : [...s].filter(n => !/^(transition|animation|content-visibility|contain-intrinsic)/.test(n)).map(n => `${n}:${s.getPropertyValue(n)}`).join(';'); }));
    let at = 0;
    for (const box of boxes()) {
      const name = box.shadowRoot!.querySelector<HTMLElement>('[data-cell]')!.dataset.cell!;
      box.scrollIntoView({ block: 'center' });
      await frames(3);
      looks[++at % looks.length].click();
      for (let i = 0; i < 5; i++) await null;
      const root = box.shadowRoot!, worn = [...root.adoptedStyleSheets], less = count(root);
      if (!(box as HTMLElement).offsetHeight) continue; // this look does not draw it
      await frames(4);
      const whole = [...root.adoptedStyleSheets], all = look(root);
      few.push([less, count(root)]);
      root.adoptedStyleSheets = worn;
      const first = look(root);
      root.adoptedStyleSheets = whole;
      seen.add(name);
      first.forEach((css, i) => { if (css !== all[i]) { const other = new Set(all[i].split(';')); wrong.push(`${looks[at % looks.length].value} ${name} ${i}: ${css.split(';').filter(x => !other.has(x)).slice(0, 4)}`); } });
    }
    return { wrong, seen: seen.size, few };
  });
  expect(said.wrong.slice(0, 20)).toEqual([]);
  expect(said.seen, 'the instruments').toBeGreaterThan(15);
  for (const [less, all] of said.few) expect(less, 'the rules in the frame, and all of them after it').toBeLessThan(all / 2);
});

test('the swap changes its sheets together', async ({ page }) => {
  await page.goto(`${FEW}?theme=esc`);
  const look = () => page.locator('#grid').evaluate(host => [host.shadowRoot!.adoptedStyleSheets.length, getComputedStyle(host.shadowRoot!.querySelector('[data-el="button"]')!).borderRadius]);
  // the library, the frame, the look and its plain set. One more is the cut: it is there until the first frame of the new look is on the screen
  await expect.poll(look).toEqual([4, '99px']);
  await theme(page, 'ram').click();
  await expect.poll(look).toEqual([4, '0px']);
});

test('value, a pressed button and the focus stay, on the same nodes', async ({ page }) => {
  await page.goto(`${FEW}?theme=esc&mode=dark`);
  const range = page.getByRole('slider', { name: 'Background' }), repeat = page.getByRole('button', { name: 'Repeat' });
  await repeat.click();
  await range.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await range.evaluate(el => { (window as any).was = el; });
  await swapTo(page, 'ram');
  expect(now(page)).toBe('ram');
  await expect(range).toBeFocused();
  await expect(range).toHaveValue('73');
  await expect(range).toHaveAttribute('aria-valuetext', '73 %');
  await expect(repeat).toHaveAttribute('aria-pressed', 'false');
  expect(await range.evaluate(el => (window as any).was === el)).toBe(true);
  await page.keyboard.press('ArrowRight');
  await expect(range).toHaveValue('74');
});

for (const way of ['moveBefore', 'insertBefore (the Safari path)']) {
  test(`an open sheet, its typed text and the caret stay: ${way}`, async ({ page }) => {
    if (way !== 'moveBefore') await page.addInitScript(() => { delete (Element.prototype as any).moveBefore; });
    await page.goto(`${FEW}?theme=esc&mode=light`);
    await page.getByRole('button', { name: 'Open sheet' }).click();
    const sheet = page.getByRole('dialog', { name: 'Settings' }), field = sheet.getByLabel('The words');
    await field.fill('Ring twice');
    await field.evaluate((el: HTMLInputElement) => el.setSelectionRange(4, 7));
    for (const look of [...LOOKS.slice(1), ...LOOKS]) {
      await swapTo(page, look);
      expect(now(page)).toBe(look);
      expect(await sheet.evaluate((el: HTMLDialogElement) => el.open && el.matches(':modal'))).toBe(true);
      await expect(field).toBeFocused();
      await expect(field).toHaveValue('Ring twice');
      expect(await field.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd])).toEqual([4, 7]);
    }
    // and by a tap: the sheet has a switch of its own
    await sheet.getByRole('button', { name: 'Next look' }).click();
    expect(now(page)).toBe('esc'); // the last look was on: round the end
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: 'Done' }).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open sheet' })).toBeFocused();
  });
}

// the nodes of the markup. The drawing of a chart is no markup: another look has other letters, and then the script draws it again
const OWN = '[data-el]:not([data-part="chart"] :is([data-el="key"], [data-el="plot"]) [data-el]:not([data-el="hand"]), [data-part="plan"] [data-el="tick"], ' + selector('by_script') + ')'; // and the days over a plan: how many have room is a matter of the letters. Its bars stay
for (const way of ['moveBefore', 'insertBefore (the Safari path)']) {
  test(`the state of each other part stays, on the same nodes: ${way}`, async ({ page }) => {
    if (way !== 'moveBefore') await page.addInitScript(() => { delete (Element.prototype as any).moveBefore; });
    await page.goto(`${WHOLE}?theme=esc`);
    await page.getByRole('radio', { name: 'High' }).click();
    await page.getByRole('button', { name: 'Wind' }).click();
    await page.getByRole('switch', { name: 'Motion' }).click();
    await page.getByRole('tab', { name: 'Week' }).click();
    const folds = () => page.locator('#grid [data-board-tiles] details').evaluateAll(all => all.map(e => (e as HTMLDetailsElement).open)), before = await folds();
    await page.locator('summary').nth(1).click();
    const open = await folds();
    expect(open, 'the second of the two disclosures, and no other').toEqual(before.map((was, i) => i < 2 ? i === 1 : was)); // one of the two is open at a time
    await page.locator('#grid [data-part="pager"]').getByRole('button', { name: 'Page after' }).click();
    await page.getByRole('textbox', { name: 'Day', exact: true }).fill('99');
    // the note has no end here: on a slow machine 28 looks take longer than its time
    await page.locator('#grid [data-part="toast"]').evaluate(e => { (e as HTMLElement).dataset.time = '0'; });
    await page.locator('#grid [data-toasts="saved"]').click(); // a form and a value to edit have a Save too
    await page.locator('#grid').evaluate((host, own) => { (window as any).was = [...host.shadowRoot!.querySelectorAll(own)]; }, OWN);
    for (const look of [...LOOKS.slice(1), ...LOOKS]) {
      await swapTo(page, look);
      await expect(page.getByRole('radio', { name: 'High' })).toBeChecked();
      await expect(page.getByRole('button', { name: 'Wind' })).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByRole('switch', { name: 'Motion' })).toBeChecked();
      await expect(page.getByRole('tabpanel', { name: 'Week' })).toBeVisible();
      expect(await folds()).toEqual(open);
      await expect(page.locator('[data-part="pager"] output')).toHaveText('3 of 5');
      await expect(page.getByRole('textbox', { name: 'Day', exact: true })).toHaveValue('99');
      await expect(page.getByRole('textbox', { name: 'Day', exact: true })).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('#grid [data-cell="toast"] [data-el="note"]')).toBeVisible();
      await expect(page.locator('#saved')).toContainText('Saved to Friday');
    }
    expect(await page.locator('#grid').evaluate((host, own) => { const is = new Set(host.shadowRoot!.querySelectorAll(own)), was = (window as any).was; return was.length === is.size && was.every((e: Element) => is.has(e)); }, OWN)).toBe(true);
  });
}

test('a page rule does not reach the grid', async ({ page }) => {
  await page.goto(`${WHOLE}?theme=ram&mode=light`);
  const paint = () => page.locator('#grid').evaluate(host => [...host.shadowRoot!.querySelectorAll('button, label, input, output, h2, h3, p, li, summary')].map(el => { const s = getComputedStyle(el); return [s.color, s.outline, s.font, s.letterSpacing, s.padding].join(); }));
  const before = await paint();
  // no rule that makes the board narrower: a look takes the size of its words from its tile
  await page.addStyleTag({ content: 'label, button { color: red !important; padding: 40px } input { outline: 9px solid red !important } * { letter-spacing: 9px; text-transform: lowercase }' });
  expect(await paint()).toEqual(before);
});

test('a second mount is refused, also from another copy of the library', async ({ page }) => {
  await page.goto(FEW);
  const said = await page.evaluate(() => {
    // the page is one script: the same text again is a second copy
    const copy = [...document.scripts].at(-1)!.textContent!, core = copy.slice(copy.indexOf('const $core'), copy.indexOf('const $button'));
    const { mount } = new Function(`${core}; return $core;`)();
    const refused = (root: Node) => { try { mount(root); return 'mounted'; } catch (e) { return String(e); } };
    const fresh = document.createElement('div').attachShadow({ mode: 'open' });
    return [refused(document), refused(document.getElementById('grid')!.shadowRoot!), refused(fresh), refused(fresh)];
  });
  expect(said).toEqual([expect.stringContaining('mounted already'), expect.stringContaining('mounted already'), 'mounted', expect.stringContaining('mounted already')]);
});

test('the address names the look and the mode; a wrong name falls back to the first look', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(`${FEW}?theme=nobody&mode=grey`);
  await expect(theme(page, 'esc')).toBeChecked();
  expect(new URL(page.url()).search).toBe('?theme=esc&mode=dark');
  await page.getByRole('button', { name: 'Dark' }).click();
  expect(new URL(page.url()).search).toBe('?theme=esc&mode=light');
  await page.reload();
  await expect(page.locator('#grid')).toHaveAttribute('data-mode', 'light');
});

test('a look opens in the mode that its app has, on any system; the mode that a person picks for a look stays with it', async ({ page }) => {
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto(FEW);
    expect(new URL(page.url()).search).toBe('?theme=esc&mode=dark');
    await theme(page, 'ram').click();
    expect(new URL(page.url()).search).toBe('?theme=ram&mode=light');
    await page.getByRole('button', { name: 'Dark' }).click();
    await theme(page, 'esc').click();
    await theme(page, 'ram').click();
    expect(new URL(page.url()).search).toBe('?theme=ram&mode=dark');
  }
});

test('the keys 1 to n are the looks, but not while a person types', async ({ page }) => {
  await page.goto(FEW);
  await page.keyboard.press('2');
  expect(now(page)).toBe('ram');
  await page.keyboard.press('0');
  expect(now(page)).toBe('ram');
  const day = page.getByRole('textbox', { name: 'Day', exact: true });
  await day.fill('');
  await page.keyboard.press('1');
  expect(now(page)).toBe('ram');
  await expect(day).toHaveValue('1');
  await page.getByRole('slider', { name: 'Background' }).focus();
  await page.keyboard.press('1');
  expect(now(page)).toBe('esc');
});

test('the switches: one tab stop, arrow keys, then the mode, the ways to the groups, then the grid', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Tab reaches buttons in Safari only with a system setting');
  await page.goto(`${FEW}?theme=esc&mode=light`);
  await page.keyboard.press('Tab');
  await expect(theme(page, 'esc')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  expect(now(page)).toBe('ram');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.locator('#grid')).toHaveAttribute('data-mode', 'dark');
  for (const way of await page.locator('#jumps a').all()) { await page.keyboard.press('Tab'); await expect(way).toBeFocused(); }
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Start' })).toBeFocused();
});

test('what is drawn for the gallery is known to us (app.toml), and no word on the page says it', async ({ page }) => {
  expect(drawnNew('esc')).toEqual({ modes: ['light'], parts: ['switch', 'pager', 'field', 'row', 'toast'] });
  const names = [...PARTS.map(p => p[0].toUpperCase() + p.slice(1)), ...Object.values(FORM), ...Object.values(DESK)];
  await page.goto(WHOLE); // one time: the names stand in the page and not in a look, so each look is put on by its switch
  for (const look of LOOKS) for (const mode of MODES) {
    await swapTo(page, look);
    if (await page.locator('#grid').getAttribute('data-mode') !== mode) await page.locator('#mode').evaluate((e: HTMLElement) => e.click());
    expect([now(page), await page.locator('#grid').getAttribute('data-mode')]).toEqual([look, mode]);
    // not innerText: WebKit gives none for a caption that is not near the screen
    expect(await page.locator('.cap').evaluateAll(all => all.map(e => [...e.childNodes].filter(n => n.nodeName !== 'NOSCRIPT').map(n => n.textContent).join('').trim()).sort()), `${look} ${mode}`).toEqual(names.sort());
  }
});

test('the tile of the toast answers when its note opens, in each look', async ({ page }) => {
  for (const look of LOOKS) {
    await page.goto(`${FEW}?theme=${look}`);
    await fontsHere(page);
    // all but the button, which has a hover and a focus of its own
    const paint = () => page.locator('[data-cell="toast"]').evaluate(cell => [...cell.querySelectorAll('*:not([data-el="toast"], [data-el="toast"] *, [data-el="opener"])')].map(el => ['', '::before', '::after'].map(p => { const s = getComputedStyle(el, p || null); return [s.fill, s.stroke, s.backgroundColor, s.borderColor, s.opacity, s.transform, s.translate, s.rotate, s.scale, s.left].join(); }).join()).join());
    const rest = await paint();
    await page.locator('[data-toasts]').evaluate((el: HTMLElement) => el.click());
    await expect(page.locator('#grid [data-cell="toast"] [data-el="note"]')).toBeVisible();
    await expect.poll(paint, { message: look }).not.toBe(rest);
  }
});

// a test for each look: each opens its own page all the same, and fifteen of them in one took longer in WebKit than a test has
for (const look of LOOKS) test(`reduced motion, ${look}: no slide, no spring, no fade of the palette`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${WHOLE}?theme=${look}&mode=light`);
  // what is in a closed box (the items of a menu), in a tile that waits for its drawing, away for want of room (a tab, whose item is in the menu), or off (also a label whose input is off, and an item with aria-disabled) cannot be clicked; the motion of a box is judged by ui/front-check.mjs
  for (const el of await page.locator('#grid [data-board-tiles] :is([data-el="item"], [data-el="switch"], [data-el="tab"], summary, [data-toasts]):not([disabled], [data-el="item"][aria-disabled="true"], :has(> :disabled), [popover] *, [data-board-waits] *, [data-away])').all()) await el.click();
  await page.locator('[data-opens="sheet"]').click();
  const moving = await page.locator('#grid').evaluate(host => host.shadowRoot!.getAnimations().map(a => (a as CSSTransition).transitionProperty).filter(p => !['opacity', 'display', 'overlay'].includes(p)));
  expect(moving, look).toEqual([]);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Dark' }).click();
  expect(await page.evaluate(() => document.getAnimations().map(a => (a as CSSTransition).transitionProperty).filter(p => !['opacity', 'display', 'overlay'].includes(p))), look).toEqual([]);
});

/** The tiles with no box, and those that a person sees or nearly sees: [name, in view]. Not one that the look leaves out. */
const boxes = (page: Page, press: string) => page.evaluate(async press => {
  const cells = [...document.getElementById('grid')!.shadowRoot!.querySelectorAll<HTMLElement>('[data-cell]')].filter(c => c.parentElement!.style.display !== 'none'), none = () => cells.filter(c => [...c.children].every(e => getComputedStyle(e).display === 'none'));
  const foot = document.getElementById('bar')!.getBoundingClientRect().top; // on a phone the bar stands over the foot of the page
  const seen = (c: HTMLElement) => { const b = c.parentElement!.getBoundingClientRect(); return b.bottom > 0 && b.top < foot; }, high = () => document.documentElement.scrollHeight;
  const before = [none().length, high()];
  document.querySelector<HTMLElement>(press)!.click();
  return { before, now: none().length, seen: none().filter(seen).map(c => c.dataset.cell), of: cells.filter(c => c.parentElement!.style.display !== 'none').length, high: high() };
}, press);
const REST = (page: Page) => expect.poll(() => page.evaluate(() => [...document.getElementById('grid')!.shadowRoot!.querySelectorAll<HTMLElement>('[data-cell]')].filter(c => 'boardSleeps' in c.dataset || c.style.contentVisibility === 'hidden').length), 'at rest each tile is there').toBe(0);

// WebKit works out the styles of a tile that content-visibility leaves out: 1.4 s for all of them, and twenty tests of the nightly run out of time (docs/plans/tk-50/README.md)
test('Safari: while the look or the mode changes the tiles that nobody sees have no box, and at rest each has it again; another browser takes none away', async ({ page, browserName }) => {
  await page.goto(`${FILE}?theme=esc&mode=light`);
  await REST(page);
  for (const press of ['#themes [value="rcl"]', '#mode']) {
    const { before, now, seen, of, high } = await boxes(page, press);
    expect(before[0], press).toBe(0);
    if (browserName === 'webkit') expect(now, `${press}: of ${of}`).toBeGreaterThan(of * .8); else expect(now, press).toBe(0);
    expect(seen, `${press}: what a person sees stays`).toEqual([]);
    expect(high, `${press}: the page keeps its height`).toBe(before[1]);
    await REST(page);
  }
});

test('a key that goes on, or opens the search of the browser, finds each tile right after a change of look', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc&mode=light`);
  await REST(page);
  for (const key of ['Tab', 'Control+f']) {
    for (const press of ['#themes [value="rcl"]', '#mode', '#themes [value="esc"]']) {
      const at = page.locator('#grid').evaluate((host, press) => new Promise<number>(done => {
        document.querySelector<HTMLElement>(press)!.click();
        (window as any).ready = true;
        // after the listeners of the page, and before the browser does what the key says
        addEventListener('keydown', e => { if (e.key !== 'Control') done([...host.shadowRoot!.querySelectorAll<HTMLElement>('[data-cell]')].filter(c => 'boardSleeps' in c.dataset).length); });
      }), press);
      await page.waitForFunction(() => (window as any).ready);
      await page.keyboard.press(key);
      expect(await at, `${key} after ${press}`).toBe(0);
      await page.evaluate(() => { (window as any).ready = false; });
      await REST(page);
    }
  }
});

test('a tile far down keeps its words, its place in a list and its focus order over a change of look and of mode', async ({ page, browserName }) => {
  await page.goto(`${FILE}?theme=esc&mode=light`);
  await REST(page);
  // how many pages have room under a table is measured when it comes near, so those are not counted
  // what a search, a screen reader and Tab go by: the words that are shown, the names and roles, and the controls that can have the focus
  const reach = () => page.locator('#grid').evaluate(host => { const root = host.shadowRoot!, shown = (e: Element) => (e as any).checkVisibility({ visibilityProperty: true }); return { found: window.find('Used space', false, false, true), tiles: [...root.querySelectorAll('[data-cell]')].filter(c => [...c.children].some(shown)).length, stops: [...root.querySelectorAll<HTMLElement>('button, input, select, textarea, summary, a[href], [tabindex="0"]')].filter(e => shown(e) && !e.matches(':disabled, [data-part="pagination"] *')).length }; });
  // each table that scrolls, down and to the side: it is scrolled while a person sees it
  const place = await page.locator('#grid').evaluateHandle(async host => {
    const all: HTMLElement[] = [], frames = async () => { for (let i = 0; i < 3; i++) await new Promise(done => requestAnimationFrame(() => setTimeout(done))); };
    for (const name of ['table', 'work-table', 'pick-rows', 'own-columns', 'cells-to-edit', 'huge-table']) {
      const cell = host.shadowRoot!.querySelector(`[data-cell="${name}"]`); if (!cell) continue;
      cell.scrollIntoView({ block: 'center' }); await frames();
      const e = [...cell.querySelectorAll<HTMLElement>('*')].find(e => (e.scrollHeight > e.clientHeight + 20 || e.scrollWidth > e.clientWidth + 20) && /auto|scroll/.test(getComputedStyle(e).overflow)); if (e) { e.scrollTo(12, 12); all.push(e); }
    }
    await frames(); scrollTo(0, 0); await frames(); return all;
  }), places = () => place.evaluate(all => all.map(e => [e.closest<HTMLElement>('[data-cell]')!.dataset.cell, Math.round(e.scrollLeft), Math.round(e.scrollTop)].join(' ')));
  const was = await reach(), stood = await places(); expect(stood.filter(p => !/ 0 0$/.test(p)).length, 'tables that are scrolled').toBeGreaterThan(REACHED ? 0 : 3);
  expect(was.tiles).toBeGreaterThan(80); expect(was.stops).toBeGreaterThan(300);
  await page.locator('#mode').evaluate((e: HTMLElement) => e.click()); await REST(page);
  expect(await places(), 'the place in each table, in the other mode').toEqual(stood);
  expect(await reach(), 'the other mode').toEqual(was);
  await swapTo(page, 'rcl'); await REST(page); await swapTo(page, 'esc'); await REST(page);
  // in rcl some of them have room for all, and Chromium takes the place away there itself
  if (browserName === 'webkit') expect(await places(), 'the place in each table, there and back').toEqual(stood);
  expect(await reach(), 'there and back').toEqual(was);
});
