// A plan on the bare markup: the bars have the days of the list and no others, a bar goes to other days by key, by button, by mouse and by finger, and what the app hears and what the list says afterwards are the same.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const PART = bare('plan'), CSS = '#host { width: 358px } button { min-width: 44px; min-height: 44px } [data-el="bar"] { border: 0; min-height: 60px } [data-el="way"] { min-height: 24px } [data-el="way"]::before { top: 0; height: 16px; background: #000 } [data-el="plot"] { padding-block: 28px 24px }', wide = `${CSS} #host { width: 900px }`;
const DAY = 864e5, dayOf = (text: string) => Date.parse(`${text}T00:00Z`) / DAY;
let broken: string[] = [];
test.beforeEach(({ page }) => { broken = []; page.on('pageerror', e => broken.push(e.message)); });
test.afterEach(() => { expect(broken, 'nothing throws').toEqual([]); });
/** The plan with another list: [value, first day, last day or none, more attributes]. */
const plan = (rows: [string, string, string?, string?][], html = PART) => html.replace(/(<ul data-el="list"[^>]*>).*?(<\/ul>)/s, (_, a, b) => `${a}${rows.map(([value, from, to, more = '']) => `<li data-el="item" data-value="${value}" data-from="${from}"${to ? ` data-to="${to}"` : ''} ${more}><b data-el="name">${value}</b> <span data-el="days">?</span></li>`).join('')}${b}`);
const bar = (page: Page, name: string) => page.locator('[data-el="bar"]').filter({ has: page.locator('[data-el="of"]', { hasText: name }) }), tool = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const list = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="item"]')].map((li: any) => [li.dataset.value, li.dataset.from, li.dataset.to ?? null, li.querySelector('[data-el="days"]').textContent]));
const item = async (page: Page, value: string) => (await list(page)).find(([v]) => v === value)!.slice(1);
const now = (page: Page) => page.evaluate(() => ['what', 'when', 'long', 'more'].map(n => (window as any).one(`[data-el="${n}"]`).textContent));
const heard = (page: Page) => page.locator('[data-el="told"]');
/** From the picture back to days, by the place of the bar between two lines of the scale: the two are drawn from the axis in two ways. */
const drawn = (page: Page) => page.evaluate(() => {
  const w = window as any, all = (s: string) => [...w.root.querySelectorAll(s)] as HTMLElement[], rtl = getComputedStyle(w.one('[data-part="plan"]')).direction === 'rtl', x = (e: Element, end = false) => { const r = e.getBoundingClientRect(); return rtl ? -(end ? r.left : r.right) : end ? r.right : r.left; };
  const ticks = all('[data-el="tick"]').map(t => ({ at: x(t), words: t.textContent! })), year = 2026, named = ticks.filter(t => /\d/.test(t.words)), day = (words: string) => Date.parse(`${words} ${year} UTC`) / 864e5, [a, b] = [named[0], named.at(-1)!], per = (day(b.words) - day(a.words)) / (b.at - a.at);
  return all('[data-el="bar"]').map(e => {
    const way = e.querySelector('[data-el="way"]')!, box = way.getBoundingClientRect(), s = getComputedStyle(way, '::before'), start = parseFloat(s.insetInlineStart), from = (rtl ? -box.right : box.left) + start, to = from + parseFloat(s.width), round = (at: number) => Math.round((day(a.words) + (at - a.at) * per) * 10) / 10;
    return [e.querySelector('[data-el="of"]')!.textContent, round(from), round(to)];
  });
});
/** A mouse that drags from the middle of a bar, or from its end, by so many days. */
async function drag(page: Page, name: string, days: number, { end = false, up = true } = {}) {
  const at = await bar(page, name).evaluate((e, end) => { const way = e.querySelector('[data-el="way"]') as HTMLElement, r = way.getBoundingClientRect(), v = (n: string) => +way.style.getPropertyValue(n), rtl = getComputedStyle(e).direction === 'rtl', part = end ? v('--to') : (v('--from') + v('--to')) / 2, axis = (globalThis as any).root.querySelectorAll('[data-el="tick"]').length; return { x: rtl ? r.right - part * r.width : r.left + part * r.width, y: r.top + 8, wide: r.width * (rtl ? -1 : 1), axis }; }, end);
  const day = at.wide / 14; // the plan of the markup, of two weeks
  await page.mouse.move(at.x, at.y); await page.mouse.down(); await page.mouse.move(at.x + day * days / 2, at.y, { steps: 3 }); await page.mouse.move(at.x + day * days, at.y, { steps: 3 });
  if (up) await page.mouse.up();
}

for (const [name, opts] of [['a phone', { css: CSS }], ['a wide page', { css: wide }], ['a shadow root', { css: CSS, shadow: true }], ['right to left', { css: wide, dir: 'rtl' }]] as const) test(`the bars have the days of the list: ${name}`, async ({ page }) => {
  await open(page, PART, opts);
  // the last day is in it: a bar goes to the beginning of the day after. The market day is a point in the middle of its day
  expect((await drawn(page)).map(([n, from, to]) => [n, from, n === 'Market day' ? from : to])).toEqual([['Order the clay', dayOf('2026-01-05'), dayOf('2026-01-07')], ['Repair the kiln', dayOf('2026-01-05'), dayOf('2026-01-08')], ['Make 40 bowls', dayOf('2026-01-08'), dayOf('2026-01-14')], ['Fire the bowls', dayOf('2026-01-14'), dayOf('2026-01-16')], ['Market day', dayOf('2026-01-17') + .5, dayOf('2026-01-17') + .5]]);
  expect((await list(page)).map(r => r[3])).toEqual(['January 5 – 6', 'January 5 – 7', 'January 8 – 13', 'January 14 – 15', 'January 17']);
  // the line of today is in the middle of its day
  const today = await page.evaluate(() => +(window as any).one('[data-el="today"]').style.getPropertyValue('--at') * 14); expect(today).toBeCloseTo(3.5, 2);
  await expect(page.locator('[data-el="today"]')).toHaveText('Today');
  // what goes on now is read first: the clay is done and the kiln should be
  expect(await now(page)).toEqual(['Make 40 bowls', 'January 8 – 13', '6 days', 'Potter']);
});

test('all by key: the arrows go from bar to bar, Enter takes one, the arrows move it, Escape brings it back', async ({ page }) => {
  await open(page, PART, { css: CSS });
  await page.keyboard.press('Tab'); await expect(bar(page, 'Make 40 bowls')).toBeFocused(); // one stop, where the work goes on
  await page.keyboard.press('ArrowDown'); await expect(bar(page, 'Fire the bowls')).toBeFocused(); expect(await now(page)).toEqual(['Fire the bowls', 'January 14 – 15', '2 days', 'Kiln team']);
  await page.keyboard.press('End'); await expect(bar(page, 'Market day')).toBeFocused(); await page.keyboard.press('ArrowDown'); await expect(bar(page, 'Market day')).toBeFocused();
  await page.keyboard.press('Home'); await expect(bar(page, 'Order the clay')).toBeFocused(); await page.keyboard.press('ArrowUp'); await expect(bar(page, 'Order the clay')).toBeFocused();
  // an arrow to the side does nothing to a bar that is not in the hand: a person who only looks round changes no plan
  await page.keyboard.press('ArrowRight'); expect(await item(page, 'clay')).toEqual(['2026-01-05', '2026-01-06', 'January 5 – 6']);
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter'); await expect(bar(page, 'Fire the bowls')).toHaveAttribute('aria-pressed', 'true'); await expect(heard(page)).toHaveText('Fire the bowls is in your hand. January 14 – 15, 2 days');
  await page.keyboard.press('ArrowRight'); await expect(heard(page)).toHaveText('January 15 – 16, 2 days');
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await expect(heard(page)).toHaveText('January 13 – 14, 2 days');
  await page.keyboard.press('Shift+ArrowRight'); await expect(heard(page)).toHaveText('January 13 – 15, 3 days');
  await page.keyboard.press('PageDown'); await expect(heard(page)).toHaveText('January 20 – 22, 3 days');
  await page.keyboard.press('PageUp'); await page.keyboard.press('ArrowDown'); await expect(bar(page, 'Fire the bowls')).toBeFocused(); // the hand is full
  expect(await told(page)).toEqual([]); expect(await item(page, 'fire')).toEqual(['2026-01-14', '2026-01-15', 'January 14 – 15']); // only when it is put down
  await page.keyboard.press('Enter');
  expect(await told(page)).toEqual([{ of: 'plan', value: 'fire', from: '2026-01-13', to: '2026-01-15', was: { from: '2026-01-14', to: '2026-01-15' }, by: 'key' }]);
  expect(await item(page, 'fire')).toEqual(['2026-01-13', '2026-01-15', 'January 13 – 15']);
  await expect(heard(page)).toHaveText('Fire the bowls is January 13 – 15 now, 3 days. It was January 14 – 15'); await expect(bar(page, 'Fire the bowls')).toHaveAttribute('aria-pressed', 'false'); await expect(bar(page, 'Fire the bowls')).toBeFocused();
  // Space takes it too, and Escape brings it back and tells the app nothing
  await page.keyboard.press('Space'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Escape');
  await expect(heard(page)).toHaveText('Fire the bowls stays January 13 – 15'); expect(await told(page)).toEqual([]); expect((await drawn(page))[3]).toEqual(['Fire the bowls', dayOf('2026-01-13'), dayOf('2026-01-16')]);
  // Tab out of the plan and its buttons puts it down where one sees it
  await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight');
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab'); // the six buttons
  await expect(tool(page, 'Cancel')).toBeFocused(); expect(await told(page)).toEqual([]);
  await page.keyboard.press('Enter'); await expect(bar(page, 'Fire the bowls')).toBeFocused(); expect(await told(page)).toEqual([]); // the button is gone, and the focus is not lost
});

test('a key that is held takes it one time, and a key with Ctrl is of the browser', async ({ page }) => {
  await open(page, PART, { css: CSS }); await bar(page, 'Make 40 bowls').focus();
  for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter');
  await expect(bar(page, 'Make 40 bowls')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Control+ArrowRight'); await page.keyboard.press('Alt+ArrowRight'); expect((await now(page))[1]).toBe('January 8 – 13');
});

test('Escape goes on to a dialog round it when nothing is in the hand', async ({ page }) => {
  await open(page, `<dialog id="d">${PART}</dialog><button id="o">Open</button>`, { css: CSS, app: "root.getElementById('o').onclick = () => root.getElementById('d').showModal();" });
  await page.locator('#o').click(); const box = page.locator('#d');
  await bar(page, 'Make 40 bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Escape');
  await expect(box).toBeVisible(); await expect(bar(page, 'Make 40 bowls')).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Escape'); await expect(box).toBeHidden();
});

test('six buttons do all that a drag does, with one press each', async ({ page }) => {
  await open(page, PART, { css: CSS });
  await expect(page.locator('[data-el="tools"]')).toBeHidden();
  await bar(page, 'Make 40 bowls').click(); await expect(page.locator('[data-el="tools"]')).toBeVisible();
  await tool(page, 'A day later').click(); await tool(page, 'A day later').click(); await tool(page, 'A day earlier').click(); expect((await now(page)).slice(1, 3)).toEqual(['January 9 – 14', '6 days']);
  await tool(page, 'A day longer').click(); await tool(page, 'A day longer').click(); await tool(page, 'A day shorter').click(); expect((await now(page)).slice(1, 3)).toEqual(['January 9 – 15', '7 days']);
  await tool(page, 'Done').click();
  expect(await told(page)).toEqual([{ of: 'plan', value: 'bowls', from: '2026-01-09', to: '2026-01-15', was: { from: '2026-01-08', to: '2026-01-13' }, by: 'button' }]);
  await expect(page.locator('[data-el="tools"]')).toBeHidden(); await expect(bar(page, 'Make 40 bowls')).toBeFocused(); // the button is gone, and the focus is not lost
  await bar(page, 'Make 40 bowls').click(); await tool(page, 'A day later').click(); await tool(page, 'Cancel').click();
  expect(await told(page)).toEqual([]); expect((await now(page))[1]).toBe('January 9 – 15');
  // one day is the shortest, and the button says so
  await bar(page, 'Fire the bowls').click(); await tool(page, 'A day shorter').click(); expect((await now(page)).slice(1, 3)).toEqual(['January 14', '1 day']);
  await expect(tool(page, 'A day shorter')).toHaveAttribute('aria-disabled', 'true'); await tool(page, 'A day shorter').click({ force: true }); expect((await now(page))[1]).toBe('January 14');
  await bar(page, 'Fire the bowls').focus(); await page.keyboard.press('Shift+ArrowLeft'); expect((await now(page))[1]).toBe('January 14');
  // a press on the bar puts it down too, and one on another bar puts down this one and takes that one
  await bar(page, 'Order the clay').click(); expect((await told(page)).map(t => [t.value, t.from, t.to])).toEqual([['fire', '2026-01-14', '2026-01-14']]); await expect(bar(page, 'Order the clay')).toHaveAttribute('aria-pressed', 'true');
  await bar(page, 'Order the clay').click(); expect(await told(page)).toEqual([]); await expect(bar(page, 'Order the clay')).toHaveAttribute('aria-pressed', 'false');
});

for (const [name, opts] of [['', { css: wide }], [', right to left', { css: wide, dir: 'rtl' }], [', in a shadow root', { css: wide, shadow: true }]] as const) test(`a mouse drags a bar, and its end${name}`, async ({ page }) => {
  await open(page, PART, opts);
  await drag(page, 'Fire the bowls', 2); expect((await told(page)).map(t => [t.value, t.from, t.to, t.by])).toEqual([['fire', '2026-01-16', '2026-01-17', 'mouse']]);
  expect(await item(page, 'fire')).toEqual(['2026-01-16', '2026-01-17', 'January 16 – 17']); await expect(bar(page, 'Fire the bowls')).toHaveAttribute('aria-pressed', 'false');
  await drag(page, 'Make 40 bowls', -3, { end: true }); expect((await told(page)).map(t => [t.value, t.from, t.to])).toEqual([['bowls', '2026-01-08', '2026-01-10']]);
  // its end stops at its first day, and a whole bar at the edge of the plan: the days under the mouse stay
  await drag(page, 'Make 40 bowls', -9, { end: true }); expect((await told(page)).map(t => [t.from, t.to])).toEqual([['2026-01-08', '2026-01-08']]);
  await drag(page, 'Repair the kiln', -4); expect(await told(page)).toEqual([]);
  // the click that ends a drag takes nothing into the hand
  await expect(page.locator('[data-held]')).toHaveCount(0);
  // Escape in the middle of a drag
  await drag(page, 'Fire the bowls', -2, { up: false }); expect((await now(page))[1]).toBe('January 14 – 15'); await page.keyboard.press('Escape'); expect((await now(page))[1]).toBe('January 16 – 17'); await page.mouse.up(); expect(await told(page)).toEqual([]);
  await expect(page.locator('[data-held]')).toHaveCount(0);
});

test('a press that trembles is a press, and one beside the bar drags nothing', async ({ page }) => {
  await open(page, PART, { css: wide });
  const r = (await bar(page, 'Fire the bowls').boundingBox())!;
  await page.mouse.move(r.x + 40, r.y + 20); await page.mouse.down(); await page.mouse.move(r.x + 200, r.y + 20, { steps: 4 }); await page.mouse.up(); // it begins at the name
  expect(await told(page)).toEqual([]); expect(await item(page, 'fire')).toEqual(['2026-01-14', '2026-01-15', 'January 14 – 15']);
  await page.keyboard.press('Escape'); await drag(page, 'Fire the bowls', .1); await expect(bar(page, 'Fire the bowls')).toHaveAttribute('aria-pressed', 'true');
});

test('a mouse over a row reads it, and gives back what was read', async ({ page }) => {
  await open(page, PART, { css: CSS });
  await bar(page, 'Fire the bowls').hover(); expect(await now(page)).toEqual(['Fire the bowls', 'January 14 – 15', '2 days', 'Kiln team']); await expect(page.locator('[data-shown]')).toHaveCount(1);
  await page.mouse.move(700, 5); expect((await now(page))[0]).toBe('Make 40 bowls');
  await bar(page, 'Make 40 bowls').click(); await bar(page, 'Fire the bowls').hover(); expect((await now(page))[0]).toBe('Make 40 bowls'); // what is in the hand stays there
});

test('a finger to the side moves a bar, and one that goes up scrolls the page', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium gives a finger that goes');
  const context = await browser.newContext({ viewport: { width: 390, height: 500 }, hasTouch: true, isMobile: true }), page = await context.newPage(), wire = await context.newCDPSession(page);
  await open(page, `${PART}<div style="height: 900px"></div>`, { css: CSS });
  const go = async (name: string, dx: number, dy: number) => { const at = await bar(page, name).evaluate(e => { const way = e.querySelector('[data-el="way"]') as HTMLElement, r = way.getBoundingClientRect(), v = (n: string) => +way.style.getPropertyValue(n); return { x: r.left + (v('--from') + v('--to')) / 2 * r.width, y: r.top + 8 }; }), send = (type: string, x: number, y: number) => wire.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await send('touchStart', at.x, at.y); for (let i = 1; i <= 8; i++) await send('touchMove', at.x + dx * i / 8, at.y + dy * i / 8); await send('touchEnd', 0, 0); await page.waitForTimeout(100); };
  await go('Fire the bowls', -358 / 14 * 2, 3); expect((await told(page)).map(t => [t.value, t.from, t.to, t.by])).toEqual([['fire', '2026-01-12', '2026-01-13', 'finger']]);
  await go('Make 40 bowls', 2, -150); expect(await told(page)).toEqual([]); expect(await page.evaluate(() => scrollY)).toBeGreaterThan(60); await expect(page.locator('[data-held]')).toHaveCount(0);
  await bar(page, 'Make 40 bowls').tap(); await expect(bar(page, 'Make 40 bowls')).toHaveAttribute('aria-pressed', 'true');
  await context.close();
});

test('to the side the arrows go with the page: right to left', async ({ page }) => {
  await open(page, PART, { css: CSS, dir: 'rtl' }); await bar(page, 'Fire the bowls').focus(); await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowLeft'); expect((await now(page))[1]).toBe('January 15 – 16'); await page.keyboard.press('Shift+ArrowLeft'); expect((await now(page))[1]).toBe('January 15 – 17'); await page.keyboard.press('ArrowRight'); expect((await now(page))[1]).toBe('January 14 – 16');
});

test('one that is fixed stays, and a plan with no buttons is only read', async ({ page }) => {
  await open(page, PART, { css: CSS });
  await bar(page, 'Market day').click(); await expect(heard(page)).toHaveText('Market day cannot be moved'); expect(await now(page)).toEqual(['Market day', 'January 17', '', 'Fixed']); await expect(page.locator('[data-el="tools"]')).toBeHidden(); expect(await bar(page, 'Market day').getAttribute('aria-pressed')).toBeNull();
  await drag(page, 'Market day', -3); expect(await told(page)).toEqual([]); expect(await item(page, 'market')).toEqual(['2026-01-17', null, 'January 17']);
  await open(page, PART.replace(/<div data-el="tools".*?<\/div>/s, ''), { css: wide });
  await bar(page, 'Fire the bowls').click(); expect((await now(page))[0]).toBe('Fire the bowls'); await page.keyboard.press('ArrowRight'); await drag(page, 'Make 40 bowls', 2); expect(await told(page)).toEqual([]);
  expect(await page.locator('[aria-pressed]').count()).toBe(0); await expect(page.locator('[data-held]')).toHaveCount(0);
});

test('a point in time moves and has no length', async ({ page }) => {
  await open(page, PART.replace(' data-fixed', ''), { css: CSS }); await bar(page, 'Market day').focus(); await page.keyboard.press('Enter'); await expect(heard(page)).toHaveText('Market day is in your hand. January 17');
  await expect(tool(page, 'A day longer')).toHaveAttribute('aria-disabled', 'true'); await page.keyboard.press('Shift+ArrowRight'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Enter');
  expect((await told(page)).map(t => [t.from, t.to])).toEqual([['2026-01-16', '2026-01-16']]); expect(await item(page, 'market')).toEqual(['2026-01-16', null, 'January 16']);
});

test('the first and the last day that the app allows', async ({ page }) => {
  await open(page, PART.replace('data-today=', 'data-least="2026-01-05" data-most="2026-01-16" data-today='), { css: CSS });
  await bar(page, 'Fire the bowls').click(); await tool(page, 'A day later').click(); await expect(tool(page, 'A day later')).toHaveAttribute('aria-disabled', 'true'); await expect(tool(page, 'A day longer')).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Escape'); await bar(page, 'Fire the bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('PageDown'); expect((await now(page))[1]).toBe('January 15 – 16'); await page.keyboard.press('PageUp'); await page.keyboard.press('PageUp'); expect((await now(page))[1]).toBe('January 5 – 6'); await expect(tool(page, 'A day earlier')).toHaveAttribute('aria-disabled', 'true');
});

test('the days go on when a bar leaves the plan by key, and no other bar changes its days', async ({ page }) => {
  await open(page, PART, { css: wide }); await bar(page, 'Fire the bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('PageDown');
  const there = await drawn(page); expect(there.map(([n, from]) => [n, from]).slice(0, 4)).toEqual([['Order the clay', dayOf('2026-01-05')], ['Repair the kiln', dayOf('2026-01-05')], ['Make 40 bowls', dayOf('2026-01-08')], ['Fire the bowls', dayOf('2026-01-21')]]);
  await page.keyboard.press('Enter'); expect(await drawn(page)).toEqual(there); // and nothing jumps when it is put down
  // also when it comes back and the last week has nothing in it
  const places = () => page.locator('[data-el="way"]').evaluateAll(all => all.slice(0, 3).map(e => (e as HTMLElement).style.cssText)), were = await places();
  await page.keyboard.press('Enter'); await page.keyboard.press('PageUp'); await page.keyboard.press('Enter'); expect(await places()).toEqual(were);
});

test('the app says no, or its write fails: the bar goes back', async ({ page }) => {
  await open(page, PART, { css: CSS, app: "window.no = d => d.value === 'bowls'; root.addEventListener('partchange', e => { if (window.until) e.detail.until = window.until(); });" });
  await bar(page, 'Make 40 bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  await expect(heard(page)).toHaveText('Make 40 bowls stays January 8 – 13'); expect(await item(page, 'bowls')).toEqual(['2026-01-08', '2026-01-13', 'January 8 – 13']); expect((await drawn(page))[2]).toEqual(['Make 40 bowls', dayOf('2026-01-08'), dayOf('2026-01-14')]);
  for (const until of ['() => new Promise((yes, no) => { window.end = no; })', '() => new Promise(yes => { window.end = () => yes(false); })']) {
    await page.evaluate(code => { (window as any).until = eval(code); }, until);
    await bar(page, 'Fire the bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); expect(await item(page, 'fire')).toEqual(['2026-01-15', '2026-01-16', 'January 15 – 16']);
    await page.evaluate(() => (window as any).end()); await expect(heard(page)).toHaveText('Fire the bowls stays January 14 – 15'); expect(await item(page, 'fire')).toEqual(['2026-01-14', '2026-01-15', 'January 14 – 15']);
  }
});

test('the app writes its list again in its answer: the days are right and the focus stays', async ({ page }) => {
  await open(page, PART, { css: CSS, app: "root.addEventListener('partchange', e => { const ul = one('[data-el=\"list\"]'); ul.innerHTML = ul.innerHTML; const li = ul.querySelector(`[data-value=\"${e.detail.value}\"]`); li.dataset.from = e.detail.from; li.dataset.to = e.detail.to; });" });
  await bar(page, 'Make 40 bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  await expect(bar(page, 'Make 40 bowls')).toBeFocused(); expect(await item(page, 'bowls')).toEqual(['2026-01-09', '2026-01-14', 'January 9 – 14']); expect((await drawn(page))[2]).toEqual(['Make 40 bowls', dayOf('2026-01-09'), dayOf('2026-01-15')]);
  await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); expect(await item(page, 'bowls')).toEqual(['2026-01-10', '2026-01-15', 'January 10 – 15']);
});

/** Three moves of a person by key: into the hand, one day later, down. */
const later = async (page: Page) => { await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); };
test('writes that fail one after the other: the days go back to the last ones that were kept, also with the bar in the hand', async ({ page }) => {
  await open(page, PART, { css: CSS, app: "window.ends = []; root.addEventListener('partchange', e => { e.detail.until = new Promise((yes, no) => ends.push({ yes, no })); });" });
  const end = (n: number, how: 'yes' | 'no') => page.evaluate(([n, how]) => { (window as any).ends[n as number][how as string](); return new Promise(r => setTimeout(r)); }, [n, how] as const), days = async () => (await item(page, 'bowls')).slice(0, 2);
  await bar(page, 'Make 40 bowls').focus(); await later(page); await later(page); expect(await days()).toEqual(['2026-01-10', '2026-01-15']);
  await end(0, 'no'); await end(1, 'no'); expect(await days()).toEqual(['2026-01-08', '2026-01-13']); await expect(heard(page)).toHaveText('Make 40 bowls stays January 8 – 13');
  await later(page); await later(page); await end(2, 'yes'); await end(3, 'no'); expect(await days()).toEqual(['2026-01-09', '2026-01-14']);
  await later(page); await later(page); await end(4, 'no'); await end(5, 'yes'); expect(await days()).toEqual(['2026-01-11', '2026-01-16']);
  await later(page); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); await end(6, 'no'); expect((await now(page))[1]).toBe('January 13 – 18'); // the hand is not emptied
  await page.keyboard.press('Escape'); expect(await days()).toEqual(['2026-01-11', '2026-01-16']); expect((await drawn(page))[2][1]).toBe(dayOf('2026-01-11'));
});

test('an answer that never comes holds up no other, and days that the app wrote meanwhile are the ones to go back to', async ({ page }) => {
  const app = "window.ends = []; root.addEventListener('partchange', e => { e.detail.until = new Promise((yes, no) => ends.push({ yes, no })); });";
  const end = (n: number, how: 'yes' | 'no') => page.evaluate(([n, how]) => { (window as any).ends[n as number][how as string](); return new Promise(r => setTimeout(r)); }, [n, how] as const), days = async () => (await item(page, 'bowls')).slice(0, 2);
  await open(page, PART, { css: CSS, app }); await bar(page, 'Make 40 bowls').focus(); await later(page); await later(page);
  await end(1, 'no'); expect(await days()).toEqual(['2026-01-09', '2026-01-14']); await expect(heard(page)).toHaveText('Make 40 bowls stays January 9 – 14');
  await end(0, 'no'); expect(await days()).toEqual(['2026-01-08', '2026-01-13']);
  for (const first of ['no', 'yes'] as const) {
    await open(page, PART, { css: CSS, app }); await bar(page, 'Make 40 bowls').focus(); await later(page);
    await page.evaluate(() => { const w = window as any, li = w.one('[data-el="item"][data-value="bowls"]'); li.dataset.from = '2026-01-20'; li.dataset.to = '2026-01-22'; w.sync(w.one('[data-part="plan"]')); });
    await later(page); await end(0, first); expect(await days()).toEqual(['2026-01-21', '2026-01-23']); await end(1, 'no'); expect(await days()).toEqual(['2026-01-20', '2026-01-22']);
  }
});

test('the app takes the work away, or moves it, while a person has it', async ({ page }) => {
  await open(page, PART, { css: CSS, app: "root.addEventListener('partchange', () => one('[data-el=\"item\"][data-value=\"fire\"]').remove());" });
  await bar(page, 'Make 40 bowls').click(); await page.keyboard.press('ArrowRight'); await bar(page, 'Fire the bowls').click(); await expect(bar(page, 'Fire the bowls')).toHaveCount(0); await expect(page.locator('[data-held]')).toHaveCount(0);
  // somebody else moved it: their days count, and the hand lets go
  await open(page, PART, { css: CSS }); await bar(page, 'Make 40 bowls').click(); await page.keyboard.press('ArrowRight');
  await page.evaluate(() => { const w = window as any, li = w.one('[data-el="item"][data-value="bowls"]'); li.dataset.from = '2026-01-12'; w.sync(w.one('[data-part="plan"]')); });
  await expect(page.locator('[data-held]')).toHaveCount(0); expect(await told(page)).toEqual([]); expect(await item(page, 'bowls')).toEqual(['2026-01-12', '2026-01-13', 'January 12 – 13']); await expect(heard(page)).toHaveText('Make 40 bowls stays January 12 – 13');
});

test('a browser that gives a button no focus by a press: the buttons and a second press on the bar work', async ({ page }) => {
  // as Safari on a Mac: a press on a button takes the focus from what had it, unless the page says no to it
  await open(page, PART, { css: CSS, app: "addEventListener('mousedown', e => { if (!e.defaultPrevented) { root.activeElement?.blur(); e.preventDefault(); } });" });
  const press = async (what: ReturnType<typeof tool>) => { await what.hover(); await page.mouse.down(); await page.waitForTimeout(60); await page.mouse.up(); };
  await press(bar(page, 'Make 40 bowls')); await press(tool(page, 'A day later')); expect((await now(page))[1]).toBe('January 9 – 14'); await press(tool(page, 'Cancel')); expect(await told(page)).toEqual([]); expect((await now(page))[1]).toBe('January 8 – 13');
  await press(bar(page, 'Make 40 bowls')); await press(tool(page, 'A day later')); await press(bar(page, 'Make 40 bowls')); expect((await told(page)).length).toBe(1); await expect(page.locator('[data-held]')).toHaveCount(0);
});

test('a bar that lies past the days of the app goes back and never on', async ({ page }) => {
  await open(page, PART.replace('data-today=', 'data-most="2026-01-10" data-today='), { css: CSS }); await bar(page, 'Make 40 bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); expect((await now(page))[1]).toBe('January 8 – 13');
  await open(page, PART.replace('data-today=', 'data-least="2026-01-10" data-today='), { css: CSS }); await bar(page, 'Make 40 bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowLeft'); expect((await now(page))[1]).toBe('January 8 – 13');
});

test('the browser takes a finger away: what the keys did before stays in the hand', async ({ page }) => {
  await open(page, PART, { css: wide }); await bar(page, 'Fire the bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight');
  await drag(page, 'Fire the bowls', 1, { up: false }); expect((await now(page))[1]).toBe('January 16 – 17');
  await page.evaluate(() => { const b = (window as any).one('[data-el="bar"][data-held]'); b.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, composed: true, pointerId: 1 })); });
  expect((await now(page))[1]).toBe('January 15 – 16'); await expect(bar(page, 'Fire the bowls')).toHaveAttribute('aria-pressed', 'true'); await page.mouse.up();
  await page.keyboard.press('Enter'); expect((await told(page)).map(t => [t.from, t.by])).toEqual([['2026-01-15', 'key']]);
});

test('work comes and goes: the bars follow, and the focus goes to the next one', async ({ page }) => {
  await open(page, PART, { css: CSS }); await bar(page, 'Make 40 bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight');
  await page.evaluate(() => (window as any).one('[data-value="bowls"][data-el="item"]').remove());
  await expect(bar(page, 'Make 40 bowls')).toHaveCount(0); await expect(bar(page, 'Fire the bowls')).toBeFocused(); await expect(page.locator('[data-el="tools"]')).toBeHidden(); expect(await told(page)).toEqual([]);
  await page.evaluate(() => { const ul = (window as any).one('[data-el="list"]'); ul.insertAdjacentHTML('afterbegin', '<li data-el="item" data-from="2026-01-05" data-to="2026-01-05"><b data-el="name">Sweep</b> <span data-el="days"></span></li>'); });
  await expect(page.locator('[data-el="bar"]').first()).toHaveAccessibleName('Sweep. January 5, 1 day');
  await page.evaluate(() => { const w = window as any; w.root.querySelectorAll('[data-el="item"]').forEach((li: Element) => li.remove()); });
  await expect(page.locator('[data-el="none"]')).toBeVisible(); await expect(page.locator('[data-el="stage"]')).toBeHidden(); await expect(page.locator('[data-el="facts"]')).toBeHidden();
});

test('days that cannot be read stay in the list, and the console says so', async ({ page }) => {
  const said: string[] = []; page.on('console', m => { if (m.type() === 'error') said.push(m.text()); });
  await open(page, plan([['right', '2026-02-27', '2026-03-01'], ['none', '2026-02-30', '2026-03-02'], ['turned', '2026-03-05', '2026-03-02'], ['words', '5 March', '6 March']]), { css: CSS });
  await expect(page.locator('[data-el="bar"]')).toHaveCount(1); expect(said).toHaveLength(3); expect(said[0]).toContain('"none" goes from "2026-02-30" to "2026-03-02"'); expect((await list(page)).map(r => r[3])).toEqual(['February 27 – March 1', '?', '?', '?']);
  await open(page, plan([['words', '5 March', '6 March']]), { css: CSS }); await expect(page.locator('[data-el="none"]')).toBeHidden(); await expect(page.locator('[data-el="facts"]')).toHaveAttribute('open', ''); await expect(page.locator('[data-el="stage"]')).toBeHidden(); // it is no empty plan
});

for (const [name, rows, want] of [
  ['a day', [['a', '2026-01-05', '2026-01-07']], ['Jan 5', 'Jan 6', 'Jan 7', 'Jan 8', 'Jan 9', 'Jan 10', 'Jan 11']],
  ['a week', [['a', '2026-01-05', '2026-01-30']], ['Jan 5', 'Jan 12', 'Jan 19', 'Jan 26']],
  ['a month', [['a', '2025-11-20', '2026-06-10']], ['Nov 2025', 'Dec', 'Jan 2026', 'Feb', 'Mar', 'Apr', 'May', 'Jun']],
  ['some years', [['a', '2019-03-01', '2046-06-10']], ['2020', '2022', '2024', '2026', '2028', '2030', '2032', '2034', '2036', '2038', '2040', '2042', '2044', '']],
] as [string, [string, string, string][], string[]][]) test(`the words over the plan: ${name}`, async ({ page }) => {
  await open(page, plan(rows), { css: wide }); expect(await page.locator('[data-el="tick"]').allTextContents()).toEqual(want);
  // at each width no word lies on another one or goes out
  for (const w of [900, 560, 358, 288, 200]) {
    await page.evaluate(w => { document.getElementById('host')!.style.width = `${w}px`; }, w); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const at = await page.evaluate(() => { const box = (window as any).one('[data-el="scale"]').getBoundingClientRect(); return { right: box.right, all: [...(window as any).root.querySelectorAll('[data-el="tick"]')].filter((t: any) => t.textContent).map((t: any) => { const r = t.getBoundingClientRect(); return [r.left, r.right]; }) }; });
    expect(at.all.length, `${w}`).toBeGreaterThan(0); at.all.forEach(([left, right], i) => { expect(right).toBeLessThanOrEqual(at.right + 1); if (i) expect(left).toBeGreaterThanOrEqual(at.all[i - 1][1] + 8); });
  }
});

for (const [dir, late] of [['', false], ['rtl', false], ['', true], ['rtl', true]] as const) test(`the lines of the days stand at their words, and none goes through a name${dir && ', right to left'}${late ? ', today at the end' : ''}`, async ({ page }) => {
  await open(page, late ? PART.replace('data-today="2026-01-08"', 'data-today="2026-01-18"') : PART, { css: `${CSS} [data-el="plot"] { --day: rgb(0, 0, 255); --now: rgb(255, 0, 0) } [data-el="tick"]::before, [data-el="today"]::before { height: 20px; border-inline-start: 2px solid } [data-el="way"]::after { background: var(--lines) } [data-el="way"]::before { visibility: hidden }`, dir });
  const at = await page.evaluate(() => { const w = window as any, all = (s: string) => [...w.root.querySelectorAll(s)] as HTMLElement[], rtl = w.one('[data-part="plan"]').matches(':dir(rtl)'), x = (e: Element) => { const r = e.getBoundingClientRect(); return rtl ? r.right : r.left; }, way = all('[data-el="way"]')[0].getBoundingClientRect(), first = all('[data-el="bar"]')[0].getBoundingClientRect(), last = all('[data-el="bar"]').at(-1)!.getBoundingClientRect(); return { left: Math.floor(way.left) - 2, y: way.top + way.height / 2, ticks: all('[data-el="tick"]').map(x), late: w.one('[data-el="today"]').hasAttribute('data-late'), today: (() => { const e = w.one('[data-el="today"]'), r = e.getBoundingClientRect(); return e.hasAttribute('data-late') ? rtl ? r.left : r.right : x(e); })(), top: first.top, foot: last.bottom, ends: all('[data-el="tick"]').map(t => t.getBoundingClientRect().top + 20), begin: w.one('[data-el="today"]').getBoundingClientRect().bottom - 20, names: all('[data-el="label"]').map(e => [e.getBoundingClientRect().top, e.getBoundingClientRect().bottom]), ways: all('[data-el="way"]').map(e => e.getBoundingClientRect().top) }; });
  expect(at.late).toBe(late);
  // in the row of a bar: the colour of each line, read from the picture
  const shot = (await page.screenshot({ clip: { x: Math.max(0, at.left), y: Math.round(at.y), width: 362, height: 1 } })).toString('base64');
  const seen = await page.evaluate(async src => { const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = 1; const g = c.getContext('2d')!; g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, img.width, 1).data, out: Record<string, number[]> = { day: [], now: [] }; for (let i = 0; i < img.width; i++) { const [r, gr, b] = d.slice(i * 4); if (b > 200 && r < 160) out.day.push(i); if (r > 200 && b < 160 && gr < 160) out.now.push(i); } return out; }, shot);
  const from = Math.max(0, at.left); for (const line of [seen.day, seen.now]) line.forEach((x, i) => { line[i] = x + from; });
  for (const t of at.ticks) expect(seen.day.some(x => Math.abs(x - t) <= 1.5), `a line at ${t} of ${seen.day}`).toBe(true);
  expect(seen.now.some(x => Math.abs(x - at.today) <= 2), `today at ${at.today} of ${seen.now}`).toBe(true);
  // the words of the scale end over the first row and that of today begins under the last one, and a row draws its lines under its name
  for (const y of at.ends) expect(y).toBeLessThanOrEqual(at.top); expect(at.begin).toBeGreaterThanOrEqual(at.foot);
  at.names.forEach(([, bottom], i) => expect(at.ways[i]).toBeGreaterThanOrEqual(bottom - .5));
});

test('the words of the page: another language, more than one year, and one that no browser knows', async ({ page }) => {
  await open(page, PART.replace('<figure ', '<figure lang="de" '), { css: CSS }); expect((await now(page))[1].replace(/[–-]/, '–')).toBe('8.–13. Januar');
  await open(page, plan([['a', '2025-12-30', '2026-01-02'], ['b', '2026-01-03', '2026-01-03']]), { css: CSS }); expect((await list(page)).map(r => r[3])).toEqual(['December 30, 2025 – January 2, 2026', 'January 3, 2026']);
  const wrong: string[] = []; page.on('pageerror', e => wrong.push(e.message)); await open(page, PART.replace('<figure ', '<figure lang="en_US" '), { css: CSS }); await expect(page.locator('[data-el="bar"]')).toHaveCount(5); expect(wrong).toEqual([]);
});

test('data-controlled: the app has the days, and nothing in its list changes by itself', async ({ page }) => {
  await open(page, PART.replace('<figure ', '<figure data-controlled '), { css: CSS, app: "import { show } from './plan.js'; window.draw = () => show(one('[data-part=\"plan\"]'), 'bowls'); window.draw();" });
  await bar(page, 'Make 40 bowls').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  expect((await told(page)).map(t => [t.value, t.from])).toEqual([['bowls', '2026-01-09']]); expect((await item(page, 'bowls')).slice(0, 2)).toEqual(['2026-01-08', '2026-01-13']); expect((await drawn(page))[2][1]).toBe(dayOf('2026-01-08'));
  await page.evaluate(() => { const w = window as any; w.one('[data-el="item"][data-value="bowls"]').dataset.from = '2026-01-09'; w.draw(); }); expect((await drawn(page))[2][1]).toBe(dayOf('2026-01-09'));
});

test('two of one name are two bars, and a name with a mark in it is only words', async ({ page }) => {
  await open(page, PART.replace(/data-value="(fire|bowls)"/g, 'data-value="same"').replace('Fire the bowls', 'Fire {when} &lt;b&gt;'), { css: CSS });
  await expect(page.locator('[data-el="bar"]')).toHaveCount(5); await page.locator('[data-el="bar"]').nth(3).focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  expect((await list(page)).slice(2, 4).map(r => r[1])).toEqual(['2026-01-08', '2026-01-15']); await expect(heard(page)).toHaveText('Fire {when} <b> is January 15 – 16 now, 2 days. It was January 14 – 15');
});

test('no script: the list says all of it', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false }), page = await context.newPage(); await open(page, PART, { css: CSS, script: false });
  await expect(page.getByText('Repair the kiln')).toBeVisible(); await expect(page.getByText('January 5 – 7')).toBeVisible(); await expect(page.locator('[data-el="stage"]')).toBeHidden(); await context.close();
});

test('what a screen reader hears, and axe finds nothing', async ({ page }) => {
  await open(page, PART, { css: CSS });
  await expect(page.getByRole('figure', { name: 'Pottery, work in January' })).toBeVisible(); await expect(page.getByRole('group', { name: 'The work, each with its days' }).getByRole('button')).toHaveCount(5);
  await expect(page.getByRole('button', { name: 'Repair the kiln. Late. January 5 – 7, 3 days. Kiln team' })).toBeVisible(); await expect(page.getByRole('status')).toHaveText('');
  await expect(page.locator('[data-el="facts"]')).not.toHaveAttribute('open'); await page.locator('summary').click(); await expect(page.getByRole('listitem')).toHaveCount(5);
  const calm = async () => expect((await new AxeBuilder({ page }).disableRules(['color-contrast', 'region', 'landmark-one-main', 'page-has-heading-one', 'heading-order']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  await calm(); await bar(page, 'Make 40 bowls').click(); await calm();
});

test('a listener in another part of the page and a stop: nothing is left', async ({ page }) => {
  await open(page, PART, { css: CSS }); await bar(page, 'Make 40 bowls').click(); await page.evaluate(() => (window as any).one('[data-part="plan"]').remove()); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Escape'); expect(await told(page)).toEqual([]);
  // a copy of one that was drawn works, with its own bars
  await open(page, PART, { css: CSS }); await page.evaluate(() => { const w = window as any, one = w.one('[data-part="plan"]'), copy = one.cloneNode(true); one.replaceWith(copy); }); await expect(page.locator('[data-el="bar"]')).toHaveCount(5); await bar(page, 'Make 40 bowls').click(); await expect(bar(page, 'Make 40 bowls')).toHaveAttribute('aria-pressed', 'true');
});

test('fifty pieces of work are drawn and moved in no time', async ({ page }) => {
  await open(page, plan(Array.from({ length: 50 }, (_, i) => [`work ${i}`, `2026-0${1 + i % 9}-05`, `2026-0${1 + i % 9}-20`])), { css: wide });
  await page.locator('[data-el="bar"]').nth(20).focus(); await page.keyboard.press('Enter');
  const ms = await page.evaluate(() => { const w = window as any, bar = w.root.activeElement, times = []; for (let i = 0; i < 20; i++) { const t = performance.now(); bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true })); bar.getBoundingClientRect(); times.push(performance.now() - t); } return times.sort((a, b) => a - b)[10]; });
  expect(ms).toBeLessThan(16);
});
