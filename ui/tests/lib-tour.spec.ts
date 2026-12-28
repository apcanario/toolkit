// The tour on the bare markup: each box stands beside its thing, that thing is clear and in view, all of it goes by key, and at the end the focus and the page are where they were.
// Read: www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/, atlassian.design/components/spotlight/usage.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const HTML = `<p><input id="note" aria-label="Note"></p>${bare('tour')}`, CSS = '[data-el="text"], h2 { margin: 0 } body { padding: 12px } #round { background: #fff }';
const box = (page: Page) => page.locator('#round'), head = (page: Page) => page.locator('#round [data-el="heading"]:visible'), count = (page: Page) => page.locator('[data-el="count"]');
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.id || e.dataset.el : ''; });
const heard = async (page: Page) => (await told(page)).map(({ of, ...rest }) => rest);
/** Where the hole is, and where the thing is. */
const lit = (page: Page, id: string) => page.evaluate(id => { const el = (window as any).one('#round'), n = (name: string) => parseFloat(el.style.getPropertyValue('--tour-' + name)), r = (window as any).one('#' + id).getBoundingClientRect(); return { hole: [n('x'), n('y'), n('x') + n('w'), n('y') + n('h')], thing: [r.left, r.top, r.right, r.bottom], on: el.hasAttribute('data-lit') }; }, id);
const holds = async (page: Page, id: string) => { await drawn(page); const { hole, thing, on } = await lit(page, id); expect(on).toBe(true); [-4, -4, 4, 4].forEach((by, i) => expect(Math.abs(hole[i] - thing[i] - by), `${id}, edge ${i}`).toBeLessThanOrEqual(1)); return hole; };
const apart = async (page: Page, hole: number[]) => { const b = (await box(page).boundingBox())!; expect(b.x + b.width <= hole[0] || b.x >= hole[2] || b.y + b.height <= hole[1] || b.y >= hole[3], 'the box is beside it and not over it').toBe(true); return b; };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 900, height: 700 } });

for (const shadow of [false, true]) test(`all by key, ${shadow ? 'in a shadow root' : 'in the document'}: it opens, Enter goes on to the end, and the focus is back`, async ({ page }) => {
  await open(page, HTML, { shadow, css: CSS }); await page.locator('#show-round').focus(); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); expect(await at(page)).toBe('forward'); await expect(head(page)).toHaveText('Three things to know'); await expect(count(page)).toHaveText('1 of 3');
  await page.keyboard.press('Enter'); await expect(head(page)).toHaveText('An order begins here'); await expect(count(page)).toHaveText('2 of 3'); expect(await at(page)).toBe('forward'); await apart(page, await holds(page, 'new-order'));
  await page.keyboard.press('Space'); await expect(head(page)).toHaveText('See this again'); expect(await at(page), 'Next has gone, and the focus goes along').toBe('done'); await apart(page, await holds(page, 'show-round'));
  await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('show-round');
  expect(await heard(page)).toEqual([{ open: true }, { step: 'new-order', at: 2, all: 3 }, { step: 'show-round', at: 3, all: 3 }, { open: false, done: true }]);
});
test('back: by key too, at the first step it is off, and the focus is never lost', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.locator('#show-round').click(); const back = page.locator('[data-el="back"]'); await expect(back).toHaveAttribute('aria-disabled', 'true'); await back.click({ force: true }); await expect(count(page)).toHaveText('1 of 3');
  await page.locator('[data-el="forward"]').click(); await page.locator('[data-el="forward"]').click(); expect(await at(page)).toBe('done'); await page.keyboard.press('Shift+Tab'); expect(await at(page)).toBe('back'); await page.keyboard.press('Enter'); await expect(count(page)).toHaveText('2 of 3'); await page.keyboard.press('Enter'); await expect(count(page)).toHaveText('1 of 3'); expect(await at(page)).toBe('back');
  await page.keyboard.press('Tab'); expect(await at(page)).toBe('forward'); await page.keyboard.press('Tab'); expect(await at(page), 'Tab stays in the box').toBe('close'); await page.keyboard.press('Shift+Tab'); expect(await at(page)).toBe('forward');
});
test('Escape and the button of the box end it at any step, and the app hears that it was not all; a press beside it ends nothing', async ({ page }) => {
  await open(page, HTML, { css: CSS });
  for (const out of ['Escape', 'button']) {
    await page.locator('#show-round').click(); await page.keyboard.press('Enter'); await page.mouse.click(5, 690); await page.locator('#new-order').click({ force: true }); await expect(box(page)).toBeVisible();
    if (out === 'button') await page.locator('#round [data-el="close"]').click(); else await page.keyboard.press(out); await expect(box(page)).toBeHidden(); expect(await at(page), out).toBe('show-round'); expect((await heard(page)).at(-1)).toEqual({ open: false });
  }
  await page.locator('#show-round').click(); await expect(count(page), 'it begins at the first step again').toHaveText('1 of 3');
});
test('the app begins it: the focus and the page go back to where the person was, also in a box that scrolls', async ({ page }) => {
  await open(page, `<div style="height: 1500px"></div><input id="far" aria-label="Far">${HTML}<div style="height: 900px"></div><div id="pane" style="height: 200px; overflow: auto"><div style="height: 800px"></div><button type="button" id="deep">Deep</button></div><div style="height: 900px"></div>`.replace('data-about="show-round"', 'data-about="deep"'), { css: CSS });
  await page.evaluate(() => { (window as any).one('#far').focus(); scrollTo(0, 1100); }); const was = await page.evaluate(() => scrollY); await page.evaluate(() => (window as any).lib.tour.show((window as any).one('#round')));
  await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await expect(page.locator('#deep')).toBeInViewport({ ratio: 1 }); await apart(page, await holds(page, 'deep')); await page.keyboard.press('Enter');
  await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('far'); await expect.poll(() => page.evaluate(() => [scrollY, (window as any).one('#pane').scrollTop])).toEqual([was, 0]);
});
test('a step whose thing is not there, or cannot be seen on this screen, is left out and not counted; with none left it does not open', async ({ page }) => {
  await open(page, HTML, { css: `${CSS} @media (max-width: 600px) { #new-order { display: none } }` }); await page.setViewportSize({ width: 390, height: 700 }); await page.locator('#show-round').click(); await expect(count(page)).toHaveText('1 of 2'); await page.keyboard.press('Enter'); await expect(head(page)).toHaveText('See this again'); expect(await at(page)).toBe('done'); await page.keyboard.press('Escape');
  await page.evaluate(() => { for (const step of (window as any).root.querySelectorAll('[data-el="step"]')) step.dataset.about = 'nothing'; }); expect(await page.evaluate(() => (window as any).lib.tour.show((window as any).one('#round')))).toBe(false); await expect(box(page)).toBeHidden();
});
test('one step: no count and no Back', async ({ page }) => {
  await open(page, HTML.replace(/<div data-el="step" data-about[^]*?<\/div>\n/g, ''), { css: CSS }); await page.locator('#show-round').click(); await expect(count(page)).toBeHidden(); await expect(page.locator('[data-el="back"]')).toBeHidden(); expect(await at(page)).toBe('done'); await page.keyboard.press('Enter'); expect(await at(page)).toBe('show-round');
});
test('Enter that is held goes one step and no more, and does not begin it anew at the end; quick presses stop at the last step', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const hold = async () => { for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); };
  await page.locator('#show-round').focus(); await hold(); await expect(count(page)).toHaveText('1 of 3'); await hold(); await expect(count(page)).toHaveText('2 of 3'); await hold(); await hold(); await drawnAfter(page, 50); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('show-round');
  await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); await page.evaluate(() => { for (let i = 1; i < 5; i++) { const e = [...(window as any).root.querySelectorAll('[data-el="forward"], [data-el="done"]')].find((b: HTMLElement) => !b.hidden) as HTMLElement; e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: i })); } }); await expect(box(page)).toBeVisible(); await expect(count(page)).toHaveText('3 of 3');
});
test('the page moves under it: the hole and the box go along; a thing that goes while it is spoken of puts the box in the middle', async ({ page }) => {
  await open(page, `<div id="push"></div>${HTML}`, { css: CSS }); await page.locator('#show-round').click(); await page.keyboard.press('Enter'); await holds(page, 'new-order'); await page.evaluate(() => { (window as any).one('#push').style.height = '240px'; }); await drawnAfter(page, 60); await apart(page, await holds(page, 'new-order'));
  await page.setViewportSize({ width: 500, height: 600 }); await drawnAfter(page, 60); await apart(page, await holds(page, 'new-order'));
  await page.evaluate(() => (window as any).one('#new-order').remove()); await drawnAfter(page, 60); const b = (await box(page).boundingBox())!; expect((await lit(page, 'show-round')).on).toBe(false); expect(Math.abs(b.x + b.width / 2 - 250)).toBeLessThanOrEqual(1); expect(Math.abs(b.y + b.height / 2 - 300)).toBeLessThanOrEqual(1); await page.keyboard.press('Enter'); await expect(head(page)).toHaveText('See this again');
});
test('the place, at each edge, for a thing of any size, from right to left too: in the window, and beside the thing when there is room', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1024, 700], [390, 700], [320, 480]]) for (const [css, room] of [['left: 0; top: 0', 1], ['right: 0; top: 0', 1], ['left: 0; bottom: 0', 1], ['right: 0; bottom: 0', 1], ['left: 40%; top: 45%', 1], ['left: 0; top: 0; bottom: 0; width: 200px', width > 700 ? 1 : 0], ['inset: 0', 0]] as const) for (const dir of ['ltr', 'rtl']) {
    await page.setViewportSize({ width, height }); await open(page, HTML, { css: `${CSS} #new-order { position: fixed; ${css} }`, dir }); await page.evaluate(() => (window as any).one('#show-round').click()); await page.keyboard.press('Enter'); await drawn(page);
    const b = (await box(page).boundingBox())!, where = `${width} px, ${css}, ${dir}`; expect(b.x, where).toBeGreaterThanOrEqual(8); expect(b.y, where).toBeGreaterThanOrEqual(8); expect(b.x + b.width, where).toBeLessThanOrEqual(width - 8); expect(b.y + b.height, where).toBeLessThanOrEqual(height - 8); expect(b.height, `${where}: all of it is seen`).toBeGreaterThan(90);
    if (room) await apart(page, (await lit(page, 'new-order')).hole);
  }
});
test('data-side on a step: beside it or over it, when there is room', async ({ page }) => {
  for (const side of ['over', 'beside']) { await open(page, HTML.replace('data-about="new-order"', `data-about="new-order" data-side="${side}"`), { css: `${CSS} #new-order { position: fixed; left: 200px; top: 400px }` }); await page.locator('#show-round').click(); await page.keyboard.press('Enter'); await drawn(page); const b = (await box(page).boundingBox())!, { hole } = await lit(page, 'new-order'); if (side === 'over') expect(b.y + b.height).toBeLessThan(hole[1]); else expect(b.x).toBeGreaterThan(hole[2]); }
});
test('the thing is clear and the rest is under the veil', async ({ page }) => {
  await open(page, HTML, { css: `${CSS} body { background: #fff } #new-order { background: rgb(0, 200, 0); border: 0; width: 120px; height: 40px } #round::backdrop { background: rgb(255, 0, 0) }` }); await page.locator('#show-round').click(); await page.keyboard.press('Enter'); await drawnAfter(page, 50);
  const { thing } = await lit(page, 'new-order'), color = async (x: number, y: number) => { const png = (await page.screenshot({ clip: { x, y, width: 1, height: 1 } })).toString('base64'); return page.evaluate(async png => { const i = new Image(); i.src = `data:image/png;base64,${png}`; await i.decode(); const c = document.createElement('canvas').getContext('2d')!; c.drawImage(i, 0, 0); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).join(); }, png); };
  expect(await color(Math.round(thing[0]) + 4, Math.round(thing[1]) + 4)).toBe('0,200,0'); expect(await color(880, 600)).toBe('255,0,0');
});
test('the app says no to a step and to the end; it writes the steps again; and with data-controlled it does it all', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.locator('#show-round').click(); await page.evaluate(() => { (window as any).no = () => true; }); await page.keyboard.press('Enter'); await expect(count(page)).toHaveText('1 of 3'); await page.keyboard.press('Escape'); await expect(box(page)).toBeVisible();
  await page.evaluate(() => { (window as any).no = null; }); await page.keyboard.press('Enter'); await page.evaluate(() => { const steps = (window as any).one('[data-el="steps"]'); steps.innerHTML = steps.innerHTML.replace('An order begins here', 'Eine Bestellung'); }); await expect(head(page)).toHaveText('Eine Bestellung'); await expect(count(page)).toHaveText('2 of 3'); await page.keyboard.press('Enter'); await expect(count(page)).toHaveText('3 of 3');
  await open(page, HTML.replace('id="round"', 'id="round" data-controlled'), { css: CSS }); await page.locator('#show-round').click(); await expect(box(page)).toBeHidden(); expect(await heard(page)).toEqual([{ open: true }]);
});
test('axe finds nothing, and each step has its name and is told', async ({ page }) => {
  await open(page, `<main><h1>Orders</h1>${HTML}</main>`, { css: CSS }); const look = async (is: string) => expect((await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`), is).toEqual([]); await look('closed'); await page.locator('#show-round').click();
  for (const name of ['Three things to know', 'An order begins here', 'See this again']) { await expect(page.getByRole('dialog', { name })).toBeVisible(); await look(name); if (name !== 'See this again') await page.keyboard.press('Enter'); }
  await expect(page.locator('[data-el="steps"]')).toHaveAttribute('aria-live', 'polite'); await expect(box(page)).toHaveAccessibleDescription('The tour stays behind this button.');
});
for (const what of ['the steps', 'the whole tour']) test(`the app draws ${what} again as it hears of a step: it goes on to the end all the same, and quickly`, async ({ page }) => {
  const again = what === 'the steps' ? "const s = one('[data-el=\"steps\"]'); s.innerHTML = s.innerHTML;" : "const old = one('#round'), now = document.createElement('div'); now.innerHTML = html; old.replaceWith(now.firstElementChild);";
  await open(page, HTML, { css: CSS, app: `const html = one('#round').outerHTML; root.addEventListener('partchange', e => { if (e.detail.step) { ${again} } });` }); await page.locator('#show-round').click();
  for (const want of ['2 of 3', '3 of 3']) { await page.keyboard.press('Enter'); await expect(count(page)).toHaveText(want); } expect(await at(page)).toBe('done'); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Enter'); await expect(count(page)).toHaveText('2 of 3'); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); await expect.poll(() => at(page)).toBe('show-round');
  await page.locator('#show-round').click(); await page.evaluate(() => { for (let i = 0; i < 2; i++) (window as any).one('[data-el="forward"]').click(); }); await expect(count(page)).toHaveText('3 of 3');
});
test('steps with no name that are written again: the same one is there', async ({ page }) => {
  await open(page, HTML.replace(/ data-value="welcome"| data-about="[\w-]+"/g, ''), { css: CSS }); await page.locator('#show-round').click(); await page.keyboard.press('Enter'); await page.evaluate(() => { const s = (window as any).one('[data-el="steps"]'); s.innerHTML = String(s.innerHTML); }); await drawnAfter(page, 50); await expect(count(page)).toHaveText('2 of 3'); await expect(head(page)).toHaveText('An order begins here');
  await page.evaluate(() => { const s = (window as any).one('[data-el="steps"]'); s.innerHTML = String(s.innerHTML); (window as any).one('[data-el="forward"]').click(); }); await expect(count(page), 'a press in the same moment goes on').toHaveText('3 of 3');
});
test('a thing under a bar that stays at the top comes out from under it', async ({ page }) => {
  await open(page, `<div id="bar" style="position: sticky; top: 0; height: 80px; background: #ccc"></div><div style="height: 900px"></div>${HTML}<div style="height: 2000px"></div>`, { css: CSS }); await page.locator('#show-round').click(); await page.keyboard.press('Escape');
  await page.evaluate(() => { const r = (window as any).one('#new-order').getBoundingClientRect(); scrollBy(0, r.top - 20); (window as any).lib.tour.show((window as any).one('#round')); }); await page.keyboard.press('Enter'); await drawn(page); expect((await page.locator('#new-order').boundingBox())!.y).toBeGreaterThan(84);
});
test('a tall thing near an edge: the box still has its room beside it', async ({ page }) => {
  for (const high of [120, 300, 400, 450]) for (const top of [20, 660]) {
    await open(page, `<div style="height: 1200px"></div>${HTML}<div style="height: 2000px"></div>`, { css: `${CSS} #new-order { display: block; width: 860px; height: ${high}px } #round { min-height: 215px }` });
    await page.evaluate(top => { const w = window as any; scrollBy(0, w.one('#new-order').getBoundingClientRect().top - top); w.lib.tour.show(w.one('#round')); }, top); await page.keyboard.press('Enter'); await drawn(page); await expect(page.locator('#new-order')).toBeInViewport({ ratio: .99 }); await apart(page, (await lit(page, 'new-order')).hole);
  }
});
test('two steps about one thing, and the app writes the steps again: it goes on', async ({ page }) => {
  await open(page, HTML.replace('data-about="show-round"', 'data-about="new-order"'), { css: CSS, app: "root.addEventListener('partchange', e => { if (e.detail.step) { const s = one('[data-el=\"steps\"]'); s.innerHTML = String(s.innerHTML); } });" });
  await page.locator('#show-round').click(); for (const want of ['2 of 3', '3 of 3']) { await page.keyboard.press('Enter'); await expect(count(page)).toHaveText(want); }
});
for (const how of ['with no word of its state', 'with the word that it is open']) test(`begun in code, and all of it is drawn again ${how}: it goes on, and the focus goes back to where it was`, async ({ page }) => {
  await open(page, HTML, { css: CSS, app: `const html = one('#round').outerHTML; root.addEventListener('partchange', e => { if (e.detail.step) { const old = one('#round'), now = document.createElement('div'); now.innerHTML = ${how.startsWith('with no') ? 'html' : 'old.outerHTML'}; old.replaceWith(now.firstElementChild); } });` });
  await page.locator('#note').focus(); await page.evaluate(() => (window as any).lib.tour.show((window as any).one('#round'))); await page.keyboard.press('Enter'); await expect(count(page)).toHaveText('2 of 3'); expect(await box(page).evaluate(e => e.matches(':modal'))).toBe(true); expect(await at(page)).toBe('forward'); await page.keyboard.press('Escape'); await expect.poll(() => at(page)).toBe('note');
});
test('the tour has no element with the name `next`: on the board that one changes the look', async () => { expect(HTML).not.toContain('data-el="next"'); });
