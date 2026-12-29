// Progress and waiting on the bare markup: what one sees, and what a screen reader hears of it.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open } from './desk-page';

/** window.heard: each line that comes into a live region that was there before, as a screen reader says it: the whole region, and only its words that show. */
const EAR = `window.heard = []; const was = new Map(), born = new Map(), wordsOf = e => [...e.children].filter(c => !c.hidden).map(c => c.textContent.trim()).join(' ');
  const hear = () => { for (const e of root.querySelectorAll('[role="status"]')) { const now = wordsOf(e); if (!born.has(e)) { born.set(e, performance.now()); was.set(e, now); continue; } if (now !== was.get(e)) { was.set(e, now); if (now) heard.push(e.closest('[aria-busy="true"]') ? 'busy: ' + now : now); } } };
  new MutationObserver(hear).observe(root, { subtree: true, childList: true, characterData: true, attributes: true }); hear();`;
const heard = (page: Page) => page.evaluate(() => (window as any).heard as string[]);
const is = (page: Page, state: string, of = '#part') => page.evaluate(([of, state]) => { const e = (window as any).one(of); if (state) e.dataset.is = state; else e.removeAttribute('data-is'); }, [of, state]);
const line = (page: Page, name: string) => page.locator(`#part [data-el="${name}"]`);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const LINES = (what: string) => `<p data-el="said"><span data-el="start" hidden>${what} begins</span><span data-el="done" hidden>${what} is there</span><span data-el="failed" hidden>${what} failed</span></p>`;
const BAR = `<div data-part="progress" data-el="progress" id="part"><label data-el="label">Files</label><span data-el="value">0 of 12</span><progress data-el="bar" max="12" value="0"></progress>${LINES('Job')}</div>`;
const WAIT = (more = '') => `<div data-part="waiting" data-el="waiting" id="part"${more}><span data-el="sign" aria-hidden="true" hidden>…</span>${LINES('List')}</div>`;
const step = (page: Page, n: number) => page.evaluate(n => { const one = (window as any).one; one('#part [data-el="bar"]').value = n; one('#part [data-el="value"]').textContent = `${n} of 12`; }, n);

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('progress: the start and the end are heard, and no step between; the bar has its name and the words of the app', async ({ page }) => {
    await open(page, BAR, { shadow, app: EAR }); await page.waitForTimeout(200); expect(await heard(page)).toEqual([]);
    const bar = page.getByRole('progressbar', { name: 'Files' }); await expect(bar).toHaveCount(1); await expect(bar).toHaveAttribute('aria-valuetext', '0 of 12');
    await is(page, 'work'); await expect(line(page, 'start')).toBeVisible();
    for (let n = 1; n <= 12; n++) await step(page, n);
    await expect(bar).toHaveAttribute('aria-valuetext', '12 of 12'); await page.waitForTimeout(200);
    // a full bar is not the end: the app says it
    expect(await heard(page)).toEqual(['Job begins']);
    await is(page, 'done'); await expect(line(page, 'done')).toBeVisible(); await expect(line(page, 'start')).toBeHidden(); expect(await heard(page)).toEqual(['Job begins', 'Job is there']);
  });
  test('waiting: after a second the sign and the words; the end is heard and not seen; what loads is busy from the first moment', async ({ page }) => {
    await open(page, `${WAIT(' data-region="list"')}<ul id="list" aria-label="List"></ul>`, { shadow, app: EAR }); await page.waitForTimeout(150); await page.clock.install(); await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 1000); // or the clock of the machine goes on beside it, and on a busy one the 900 ms are a second
    const list = page.locator('#list'), sign = line(page, 'sign');
    await is(page, 'work'); await expect(list).toHaveAttribute('aria-busy', 'true'); await page.clock.runFor(900); await expect(sign).toBeHidden(); await expect(line(page, 'start')).toBeHidden();
    // what an app writes in the time of the wait does not begin it anew
    await page.evaluate(() => (window as any).one('#part [data-el="start"]').append(' now')); await page.clock.runFor(150);
    expect(await sign.isVisible()).toBe(true); expect(await line(page, 'start').isVisible()).toBe(true); // both now, and not a second later
    expect(await heard(page)).toEqual(['List begins now']);
    await is(page, 'done'); await expect(sign).toBeHidden(); await expect(list).not.toHaveAttribute('aria-busy'); expect(await heard(page)).toEqual(['List begins now', 'List is there']);
    expect(await line(page, 'done').evaluate(e => [e.getBoundingClientRect().width, e.getBoundingClientRect().height, getComputedStyle(e).clipPath])).toEqual([1, 1, 'inset(50%)']);
  });
});
test('waiting: a short one shows nothing, and its end is heard; a second one is heard again', async ({ page }) => {
  await open(page, WAIT(), { app: EAR }); await page.waitForTimeout(150); await page.clock.install();
  for (let i = 0; i < 2; i++) { await is(page, 'work'); await page.clock.runFor(400); await is(page, 'done'); await page.clock.runFor(1500); }
  await expect(line(page, 'sign')).toBeHidden(); expect(await heard(page)).toEqual(['List is there', 'List is there']);
});
test('a bad end is heard and seen, with no sign; to begin again takes it away', async ({ page }) => {
  await open(page, WAIT(' data-after="0"'), { app: EAR }); await page.waitForTimeout(150);
  await is(page, 'work'); await expect(line(page, 'sign')).toBeVisible(); await is(page, 'failed'); await expect(line(page, 'failed')).toBeVisible(); await expect(line(page, 'sign')).toBeHidden();
  await is(page, 'work'); await expect(line(page, 'failed')).toBeHidden(); await is(page, ''); await expect(line(page, 'sign')).toBeHidden(); await expect(line(page, 'start')).toBeHidden();
  expect(await heard(page)).toEqual(['List begins', 'List failed', 'List begins']);
});
test('progress with no known end: done is a full bar; failed stays where it is', async ({ page }) => {
  await open(page, BAR.replace(' value="0"', '')); const bar = page.locator('progress'), at = () => bar.evaluate((e: HTMLProgressElement) => e.position);
  await is(page, 'work'); expect(await at()).toBe(-1); await is(page, 'failed'); await expect(line(page, 'failed')).toBeVisible(); expect(await at()).toBe(-1);
  await is(page, 'done'); await expect.poll(at).toBe(1);
  await step(page, 4); await is(page, 'failed'); await expect(line(page, 'failed')).toBeVisible(); expect(await at()).toBeCloseTo(4 / 12);
  await page.evaluate(() => { (window as any).one('#part [data-el="value"]').textContent = ''; }); await expect(bar).not.toHaveAttribute('aria-valuetext');
});
test('a part that comes with its work under way: its region is there first, and then its words come', async ({ page }) => {
  await open(page, '<main id="main"></main>', { app: EAR });
  await page.evaluate(html => { (window as any).one('#main').innerHTML = html; }, BAR.replace('id="part"', 'id="part" data-is="work"'));
  // a count that the app writes at once does not bring the words before their time
  await step(page, 1); expect(await page.evaluate(() => (window as any).one('[data-el="start"]').hidden)).toBe(true); await expect(line(page, 'start')).toBeVisible(); expect(await heard(page)).toEqual(['Job begins']);
});
test('words that are in the page from the start stay as they are and are not said', async ({ page }) => {
  for (const part of ['progress', 'waiting']) {
    const html = bare(part), shape = () => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el]')].map((e: any) => `${e.dataset.el} ${e.hidden}`));
    await open(page, html, { script: false }); const before = await page.evaluate(() => [...document.querySelectorAll('[data-el]')].map((e: any) => `${e.dataset.el} ${e.hidden}`));
    await open(page, html, { app: EAR }); expect(await shape(), `${part}, at once`).toEqual(before); await page.waitForTimeout(1300); expect(await shape(), part).toEqual(before); expect(await heard(page)).toEqual([]);
  }
});
test('what was busy is let go: another region, a wait that is taken back; a busy word of the app stays', async ({ page }) => {
  await open(page, `${WAIT(' data-region="a"')}<div id="a"></div><div id="b"></div><div id="c" aria-busy="true"></div>`);
  const busy = () => page.evaluate(() => ['a', 'b', 'c'].filter(id => document.getElementById(id)!.ariaBusy === 'true').join(''));
  await is(page, 'work'); await expect.poll(busy).toBe('ac');
  await page.evaluate(() => { const w = window as any; w.one('#part').dataset.region = 'b'; w.sync(w.one('#part')); }); expect(await busy()).toBe('bc');
  await is(page, ''); await expect.poll(busy).toBe('c');
});
test('a part that a framework takes out or draws again lets go of what loaded; two parts of one region wait for each other', async ({ page }) => {
  await open(page, `<div id="box">${WAIT(' data-region="a"')}</div>${WAIT(' data-region="a"').replace('id="part"', 'id="other"')}<div id="a"></div>`, { app: EAR }); await page.waitForTimeout(150);
  const busy = () => page.evaluate(() => document.getElementById('a')!.ariaBusy === 'true');
  await is(page, 'work'); await is(page, 'work', '#other'); await expect.poll(busy).toBe(true);
  await is(page, 'done'); await page.waitForTimeout(50); expect(await busy()).toBe(true); await is(page, 'done', '#other'); await expect.poll(busy).toBe(false);
  await is(page, 'work'); await expect.poll(busy).toBe(true); await page.evaluate(html => { document.getElementById('box')!.innerHTML = html; }, WAIT(' data-region="a" data-is="done"')); await expect.poll(busy).toBe(false); await expect.poll(async () => (await heard(page)).at(-1)).toBe('List is there');
  await is(page, 'work'); await expect.poll(busy).toBe(true); await page.evaluate(() => document.getElementById('part')!.remove()); await expect.poll(busy).toBe(false);
});
test('progress with no known end: a second run has no known end again; a value of the app stays, and so do its own words for the value', async ({ page }) => {
  await open(page, BAR.replace(' value="0"', '').replace('<span data-el="value">0 of 12</span>', '').replace('data-el="bar"', 'data-el="bar" aria-valuetext="half"')); const bar = page.locator('progress'), at = () => bar.evaluate((e: HTMLProgressElement) => e.position);
  for (let i = 0; i < 2; i++) { await is(page, 'work'); await expect.poll(at).toBe(-1); await is(page, 'done'); await expect.poll(at).toBe(1); }
  await bar.evaluate((e: HTMLProgressElement) => { e.value = 6; }); await is(page, 'work'); await expect(line(page, 'start')).toBeVisible(); expect(await at()).toBe(.5); await expect(bar).toHaveAttribute('aria-valuetext', 'half');
});
test('a wait that is over before its words are due stays silent, and the focus stays on the button', async ({ page }) => {
  await open(page, `<button type="button" id="go">Load</button>${WAIT()}`, { app: `${EAR} one('#go').onclick = () => { one('#part').dataset.is = 'work'; };` }); await page.waitForTimeout(150); await page.clock.install();
  await page.locator('#go').focus(); await page.keyboard.press('Enter'); await page.clock.runFor(500); await is(page, ''); await page.clock.runFor(3000); expect(await heard(page)).toEqual([]); await expect(page.locator('#go')).toBeFocused();
});
test('data-controlled: the app draws it', async ({ page }) => {
  await open(page, BAR.replace('data-part', 'data-controlled data-part') + WAIT(' data-controlled data-region="r"').replaceAll('id="part"', 'id="other"') + '<div id="r"></div>');
  await is(page, 'done'); await is(page, 'work', '#other'); await page.waitForTimeout(1200);
  // the app takes over in the second before the words
  await page.evaluate(html => { document.getElementById('r')!.innerHTML = html; }, WAIT().replace('id="part"', 'id="late"')); await page.waitForTimeout(150); await page.evaluate(() => { const e = document.getElementById('late')!; e.dataset.is = 'work'; setTimeout(() => { e.dataset.controlled = ''; e.querySelector('[role]')!.removeAttribute('role'); }, 50); }); await page.waitForTimeout(1200);
  expect(await page.evaluate(() => [...document.querySelectorAll('[data-el="said"] > :not([hidden]), [data-el="sign"]:not([hidden]), [aria-busy], [role="status"]')].length)).toBe(0); expect(await page.locator('progress').evaluate((e: HTMLProgressElement) => e.value)).toBe(0);
});
test('axe finds nothing, in each state of both parts', async ({ page }) => {
  await open(page, `<main><h1>Page</h1>${bare('progress')}${bare('waiting')}</main>`);
  for (const state of ['work', 'done', 'failed']) {
    await page.evaluate(state => { for (const e of document.querySelectorAll<HTMLElement>('[data-part]')) e.dataset.is = state; }, state);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${state}: ${v.id}`)).toEqual([]);
  }
});
test('progress gives its share as a number, --at: from the bar alone, from words, with another max, at the end; with no known end there is none', async ({ page }) => {
  await open(page, BAR); const part = page.locator('#part'), at = () => part.evaluate(e => (e as HTMLElement).style.getPropertyValue('--at')), bar = (code: string) => page.locator('progress').evaluate((e, code) => new Function('bar', code)(e), code);
  expect(await at()).toBe('0'); await bar('bar.value = 3'); await expect.poll(at).toBe('0.25'); await bar('bar.max = 6'); await expect.poll(at).toBe('0.5'); await bar("bar.removeAttribute('value')"); await expect.poll(at).toBe('initial'); await part.evaluate(e => { (e as HTMLElement).dataset.is = 'done'; }); await expect.poll(at).toBe('1');
  // the element is another one: it is looked at too
  await part.evaluate(e => { const old = e.querySelector('progress')!, now = old.cloneNode() as HTMLProgressElement; now.value = 3; old.replaceWith(now); (e as HTMLElement).dataset.is = 'work'; }); await expect.poll(at).toBe('0.5'); await bar('bar.value = 1.5'); await expect.poll(at).toBe('0.25');
  await page.unrouteAll(); await open(page, BAR.replace('id="part"', 'id="part" data-controlled')); await bar('bar.value = 3'); await page.waitForTimeout(30); expect(await at()).toBe('');
  // a part that is the app's from now on; and an --at of what stands round it does not come down
  await page.unrouteAll(); await open(page, `<div style="--at: 40">${BAR}</div>`); await bar("bar.removeAttribute('value')"); await expect.poll(() => part.evaluate(e => getComputedStyle(e).getPropertyValue('--at'))).toBe(''); await part.evaluate(e => { e.setAttribute('data-controlled', ''); (e as HTMLElement).style.setProperty('--at', '0.99'); }); await bar('bar.value = 3'); await page.waitForTimeout(30); expect(await at()).toBe('0.99');
});
