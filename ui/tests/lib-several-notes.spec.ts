// Several notes on the bare markup: no way back is lost, whoever closes what, by mouse, by finger and by key.
// Read: www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html, atlassian.design/components/flag/usage, react-spectrum.adobe.com/Toast.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const CSS = '[data-el="box"] { inset: auto auto 16px 16px; width: 300px; font-size: 16px } [data-el="note"] { height: 44px }';
const HTML = `<button id="first">First</button>${bare('several-notes')}<button id="last">Last</button>`;
const add = (page: Page, text: string, more = '') => page.evaluate(`void lib['several-notes'].note(one('#news'), ${JSON.stringify(text)}, { value: ${JSON.stringify(text)}, ${more} })`);
/** The notes that one sees, the newest first; "-" before one with no way back. */
const seen = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="note"]')].filter((n: any) => n.getClientRects().length).map((n: any) => `${n.querySelector('[data-el="action"]').hidden ? '-' : ''}${n.querySelector('[data-el="text"]').textContent}`));
const button = (page: Page, text: string, kind: string) => page.locator('[data-el="note"]:not([hidden])').filter({ has: page.locator('[data-el="text"]').filter({ hasText: new RegExp(`^${text}`) }) }).locator(`[data-el="${kind}"]`);
const rest = (page: Page) => page.locator('[data-el="rest"]');
/** The note and the button with the focus. */
const focus = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement, n = e?.closest('[data-el="note"]'); return n ? `${n.querySelector('[data-el="text"]').textContent}: ${e.dataset.el}` : e?.dataset.el ?? e?.id ?? ''; });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`each note keeps its own way back, ${shadow ? 'in a shadow root' : 'in the document'}`, async ({ page }) => {
  await open(page, HTML, { shadow, css: CSS });
  await page.locator('[data-notes]').click(); expect(await seen(page)).toEqual(['Milk is off the list']); expect(await told(page)).toEqual([{ of: 'news', open: true, text: 'Milk is off the list', value: 'milk' }]);
  await add(page, 'Bread'); await add(page, 'Tea'); expect(await seen(page), 'the newest on top').toEqual(['Tea', 'Bread', 'Milk is off the list']); await told(page);
  await button(page, 'Milk', 'action').click(); expect((await told(page)).map(({ note, ...t }) => t)).toEqual([{ of: 'news', open: false, why: 'action', value: 'milk' }]); expect(await seen(page)).toEqual(['Tea', 'Bread']);
  await button(page, 'Tea', 'close').click(); expect((await told(page)).map(t => [t.why, t.value])).toEqual([['close', 'Tea']]); expect(await seen(page)).toEqual(['Bread']);
  await button(page, 'Bread', 'action').click(); expect((await told(page)).map(t => [t.why, t.value])).toEqual([['action', 'Bread']]); await expect(page.locator('[data-el="box"]')).toBeHidden();
});
test('no Undo gets lost: more notes than the markup has, none goes by itself, and each brings back its own', async ({ page }) => {
  await page.clock.install(); await open(page, HTML, { css: CSS });
  const names = Array.from({ length: 12 }, (_, i) => `Thing ${i + 1}.`); for (const name of names) await add(page, name);
  expect(await seen(page)).toEqual(['Thing 12.', 'Thing 11.', 'Thing 10.']); await expect(rest(page)).toHaveText('9 more', { useInnerText: true }); await page.clock.runFor(3_600_000); await expect(rest(page), 'an hour later').toHaveText('9 more', { useInnerText: true });
  expect(await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id); return ids.length - new Set(ids).size; }), 'a copy has no id of the one before').toBe(0);
  await rest(page).click(); expect(await seen(page)).toHaveLength(12); await expect(rest(page)).toHaveText('Show fewer', { useInnerText: true }); await expect(rest(page)).toHaveAttribute('aria-expanded', 'true'); await told(page);
  for (const name of [...names].reverse()) { await button(page, name, 'action').click(); expect((await told(page)).filter(t => t.why).map(t => [t.why, t.value])).toEqual([['action', name]]); }
  await expect(page.locator('[data-el="box"]')).toBeHidden(); await add(page, 'Again'); expect(await seen(page)).toEqual(['Again']); await expect(rest(page)).toBeHidden();
});
test('all of them open: the box ends in the window, over the foot of the page, and its list scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 400 }); await open(page, HTML, { css: `${CSS} :root { --foot: 60px } [data-el="box"] { bottom: calc(var(--foot) + 16px) }` }); for (let i = 0; i < 20; i++) await add(page, `Thing ${i}`);
  await rest(page).click(); const box = (await page.locator('[data-el="box"]').boundingBox())!; expect(box.y).toBeGreaterThanOrEqual(0); expect(box.y + box.height).toBeLessThanOrEqual(324); await expect(rest(page)).toBeInViewport({ ratio: 1 });
  await button(page, 'Thing 0', 'action').click(); expect(await seen(page)).not.toContain('Thing 0');
  await rest(page).click(); expect(await seen(page)).toHaveLength(3); await expect(rest(page)).toHaveText('16 more', { useInnerText: true });
});
test('one with no way back goes after its time, and the others stay; 0 lets it stay', async ({ page }) => {
  await page.clock.install(); await open(page, HTML, { css: CSS }); await add(page, 'Milk'); await add(page, 'Saved', 'action: false'); expect(await seen(page)).toEqual(['-Saved', 'Milk']); await told(page);
  await page.clock.runFor(5900); expect(await seen(page)).toEqual(['-Saved', 'Milk']); await page.clock.runFor(200); expect(await seen(page)).toEqual(['Milk']); expect((await told(page)).map(t => [t.why, t.value])).toEqual([['time', 'Saved']]);
  await page.evaluate("one('#news').dataset.time = 0"); await add(page, 'Sent', 'action: false'); await page.clock.runFor(60_000); expect(await seen(page)).toEqual(['-Sent', 'Milk']);
});
test('while the mouse or the focus is there no time runs and none folds; after it both go on', async ({ page }) => {
  await page.clock.install(); await open(page, HTML, { css: CSS }); for (const name of ['A', 'B']) await add(page, name); await add(page, 'Saved', 'action: false'); await page.clock.runFor(1000);
  await button(page, 'A', 'text').hover(); await page.clock.runFor(20_000); expect(await seen(page)).toEqual(['-Saved', 'B', 'A']);
  const was = await button(page, 'A', 'action').boundingBox(); await add(page, 'C'); expect(await seen(page), 'none goes away under the mouse').toEqual(['C', '-Saved', 'B', 'A']); expect(await button(page, 'A', 'action').boundingBox(), 'and none moves').toEqual(was);
  await page.mouse.move(5, 5); await page.clock.runFor(100); expect(await seen(page)).toEqual(['C', '-Saved', 'B']); await page.clock.runFor(6100); expect(await seen(page)).toEqual(['C', 'B', 'A']);
  await add(page, 'Sent', 'action: false'); await button(page, 'C', 'close').focus(); await page.clock.runFor(20_000); expect(await seen(page)).toEqual(['-Sent', 'C', 'B']); await page.locator('#last').focus(); await page.clock.runFor(6100); expect(await seen(page)).toEqual(['C', 'B', 'A']);
});
test('a finger: what is under it stays until its tap is over, and after the tap the time goes on', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 600 } }); await page.clock.install(); await open(page, HTML, { css: CSS }); for (const name of ['A', 'B', 'C']) await add(page, name);
  const send = (type: string) => button(page, 'A', 'action').dispatchEvent(type, { pointerType: 'touch', bubbles: true, composed: true });
  await send('pointerdown'); await add(page, 'D'); expect(await seen(page)).toEqual(['D', 'C', 'B', 'A']); await send('pointerup'); expect(await seen(page), 'the click is still to come').toContain('A'); await page.clock.runFor(500); expect(await seen(page)).toEqual(['D', 'C', 'B']);
  await add(page, 'Saved', 'action: false'); await button(page, 'D', 'text').tap(); await page.clock.runFor(7000); expect(await seen(page), 'a finger that is gone holds nothing').toEqual(['D', 'C', 'B']); await page.close();
});
test('a double click closes one note, and not the one that comes into its place', async ({ page }) => {
  await open(page, HTML, { css: CSS }); for (const name of ['A', 'B', 'C']) await add(page, name);
  await button(page, 'B', 'close').dblclick(); expect(await seen(page)).toEqual(['C', 'A']); await button(page, 'C', 'action').click(); expect(await seen(page)).toEqual(['A']);
});
test('by key: F8 goes to the newest and back; Enter takes one back, and the focus is on the next one, then where it was', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.locator('#first').focus(); await page.keyboard.press('F8'); expect(await focus(page), 'with no note the key is of the page').toBe('first'); for (const name of ['A', 'B', 'C']) await add(page, name);
  expect(await focus(page), 'a note takes no focus').toBe('first'); await page.keyboard.press('F8'); expect(await focus(page)).toBe('C: action'); await page.keyboard.press('F8'); expect(await focus(page)).toBe('first');
  await page.keyboard.press('F8'); await page.keyboard.press('Tab'); expect(await focus(page)).toBe('C: close'); await page.keyboard.press('Tab'); expect(await focus(page)).toBe('B: action'); await page.keyboard.press('Enter'); expect(await focus(page)).toBe('A: action');
  await page.keyboard.press('Space'); expect(await focus(page), 'the one before, when none comes after').toBe('C: action'); await page.keyboard.press('Enter'); expect(await focus(page)).toBe('first'); await expect(page.locator('[data-el="box"]')).toBeHidden();
});
test('Escape goes back and closes nothing; another key, or none', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.locator('#last').focus(); await add(page, 'A'); await expect(page.locator('#news')).toHaveAttribute('aria-keyshortcuts', 'F8'); await page.keyboard.press('F8'); await page.keyboard.press('Escape'); expect(await focus(page)).toBe('last'); expect(await seen(page)).toEqual(['A']);
  await page.keyboard.press('Control+F8'); expect(await focus(page)).toBe('last'); await page.evaluate("one('#news').dataset.key = ''"); await page.keyboard.press('F8'); expect(await focus(page)).toBe('last'); await page.evaluate("one('#news').dataset.key = 'F9'"); await page.keyboard.press('F9'); expect(await focus(page)).toBe('A: action');
});
test('by mouse the focus is back where a person typed, and what opened the note gets it when nothing else had it', async ({ page }) => {
  await open(page, `<input id="words">${HTML}`, { css: CSS }); await add(page, 'A'); await add(page, 'B'); await page.locator('#words').focus(); await button(page, 'B', 'close').click(); expect(await focus(page)).toBe('words'); expect(await seen(page)).toEqual(['A']);
  await button(page, 'A', 'close').click(); await page.evaluate("document.activeElement.blur()"); await add(page, 'C', "opener: one('#last')"); await page.keyboard.press('F8'); await page.keyboard.press('Enter'); expect(await focus(page)).toBe('last');
});
test('what is heard: the words alone, those that come at once together, the same words two times, and nothing old', async ({ page }) => {
  await page.clock.install(); await open(page, HTML, { css: CSS }); const line = page.locator('[data-el="told"]'); await expect(line).toHaveAttribute('role', 'status');
  await add(page, 'Milk is off'); await add(page, 'Sure?'); await add(page, 'Tea is off'); await page.clock.runFor(150); expect(await line.textContent()).toBe('Milk is off. Sure? Tea is off');
  await add(page, 'Tea is off'); expect(await line.textContent(), 'it is empty for a moment, or nobody hears it again').toBe(''); await page.clock.runFor(150); expect(await line.textContent()).toBe('Tea is off');
  await expect(page.getByRole('button', { name: 'Undo', description: 'Sure?' })).toBeAttached();
  await page.evaluate("for (const n of root.querySelectorAll('[data-el=\"note\"]:not([hidden])')) lib['several-notes'].away(n)"); expect(await line.textContent()).toBe('');
});
test('the app says no: no note comes; a way back that takes time keeps its note until the app takes it away', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.evaluate('void (window.no = d => d.open)'); await add(page, 'A'); expect(await seen(page)).toEqual([]);
  await page.evaluate("void (window.no = d => d.why === 'action')"); await add(page, 'B'); await add(page, 'C'); await button(page, 'B', 'action').click(); expect(await seen(page)).toEqual(['C', 'B']); await told(page);
  await page.evaluate("lib['several-notes'].away([...root.querySelectorAll('[data-el=\"note\"]')].find(n => n.textContent.includes('B')))"); expect(await seen(page)).toEqual(['C']); expect(await told(page)).toEqual([]);
  await page.evaluate('void (window.no = d => "all" in d)'); await page.mouse.move(5, 5); for (const name of ['D', 'E', 'F']) await add(page, name); await rest(page).click(); expect(await seen(page)).toHaveLength(3);
});
test('a note that is closed is gone for good: the app can call for it late, and takes no other one away', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const list = () => page.evaluate("[...root.querySelectorAll('[data-el=\"note\"]')].length");
  await page.evaluate("void one('#news').addEventListener('partchange', e => { if (e.detail.value === 'A' && e.detail.why) { lib['several-notes'].away(e.detail.note); lib['several-notes'].note(one('#news'), 'New', { value: 'New' }); } })"); await add(page, 'A'); await button(page, 'A', 'action').click(); expect(await seen(page), 'one that comes while the other goes').toEqual(['New']); await button(page, 'New', 'close').click();
  await page.evaluate("void (window.no = d => d.why === 'action')"); await add(page, 'B'); await page.evaluate("void (window.late = root.querySelector('[data-el=\"note\"]:not([hidden])'))"); await button(page, 'B', 'action').click(); await page.evaluate("window.late.querySelector('[data-el=\"action\"]').disabled = true"); await button(page, 'B', 'close').click();
  await add(page, 'C'); await page.evaluate("lib['several-notes'].away(window.late)"); expect(await seen(page), 'the answer of the note before').toEqual(['C']); await expect(button(page, 'C', 'action')).toBeEnabled(); const some = await list(); for (let i = 0; i < 9; i++) { await add(page, `D${i}`); await button(page, `D${i}`, 'close').click(); } expect(await list(), 'closed ones do not pile up').toBe(some);
  await page.evaluate("void (window.no = null)"); await button(page, 'C', 'close').click(); await page.evaluate("void one('#last').addEventListener('focus', () => lib['several-notes'].note(one('#news'), 'New'), { once: true })"); await page.evaluate("document.activeElement.blur()"); await add(page, 'E', "opener: one('#last')"); await button(page, 'E', 'close').focus(); await page.keyboard.press('Enter'); expect(await seen(page), 'one that comes with the focus').toEqual(['New']);
});
test('a key that is held closes one note, and takes one back', async ({ page }) => {
  await open(page, HTML, { css: CSS }); for (const name of ['A', 'B', 'C', 'D']) await add(page, name); await rest(page).click(); await told(page);
  for (const kind of ['close', 'action']) { const top = (await seen(page))[0]; await button(page, top, kind).focus(); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect((await told(page)).map(t => [t.why, t.value]), kind).toEqual([[kind, top]]); }
});
test('a key that is held on the last note does not press the button of the page that gets the focus', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.evaluate("void (window.presses = 0, one('#first').addEventListener('click', () => { presses++; }))"); await add(page, 'A'); await page.locator('#first').focus(); await page.keyboard.press('F8'); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter');
  expect([await focus(page), await page.evaluate('presses')]).toEqual(['first', 0]); await page.keyboard.press('Enter'); expect(await page.evaluate('presses'), 'a new press is of the page').toBe(1);
});
test('a list that a finger scrolled stays where it is when a note comes', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 400 } }); await open(page, HTML, { css: CSS }); for (let i = 10; i < 30; i++) await add(page, `Thing ${i}`); await rest(page).tap(); await page.evaluate("root.activeElement.blur(); one('[data-el=\"list\"]').scrollTop = 300"); await page.waitForTimeout(500);
  const was = (await button(page, 'Thing 20', 'action').boundingBox())!.y; await add(page, 'More'); expect((await button(page, 'Thing 20', 'action').boundingBox())!.y).toBeCloseTo(was, 0); await page.close();
});
test('a long list that is open: a note that comes does not move those under the mouse', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 400 }); await open(page, HTML, { css: CSS }); for (let i = 10; i < 22; i++) await add(page, `Thing ${i}`); await rest(page).click();
  for (const name of ['Thing 20', 'Thing 14']) { await button(page, name, 'action').hover(); const was = (await button(page, name, 'action').boundingBox())!.y; await add(page, 'More'); expect((await button(page, name, 'action').boundingBox())!.y, name).toBeCloseTo(was, 0); }
});
test('the app takes the last note from under a finger: the next one has its time', async ({ page }) => {
  await page.clock.install(); await open(page, HTML, { css: CSS }); await add(page, 'A'); await button(page, 'A', 'action').dispatchEvent('pointerdown', { pointerType: 'touch', bubbles: true, composed: true }); await page.evaluate("lib['several-notes'].away(root.querySelector('[data-el=\"note\"]:not([hidden])'))");
  await add(page, 'Saved', 'action: false'); await page.clock.runFor(6500); expect(await seen(page)).toEqual([]);
});
test('a section that is out of the page takes no note, and a key that is a letter is a letter in a field', async ({ page }) => {
  await open(page, `<input id="words">${HTML.replace('id="news"', 'id="news" data-key="n"')}`, { css: CSS }); await add(page, 'A'); await page.locator('#words').pressSequentially('an'); await expect(page.locator('#words')).toHaveValue('an'); await page.locator('#last').focus(); await page.keyboard.press('n'); expect(await focus(page)).toBe('A: action'); await told(page);
  expect(await page.evaluate("(() => { const el = one('#news'); el.remove(); return lib['several-notes'].note(el, 'B'); })()")).toBeNull(); expect(await told(page)).toEqual([]);
  await open(page, HTML, { css: CSS }); await add(page, 'A'); await add(page, 'B'); await page.evaluate("void (() => { const el = one('#news'), a = el.querySelectorAll('[data-el=\"note\"]')[1]; el.remove(); lib['several-notes'].away(a); root.body.append(el); })()"); expect(await seen(page), 'an answer that comes late, when the person is elsewhere').toEqual(['B']);
});
test('data-most, data-plain, an opener that is off, and an app that draws it itself', async ({ page }) => {
  await open(page, `<button id="plain" data-notes="news" data-plain data-text="Saved">Save</button><button id="off" aria-disabled="true" data-notes="news" data-text="No">Off</button>${HTML.replace('id="news"', 'id="news" data-most="1"')}`, { css: CSS });
  await page.locator('#off').click({ force: true }); expect(await seen(page)).toEqual([]); await add(page, 'A'); await page.locator('#plain').click(); expect(await seen(page)).toEqual(['-Saved']); await expect(rest(page)).toHaveText('1 more', { useInnerText: true });
  await open(page, HTML.replace('id="news"', 'id="news" data-controlled'), { css: CSS }); await page.locator('[data-notes]').click(); expect(await told(page)).toHaveLength(1); expect(await seen(page)).toEqual([]);
});
test('axe finds nothing: with no note, with some, folded and all open', async ({ page }) => {
  const look = async () => expect((await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  await open(page, `<main><h1>List</h1>${HTML}</main>`, { css: CSS }); await look(); for (const name of ['A', 'B', 'C', 'D', 'E']) await add(page, name); await look(); await rest(page).click(); await look(); await expect(page.getByRole('region', { name: 'Notes' }).getByRole('listitem')).toHaveCount(5);
});
