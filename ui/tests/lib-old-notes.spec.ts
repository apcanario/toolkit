// The old notes on the bare markup: which are new, which a person has seen, what comes from a note over the page, and where the focus is.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const HTML = `<button type="button" id="before">Before</button>${bare('old-notes').replace('data-el="old-notes"', 'data-el="old-notes" id="past" data-takes="news said"')}<input id="next" aria-label="Next">`;
const NOTES = bare('several-notes'), TOAST = '<button type="button" id="save" data-toasts="said" data-text="Saved to Friday">Save</button><div data-part="toast" id="said"><div data-el="note" popover="manual"><span data-el="text">Saved</span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close"></button></div></div>';
const CSS = '#notes-kept { width: 300px }';
const button = (page: Page) => page.locator('[popovertarget="notes-kept"]'), box = (page: Page) => page.locator('#notes-kept'), notes = (page: Page) => page.locator('#past [data-el="note"]');
const words = (page: Page) => page.locator('#past [data-el="note"] [data-el="text"]').allTextContents();
const fresh = (page: Page) => page.locator('#past [data-new]').evaluateAll(list => list.map(e => (e as HTMLElement).dataset.value));
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e === document.body ? '' : e?.id || e?.dataset.el; });
const lib = (page: Page, code: string) => page.evaluate(`(() => { const past = one('#past'), { add, drop } = window.lib['old-notes']; ${code} })()`);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 700, height: 600 } });

for (const shadow of [false, true]) test(`by key, ${shadow ? 'in a shadow root' : 'in the document'}: Enter and Space open it, Tab goes to the list, the links and out, Escape gives the focus back`, async ({ page }) => {
  await open(page, HTML, { shadow, css: CSS }); await expect(button(page)).toHaveAccessibleName('Notes 2 new'); await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
  await button(page).focus(); await page.keyboard.press('Space'); await expect(box(page)).toBeVisible(); await expect(button(page)).toHaveAttribute('aria-expanded', 'true'); expect(await at(page)).toBe('opener');
  for (const want of ['list', 'go', 'settings']) { await page.keyboard.press('Tab'); expect(await at(page)).toBe(want); }
  await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('opener');
  await page.keyboard.press('Enter'); for (let i = 0; i < 4; i++) await page.keyboard.press('Tab'); await drawnAfter(page, 30); expect(await at(page)).toBe('next'); await expect(box(page)).toBeHidden(); await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
});
test('the marks stay while the box is open; when it closes the app hears which ones were seen, and the number goes', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await button(page).click(); await drawn(page); await expect(page.locator('#past [data-el="fresh"]:visible')).toHaveCount(2); await expect(button(page)).toHaveAccessibleName('Notes 2 new');
  expect(await told(page)).toEqual([{ of: 'notes-kept', open: true }]); await page.keyboard.press('Escape'); expect(await told(page)).toEqual([{ of: 'notes-kept', open: false, seen: ['1042', 'backup'] }]);
  expect(await fresh(page)).toEqual([]); await expect(button(page)).toHaveAccessibleName('Notes'); await expect(page.locator('#past [data-part="count"]')).toBeHidden();
  await button(page).click(); await expect(page.locator('#past [data-el="fresh"]:visible')).toHaveCount(0); await page.keyboard.press('Escape'); expect((await told(page)).at(-1).seen).toEqual([]);
});
test('one further down stays new until the list was scrolled to it, also when it is scrolled back before the box closes', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 320 }); await open(page, HTML, { css: `${CSS} [data-el="note"] { height: 60px }` }); await lib(page, 'for (let i = 0; i < 9; i++) add(past, `Invoice ${i}`, { value: i })');
  await button(page).click(); await drawn(page); await page.keyboard.press('Escape'); const seen = (await told(page)).at(-1).seen; expect(seen.slice(0, 2)).toEqual(['8', '7']); expect(seen.length).toBeLessThan(6); expect(await fresh(page)).toEqual(['8', '7', '6', '5', '4', '3', '2', '1', '0', '1042', 'backup'].slice(seen.length)); await expect(button(page)).toHaveAccessibleName(`Notes ${11 - seen.length} new`);
  await button(page).click(); await drawn(page); const list = page.locator('#past [data-el="list"]'); await list.evaluate(e => { e.scrollTop = e.scrollHeight; }); await drawnAfter(page, 50); await list.evaluate(e => { e.scrollTop = 0; }); await drawnAfter(page, 50); await page.keyboard.press('Escape'); expect((await told(page)).at(-1).seen).toContain('backup'); expect(await fresh(page), 'and those between, which nobody saw').not.toEqual([]);
});
test('the heading and the last link stay in view while the list scrolls, and the arrows scroll it', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 320 }); await open(page, HTML, { css: `${CSS} [data-el="note"] { height: 60px }` }); await lib(page, 'for (let i = 0; i < 9; i++) add(past, `Invoice ${i}`)'); await button(page).focus(); await page.keyboard.press('Enter'); await drawn(page);
  const b = (await box(page).boundingBox())!; expect(b.y + b.height).toBeLessThanOrEqual(312.5); for (const part of ['heading', 'settings']) { const r = (await page.locator(`#past [data-el="${part}"]`).boundingBox())!; expect(r.y).toBeGreaterThanOrEqual(b.y); expect(r.y + r.height).toBeLessThanOrEqual(b.y + b.height); }
  await page.keyboard.press('Tab'); await page.keyboard.press('ArrowDown'); await expect.poll(() => page.locator('#past [data-el="list"]').evaluate(e => e.scrollTop)).toBeGreaterThan(0);
});
test('add: on top, new, with its kind, its value and its time in the language of the page; the oldest go over data-most', async ({ page }) => {
  await open(page, HTML.replace('id="past"', 'id="past" data-most="5" lang="en-GB"'), { css: CSS }); await lib(page, "add(past, 'The oven report is there', { value: 'ovens', kind: 'info', when: new Date(2026, 11, 28, 6, 5) }).id = 'mine'");
  expect((await words(page))[0]).toBe('The oven report is there'); const one = page.locator('#mine'); await expect(one).toHaveAttribute('data-kind', 'info'); await expect(one).toHaveAttribute('data-value', 'ovens'); await expect(one.locator('time')).toHaveText('28 Dec, 06:05'); await expect(button(page)).toHaveAccessibleName('Notes 3 new');
  expect(await one.locator('time').getAttribute('datetime')).toBe(await page.evaluate(() => new Date(2026, 11, 28, 6, 5).toISOString()));
  await lib(page, "add(past, 'One more')"); expect(await words(page)).toEqual(['One more', 'The oven report is there', 'The reminder for invoice 1042 did not go out', 'All customers are saved in a file', 'Milk is off the list']);
});
test('one that comes while a person reads further down moves nothing under the eye', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 320 }); await open(page, HTML, { css: `${CSS} [data-el="note"] { height: 60px }` }); await button(page).click(); await drawn(page); await page.locator('#past [data-el="list"]').evaluate(e => { e.scrollTop = 40; }); const y = async () => (await notes(page).last().boundingBox())!.y, was = await y(); await lib(page, "add(past, 'One more')"); await drawn(page); expect(Math.abs(await y() - was)).toBeLessThan(1);
});
test('drop: what is not true any more goes; the focus that was in it goes to the list, and with the last one to the button', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await button(page).click(); await page.locator('#past [data-el="go"]').focus(); await lib(page, 'drop(past, 1042)'); expect(await at(page)).toBe('list'); expect((await words(page))[0]).toBe('All customers are saved in a file'); await expect(button(page)).toHaveAccessibleName('Notes 1 new'); await expect(page.getByText('No notes yet')).toBeHidden();
  await lib(page, "for (const v of ['backup', 'milk', 'space']) drop(past, v)"); expect(await at(page)).toBe('opener'); await expect(page.getByText('No notes yet')).toBeVisible(); await expect(page.locator('#past [data-el="list"]')).toBeHidden(); await lib(page, "add(past, 'One more')"); await expect(page.getByText('No notes yet')).toBeHidden(); await expect(page.locator('#past [data-el="list"]')).toBeVisible();
});
test('what several notes say is kept; the one that is taken back goes, and one that is closed stays', async ({ page }) => {
  await open(page, `${HTML}${NOTES}`, { css: CSS }); const take = page.locator('[data-notes]'); await take.click(); await take.evaluate(e => { (e as HTMLElement).dataset.text = 'Rye is off the list'; (e as HTMLElement).dataset.value = 'rye'; }); await take.click();
  await expect.poll(() => words(page)).toEqual(['Rye is off the list', 'Milk is off the list', ...['The reminder for invoice 1042 did not go out', 'All customers are saved in a file', 'Milk is off the list', 'Nearly full: 9 of 10 GB are used']]);
  expect((await told(page)).filter(t => t.of === 'past')).toEqual([{ of: 'past', came: true, text: 'Milk is off the list', value: 'milk' }, { of: 'past', came: true, text: 'Rye is off the list', value: 'rye' }]);
  await page.locator('#news [data-el="note"]:visible').nth(1).locator('[data-el="action"]').click(); await expect.poll(async () => (await words(page)).slice(0, 2), 'the older note with the same words is of another day, and stays').toEqual(['Rye is off the list', 'The reminder for invoice 1042 did not go out']); expect(await words(page)).toContain('Milk is off the list');
  await page.locator('#news [data-el="note"]:visible [data-el="close"]').click(); await drawnAfter(page, 30); expect((await words(page))[0]).toBe('Rye is off the list');
});
test('what a toast says is kept too, and goes with its Undo', async ({ page }) => {
  await open(page, `${HTML}${TOAST}`, { css: CSS }); await page.locator('#save').click(); await expect.poll(async () => (await words(page))[0]).toBe('Saved to Friday'); await page.locator('#said [data-el="action"]').click(); await expect.poll(async () => (await words(page))[0]).toBe('The reminder for invoice 1042 did not go out');
});
test('the app says no: to one that comes, to the note over the page, and to its Undo', async ({ page }) => {
  await open(page, `${HTML}${NOTES}`, { css: CSS }); await page.evaluate(() => { (window as any).no = (d: any) => d.came; }); await page.locator('[data-notes]').click(); await drawnAfter(page, 30); await expect(notes(page)).toHaveCount(4);
  await page.evaluate(() => { (window as any).no = (d: any) => d.open === true; }); await page.locator('[data-notes]').click(); await drawnAfter(page, 30); await expect(notes(page), 'nobody saw it, so nothing is there to read again').toHaveCount(4);
  await page.evaluate(() => { (window as any).no = (d: any) => d.why === 'action'; }); await page.locator('[data-notes]').click(); await expect(notes(page)).toHaveCount(5); await page.locator('#news [data-el="action"]:visible').first().click(); await drawnAfter(page, 30); await expect(notes(page), 'the Undo is on its way').toHaveCount(5);
});
test('a link in it closes the box, and with Ctrl it does not', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await button(page).click(); await page.evaluate(() => (window as any).one('[data-el="go"]').addEventListener('click', (e: Event) => e.preventDefault())); await page.locator('#past [data-el="go"]').click({ modifiers: ['Control'] }); await expect(box(page)).toBeVisible(); await page.locator('#past [data-el="go"]').evaluate(e => { (e as HTMLAnchorElement).target = '_blank'; }); await page.locator('#past [data-el="go"]').click(); await expect(box(page)).toBeVisible(); await page.locator('#past [data-el="go"]').evaluate(e => e.removeAttribute('target')); await page.locator('#past [data-el="go"]').click(); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('opener');
});
test('opened and closed again in one go: each opening counts for itself', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await lib(page, "const box = one('#notes-kept'); box.showPopover(); box.hidePopover();"); expect(await fresh(page)).toEqual([]); await lib(page, "add(past, 'One more', { value: 'more' }); const box = one('#notes-kept'); box.showPopover(); box.hidePopover();"); expect((await told(page)).at(-1).seen).toEqual(['more']);
});
test('with data-controlled the app draws: the library tells what was seen and writes nothing', async ({ page }) => {
  await open(page, `${HTML.replace('id="past"', 'id="past" data-controlled').replace('id="notes-kept" popover', 'id="notes-kept" popover data-controlled')}${NOTES}`, { css: CSS }); const html = () => page.locator('#past [data-el="list"]').evaluate(e => e.outerHTML), was = await html();
  await button(page).click(); await drawn(page); await page.keyboard.press('Escape'); expect((await told(page)).at(-1)).toEqual({ of: 'notes-kept', open: false, seen: ['1042', 'backup'] }); await page.locator('[data-notes]').click(); await expect.poll(async () => (await told(page)).some(t => t.came)).toBe(true); expect(await page.evaluate(() => { const w = window as any; return w.lib['old-notes'].add(w.one('#past'), 'x'); })).toBe(null); expect(await html()).toBe(was);
});
test('what a screen reader hears: a dialog and a list with a name, and the word New in a note', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await button(page).click(); await expect(page.getByRole('dialog', { name: 'Notes' })).toBeVisible(); await expect(page.getByRole('list', { name: 'Notes' }).getByRole('listitem')).toHaveCount(4); await expect(page.getByRole('listitem').first()).toContainText('New');
});
test('axe finds nothing: closed, open, and with nothing in it', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const axe = async () => (await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast', 'heading-order']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  expect(await axe()).toEqual([]); await button(page).click(); await drawn(page); expect(await axe()).toEqual([]); await lib(page, "for (const v of ['1042', 'backup', 'milk', 'space']) drop(past, v)"); expect(await axe()).toEqual([]);
});
test('the app takes the view away while the box is open: what was in view counts, and no other', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 320 }); await open(page, `<div id="view">${HTML}</div>`, { css: `${CSS} [data-el="note"] { height: 60px }` }); await lib(page, 'for (let i = 0; i < 9; i++) add(past, `Invoice ${i}`, { value: i })'); await button(page).click(); await drawnAfter(page, 50);
  await page.evaluate(() => { (window as any).one('#view').style.display = 'none'; }); await expect(box(page)).toBeHidden(); await expect.poll(async () => (await fresh(page)).length).toBeLessThan(11); expect((await fresh(page)).length).toBeGreaterThan(5); expect(await fresh(page)).toContain('backup'); expect((await told(page)).at(-1).seen.slice(0, 2)).toEqual(['8', '7']);
});
test('the focus goes past the box: it closes, and lies over nothing', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await button(page).focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Shift+Tab'); await drawnAfter(page, 30); expect(await at(page)).toBe('before'); await expect(box(page)).toBeHidden();
  await lib(page, "for (const v of ['1042', 'backup', 'milk', 'space']) drop(past, v); one('[data-el=\"settings\"]').remove()"); await button(page).focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await drawnAfter(page, 30); expect(await at(page)).toBe('next'); await expect(box(page)).toBeHidden();
});
test('a press on the heading keeps the box, also where the main place of the page takes the focus', async ({ page }) => {
  await open(page, `<main tabindex="-1">${HTML}</main>`, { css: CSS }); await button(page).click(); await page.locator('#past [data-el="list"]').focus(); await page.locator('#past [data-el="heading"]').click(); await drawnAfter(page, 30); await expect(box(page)).toBeVisible();
});
test('the Undo of a toast takes its own note out: with spaces round its words, and none of before when the app refused the last one', async ({ page }) => {
  await open(page, `${HTML}${TOAST.replace('Saved to Friday"', ' Saved to Friday "')}`, { css: CSS }); const undo = page.locator('#said [data-el="action"]'); await page.locator('#save').click(); await expect(notes(page)).toHaveCount(5); await undo.click(); await expect(notes(page)).toHaveCount(4);
  await page.locator('#save').click(); await expect(notes(page)).toHaveCount(5); await page.evaluate(() => { (window as any).no = (d: any) => d.came; }); await page.locator('#save').click(); await drawnAfter(page, 30); await undo.click(); await drawnAfter(page, 30); await expect(notes(page), 'the one of before stays').toHaveCount(5);
});
test('a toast whose words are empty in the markup: its note goes with its Undo too', async ({ page }) => {
  await open(page, `${HTML}${TOAST.replace('>Saved<', '><')}`, { css: CSS }); await page.locator('#save').click(); await expect(notes(page)).toHaveCount(5); await page.locator('#said [data-el="action"]').click(); await expect(notes(page)).toHaveCount(4);
});
test('a toast whose opener has no words: those that stand in the note are kept', async ({ page }) => {
  await open(page, `${HTML}${TOAST.replace(' data-text="Saved to Friday"', '')}`, { css: CSS }); await page.locator('#save').click(); await expect.poll(async () => (await words(page))[0]).toBe('Saved');
});
test('a note of a toast has the value that the app gives it, and one with none is not told', async ({ page }) => {
  await open(page, `${HTML}${TOAST}`, { css: CSS, app: "root.addEventListener('partchange', e => { if (e.detail.came && window.gives) e.detail.value = 'friday'; });" }); await page.locator('#save').click(); await expect(notes(page)).toHaveCount(5); await page.evaluate(() => { (window as any).gives = true; }); await page.locator('#save').click(); await expect(notes(page)).toHaveCount(6); await page.locator('#said [data-el="close"]').click();
  await button(page).click(); await drawn(page); await page.keyboard.press('Escape'); expect((await told(page)).at(-1).seen).toEqual(['friday', '1042', 'backup']);
});
test('a list that the app draws again while the box is open is followed too', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 320 }); await open(page, HTML, { css: `${CSS} [data-el="note"] { height: 60px }` }); await lib(page, 'for (let i = 0; i < 9; i++) add(past, `Invoice ${i}`, { value: i })'); await button(page).click(); await drawn(page); const list = page.locator('#past [data-el="list"]');
  await list.evaluate(e => e.replaceWith(e.cloneNode(true))); await list.evaluate(e => { e.scrollTop = e.scrollHeight; }); await drawnAfter(page, 50); await list.evaluate(e => { e.scrollTop = 0; }); await drawnAfter(page, 50); await page.keyboard.press('Escape'); expect((await told(page)).at(-1).seen).toContain('backup');
});
test('a window of 320 by 256 px, as at 400 percent: the list keeps a height, and the box scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 }); await open(page, `<div style="height: 90px"></div>${HTML}`, { css: `${CSS} [data-el="heading"] { padding: 16px } [data-el="settings"] { line-height: 48px }` }); await button(page).click(); await drawn(page); expect((await page.locator('#past [data-el="list"]').boundingBox())!.height).toBeGreaterThanOrEqual(48); const b = (await box(page).boundingBox())!; expect(b.y + b.height).toBeLessThanOrEqual(256); await page.locator('#past [data-el="settings"]').focus(); await expect(page.locator('#past [data-el="settings"]')).toBeInViewport();
});
