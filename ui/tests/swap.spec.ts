// The switchboard: `python3 ui/gallery/board_build.py --one-file` first, then `cd ui && npx playwright test swap`.
import { writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { LOOKS, MODES, drawnNew } from './looks';
import { CAP, LIMIT, NORMAL, fixedWork, judge } from './swap-judge';

// eight looks in two modes: a test that opens each of them takes up to 30 s on a slow machine
test.describe.configure({ timeout: 90_000 });
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
// each look comes up seven times
const RUNS = 7 * LOOKS.length;
const theme = (page: Page, name: string) => page.locator(`#themes [value="${name}"]`);
/** From code, so that the tap does not take the focus: what is tested is the move of the nodes. */
const swapTo = (page: Page, name: string) => theme(page, name).evaluate((el: HTMLElement) => el.click());
const now = (page: Page) => new URL(page.url()).searchParams.get('theme');

let noise: string[] = [];
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page }) => {
  noise = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); });
  page.on('pageerror', e => noise.push(String(e)));
  page.on('request', r => { if (!r.url().startsWith('data:') && r.url().split('?')[0] !== FILE) noise.push(`request ${r.url()}`); });
});
test.afterEach(() => { expect(noise, 'no console error, and no request that leaves the file').toEqual([]); });

test(`a swap of the 12 parts at CPU 6x is under ${LIMIT} ms in ${RUNS} of ${RUNS} runs`, async ({ page, browserName }, info) => {
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => new MutationObserver(list => { for (const m of list) for (const e of m.removedNodes) if ((e as HTMLElement).inert) (window as any).warmed = true; }).observe(document.body, { childList: true }));
  });
  // The first page of a cold browser pays one time for things of the machine: in WebKit on a runner one of its first swaps takes 230 to 295 ms, and
  // nine new pages after it take 21 to 37 ms for the same swap (measured 22 Dec 2026). So one round goes first, and its times are in the line.
  const load = async () => {
    await page.goto(`${FILE}?theme=esc&mode=dark`);
    // the real fonts, all of them, are in the page before the first run
    expect(await page.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load())); return [...document.fonts].filter(f => f.status === 'loaded').length; })).toBeGreaterThanOrEqual(5);
    // the page first draws each other look one time out of sight (board.js, warm): the runs begin when that is over
    await page.waitForFunction(() => (window as any).warmed === true);
  };
  const measure = (runs: number) => page.evaluate(async runs => {
    // the frame is made after the animation callbacks; the message comes after it
    const frame = () => new Promise<void>(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); }));
    // Nobody taps a page that is not painted yet. On a cold runner WebKit takes seconds for its own first frames, with no swap
    // (6.9 s one time, then 0.2 to 0.7 s in the next browsers): the runs begin when two frames in a row are quick.
    const open = performance.now();
    for (let quick = 0; quick < 2;) { const from = performance.now(); await frame(); quick = performance.now() - from < 50 ? quick + 1 : 0; }
    const first = performance.now() - open, times: number[] = [];
    for (let i = 0; i < runs; i++) {
      const all = [...document.querySelectorAll<HTMLElement>('#themes [value]')], off = all[(all.findIndex(e => e.ariaChecked === 'true') + 1) % all.length];
      const from = performance.now();
      off.click();
      await frame();
      times.push(performance.now() - from);
      await new Promise(done => setTimeout(done, 60));
    }
    return { first, times };
  }, runs);
  await load();
  if (browserName === 'chromium') await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const cold = (await measure(LOOKS.length)).times;
  await load();
  // a proof, by hand only: SWAP_PLANT=<rounds> makes rlx slower by a fixed work, SWAP_RATE=<rate> makes the machine slower
  const { SWAP_PLANT, SWAP_RATE } = process.env;
  if (SWAP_RATE && browserName === 'chromium') await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +SWAP_RATE });
  if (SWAP_PLANT) await page.evaluate(n => document.querySelector('#themes [value="rlx"]')!.addEventListener('click', () => { let x = 1; for (let i = 0; i < n; i++) x = Math.sin(x + i); (window as any).planted = x; }), +SWAP_PLANT);
  const before = await fixedWork(page), { first, times } = await measure(RUNS), after = await fixedWork(page);
  const work = (before + after) / 2, { by, tooSlow, slow } = judge(times, work, browserName === 'chromium' ? NORMAL : null);
  const each = LOOKS.map(look => { const own = times.filter((_, i) => LOOKS[(i + 1) % LOOKS.length] === look).sort((a, b) => a - b); return `${look} ${own[3].toFixed(0)}/${own[6].toFixed(0)}${by > 1 ? ` (${(own[3] / by).toFixed(0)}/${(own[6] / by).toFixed(0)})` : ''}`; }).join(', ');
  const sorted = [...times].sort((a, b) => a - b), said = `swap, tap to frame: median ${sorted[RUNS >> 1].toFixed(0)} ms, worst ${sorted.at(-1)!.toFixed(0)} ms, ${RUNS} runs, ${info.project.name}; the runner: fixed work ${before.toFixed(1)} and ${after.toFixed(1)} ms, normal ${NORMAL}, so ${by.toFixed(2)}x slower, corrected worst ${(sorted.at(-1)! / by).toFixed(0)} ms (in brackets for each look); the page's first frames, before the runs: ${first.toFixed(0)} ms; the round in the cold browser: ${cold.map(t => t.toFixed(0)).join(' ')}; to each look, median/worst: ${each}; all, the first is to ram: ${times.map(t => t.toFixed(0)).join(" ")}`;
  console.log(said);
  // the next build puts it in ui/gallery/records.json, and the page shows it from there
  if (browserName === 'chromium' && !SWAP_PLANT && !SWAP_RATE) writeFileSync(new URL('../gallery/out/swap.json', import.meta.url), JSON.stringify({ date: new Date().toISOString().slice(0, 10), cpu: 6, width: 390, runs: RUNS, looks: LOOKS.length, median: Math.round(sorted[RUNS >> 1]), worst: Math.round(sorted.at(-1)!), limit: LIMIT }));
  expect(tooSlow, `runner too slow to judge: ${by.toFixed(2)}x, the most is ${CAP}x. ${said}`).toBe(false);
  expect(slow, said).toEqual([]);
});

test('a slow runner is corrected up to the cap, a quick one never, and a slow look stays slow', () => {
  expect(judge([199, 201], 50, 50)).toEqual({ by: 1, tooSlow: false, slow: [201] });
  expect(judge([199, 201], 25, 50).slow).toEqual([201]); // no gift to hide behind, and no harder limit
  expect(judge([250], 65, 50)).toMatchObject({ by: 1.3, tooSlow: false, slow: [] });
  expect(judge([320], 65, 50).slow.length).toBe(1);
  expect(judge([100], 76, 50).tooSlow).toBe(true);
});

test('the copy that is drawn out of sight goes away, and nobody reaches it', async ({ page }) => {
  await page.addInitScript(() => { const was = Element.prototype.attachShadow; Element.prototype.attachShadow = function (init) { (window as any).copy = [this, init.mode]; return was.call(this, init); }; });
  await page.goto(`${FILE}?theme=esc`);
  await expect.poll(() => page.evaluate(() => (window as any).copy?.[0].isConnected)).toBe(false);
  expect(await page.evaluate(() => { const [el, mode] = (window as any).copy; return [el.inert, el.ariaHidden, mode]; })).toEqual([true, 'true', 'closed']);
});

test('the swap changes three sheets together', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc`);
  const look = () => page.locator('#grid').evaluate(host => [host.shadowRoot!.adoptedStyleSheets.length, getComputedStyle(host.shadowRoot!.querySelector('[data-el="button"]')!).borderRadius]);
  // the fourth sheet is the cut: it is there until the first frame of the new look is on the screen
  await expect.poll(look).toEqual([3, '99px']);
  await theme(page, 'ram').click();
  await expect.poll(look).toEqual([3, '0px']);
});

test('value, a pressed button and the focus stay, on the same nodes', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc&mode=dark`);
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
    await page.goto(`${FILE}?theme=esc&mode=light`);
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

for (const way of ['moveBefore', 'insertBefore (the Safari path)']) {
  test(`the state of each other part stays, on the same nodes: ${way}`, async ({ page }) => {
    if (way !== 'moveBefore') await page.addInitScript(() => { delete (Element.prototype as any).moveBefore; });
    await page.goto(`${FILE}?theme=esc`);
    await page.getByRole('radio', { name: 'High' }).click();
    await page.getByRole('button', { name: 'Wind' }).click();
    await page.getByRole('switch', { name: 'Motion' }).click();
    await page.getByRole('tab', { name: 'Week' }).click();
    await page.locator('summary').nth(1).click();
    await page.getByRole('button', { name: 'Page after' }).click();
    await page.getByRole('textbox', { name: 'Day' }).fill('99');
    await page.getByRole('button', { name: 'Save' }).click();
    await page.locator('#grid').evaluate(host => { (window as any).was = [...host.shadowRoot!.querySelectorAll('[data-el]')]; });
    for (const look of [...LOOKS.slice(1), ...LOOKS]) {
      await swapTo(page, look);
      await expect(page.getByRole('radio', { name: 'High' })).toBeChecked();
      await expect(page.getByRole('button', { name: 'Wind' })).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByRole('switch', { name: 'Motion' })).toBeChecked();
      await expect(page.getByRole('tabpanel', { name: 'Week' })).toBeVisible();
      expect(await page.locator('details').evaluateAll(all => all.map(e => (e as HTMLDetailsElement).open))).toEqual([false, true]);
      await expect(page.locator('[data-part="pager"] output')).toHaveText('3 of 5');
      await expect(page.getByRole('textbox', { name: 'Day' })).toHaveValue('99');
      await expect(page.getByRole('textbox', { name: 'Day' })).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('[data-el="note"]')).toBeVisible();
      await expect(page.locator('#saved')).toContainText('Saved to Friday');
    }
    expect(await page.locator('#grid').evaluate(host => { const is = new Set(host.shadowRoot!.querySelectorAll('[data-el]')), was = (window as any).was; return was.length === is.size && was.every((e: Element) => is.has(e)); })).toBe(true);
  });
}

test('a page rule does not reach the grid', async ({ page }) => {
  await page.goto(`${FILE}?theme=ram&mode=light`);
  const paint = () => page.locator('#grid').evaluate(host => [...host.shadowRoot!.querySelectorAll('button, label, input, output, h2, h3, p, li, summary')].map(el => { const s = getComputedStyle(el); return [s.color, s.outline, s.font, s.letterSpacing, s.padding].join(); }));
  const before = await paint();
  // no rule that makes the board narrower: a look takes the size of its words from its tile
  await page.addStyleTag({ content: 'label, button { color: red !important; padding: 40px } input { outline: 9px solid red !important } * { letter-spacing: 9px; text-transform: lowercase }' });
  expect(await paint()).toEqual(before);
});

test('a second mount is refused, also from another copy of the library', async ({ page }) => {
  await page.goto(FILE);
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
  await page.goto(`${FILE}?theme=nobody&mode=grey`);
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
    await page.goto(FILE);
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
  await page.goto(FILE);
  await page.keyboard.press('2');
  expect(now(page)).toBe('ram');
  await page.keyboard.press('0');
  expect(now(page)).toBe('ram');
  const day = page.getByRole('textbox', { name: 'Day' });
  await day.fill('');
  await page.keyboard.press('1');
  expect(now(page)).toBe('ram');
  await expect(day).toHaveValue('1');
  await page.getByRole('slider', { name: 'Background' }).focus();
  await page.keyboard.press('1');
  expect(now(page)).toBe('esc');
});

test('the switches: one tab stop, arrow keys, then the mode, then the grid', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Tab reaches buttons in Safari only with a system setting');
  await page.goto(`${FILE}?theme=esc&mode=light`);
  await page.keyboard.press('Tab');
  await expect(theme(page, 'esc')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  expect(now(page)).toBe('ram');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.locator('#grid')).toHaveAttribute('data-mode', 'dark');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Start' })).toBeFocused();
});

test('what an app does not have is marked in its cell', async ({ page }) => {
  expect(drawnNew('esc')).toEqual({ modes: ['light'], parts: ['switch', 'pager', 'field', 'row', 'toast'] });
  for (const look of LOOKS) for (const mode of MODES) {
    await page.goto(`${FILE}?theme=${look}&mode=${mode}`);
    const marks = await page.locator('.cap').evaluateAll(all => all.map(e => [e.firstChild!.textContent, e.querySelector('span')!.textContent]));
    expect(marks.length).toBe(12);
    for (const [part, mark] of marks) expect(mark, `${look} ${mode} ${part}`).toBe(drawnNew(look).parts.includes(part!.toLowerCase()) ? 'new for the gallery' : drawnNew(look).modes.includes(mode) ? `${mode} is new` : '');
  }
});

test('the tile of the toast answers when its note opens, in each look', async ({ page }) => {
  for (const look of LOOKS) {
    await page.goto(`${FILE}?theme=${look}`);
    await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
    // all but the button, which has a hover and a focus of its own
    const paint = () => page.locator('[data-cell="toast"]').evaluate(cell => [...cell.querySelectorAll('*:not([data-el="toast"], [data-el="toast"] *, [data-el="opener"])')].map(el => ['', '::before', '::after'].map(p => { const s = getComputedStyle(el, p || null); return [s.fill, s.stroke, s.backgroundColor, s.borderColor, s.opacity, s.transform, s.translate, s.rotate, s.scale, s.left].join(); }).join()).join());
    const rest = await paint();
    await page.locator('[data-toasts]').evaluate((el: HTMLElement) => el.click());
    await expect(page.locator('[data-el="note"]')).toBeVisible();
    await expect.poll(paint, { message: look }).not.toBe(rest);
  }
});

test('reduced motion: no slide, no spring, no fade of the palette', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const look of LOOKS) {
    await page.goto(`${FILE}?theme=${look}&mode=light`);
    for (const el of await page.locator('#grid :is([data-el="item"], [data-el="switch"], [data-el="tab"], summary, [data-toasts]):not([disabled])').all()) await el.click();
    await page.locator('[data-opens]').click();
    const moving = await page.locator('#grid').evaluate(host => host.shadowRoot!.getAnimations().map(a => (a as CSSTransition).transitionProperty).filter(p => !['opacity', 'display', 'overlay'].includes(p)));
    expect(moving, look).toEqual([]);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Dark' }).click();
    expect(await page.evaluate(() => document.getAnimations().map(a => (a as CSSTransition).transitionProperty).filter(p => !['opacity', 'display', 'overlay'].includes(p))), look).toEqual([]);
  }
});
