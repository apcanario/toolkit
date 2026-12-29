// The small question on the bare markup: it opens at the button that was pressed with the focus on the one that changes nothing, and tells the app what a person means.
// The keys of a dialog are those of www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/, but for the way out: the page stays in use.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawnAfter } from './drawn';

const BOX = bare('small-question').replace(/^<button.*?<\/button>\n/, ''), NAMES: Record<string, string> = { a: 'Mill', b: 'Quay', c: 'Fair' };
const ROW = (id: string) => `<li id="row-${id}"><a href="#${id}" id="link-${id}">${NAMES[id]}</a> <button type="button" id="${id}" popovertarget="sure" value="${id}" data-name="${NAMES[id]}">Delete</button></li>`;
const LIST = `<button type="button" id="before">Before</button><ul id="list">${Object.keys(NAMES).map(ROW).join('')}</ul>${BOX}<button type="button" id="after">After</button>`;
const sure = (page: Page) => page.locator('#sure'), keep = (page: Page) => page.locator('[data-el="keep"]'), act = (page: Page) => page.locator('[data-el="act"]');
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.id || e.dataset.el : ''; });
/** What the app does with a yes: `take(id)` takes the row away. */
const APP = (does: string) => `window.take = id => root.getElementById('row-' + id)?.remove(); root.addEventListener('partchange', e => { const d = e.detail; if (d.yes) { ${does} } });`;
const heard = async (page: Page) => (await told(page)).map(({ of, at, until, ...rest }) => rest);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 700, height: 600 } });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root' : 'in the document'}: all by key: it opens with the focus on the one that changes nothing, Tab goes to the other one, Enter answers, and the focus is back`, async ({ page }) => {
  await open(page, LIST, { shadow }); await page.locator('#b').focus(); await expect(page.locator('#b')).toHaveAttribute('aria-expanded', 'false'); await expect(page.locator('#b')).toHaveAttribute('aria-haspopup', 'dialog');
  await page.keyboard.press('Enter'); await expect(sure(page)).toBeVisible(); expect(await at(page)).toBe('keep'); expect(await page.evaluate(() => ['a', 'b', 'c'].map(id => (window as any).one('#' + id).ariaExpanded))).toEqual(['false', 'true', 'false']);
  await page.keyboard.press('Enter'); await expect(sure(page)).toBeHidden(); expect(await at(page)).toBe('b'); await expect(page.locator('#b')).toHaveAttribute('aria-expanded', 'false');
  expect(await heard(page), 'nothing was done').toEqual([{ open: true, value: 'b' }, { open: false, value: 'b' }]);
  await page.keyboard.press('Space'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('act'); await page.keyboard.press('Space'); await expect(sure(page)).toBeHidden(); expect(await at(page)).toBe('b');
  expect(await heard(page)).toEqual([{ open: true, value: 'b' }, { yes: true, value: 'b' }, { open: false, value: 'b' }]); await expect(keep(page)).not.toHaveAttribute('autofocus');
});
test('Escape is a no and is for this box alone, Tab goes out of it and closes it, and so does a click beside it', async ({ page }) => {
  await open(page, `<dialog id="round">${LIST}</dialog>`); await page.evaluate(() => (document.querySelector('#round') as HTMLDialogElement).showModal());
  await page.locator('#a').click(); expect(await at(page)).toBe('keep'); await page.keyboard.press('Escape'); await expect(sure(page)).toBeHidden(); expect(await at(page)).toBe('a'); await expect(page.locator('#round')).toBeVisible();
  await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await expect(sure(page)).toBeHidden(); expect(await at(page), 'what stands after the button').toBe('link-b');
  await page.locator('#a').click(); await page.mouse.click(600, 500); await expect(sure(page)).toBeHidden(); expect((await heard(page)).filter(e => 'yes' in e)).toEqual([]);
});
test('one box for many buttons: it hangs on the one that was pressed, and its words name the thing', async ({ page }) => {
  await open(page, LIST, { css: 'li { height: 50px }' });
  for (const id of ['a', 'c']) {
    await page.locator(`#${id}`).click(); await drawnAfter(page, 30); await expect(page.locator('[data-el="ask"]')).toHaveText(`Delete ${NAMES[id]}?`); await expect(page.getByRole('dialog', { name: `Delete ${NAMES[id]}?` })).toHaveAccessibleDescription('Nobody can bring it back.');
    const button = (await page.locator(`#${id}`).boundingBox())!, box = (await sure(page).boundingBox())!; expect(Math.round(box.y - button.y - button.height)).toBe(4); expect(Math.round(box.x)).toBe(Math.round(button.x)); await page.keyboard.press('Escape');
  }
  await page.evaluate(() => { (window as any).one('#a').dataset.name = '$& and {name}'; }); await page.locator('#a').click(); await expect(page.locator('[data-el="ask"]')).toHaveText('Delete $& and {name}?');
});
test('a held Enter does not answer what it has opened', async ({ page }) => {
  await open(page, LIST); await page.locator('#a').focus(); await page.keyboard.down('Enter'); await expect(sure(page)).toBeVisible(); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter');
  await expect(sure(page)).toBeVisible(); expect(await heard(page)).toEqual([{ open: true, value: 'a' }]);
});
test('the thing goes with the answer: the focus goes to the next one, at the end to the one before, and with none left to nothing here', async ({ page }) => {
  await open(page, LIST, { app: APP('take(d.value);') }); const yes = async (id: string) => { await page.locator(`#${id}`).click(); await act(page).click(); await expect(sure(page)).toBeHidden(); };
  await yes('b'); await expect.poll(() => at(page)).toBe('c'); await yes('c'); await expect.poll(() => at(page)).toBe('a'); await yes('a'); await expect(page.locator('#list li')).toHaveCount(0); await expect.poll(() => at(page)).toBe('');
});
test('the thing goes later: the focus goes on then, but not when the person did', async ({ page }) => {
  await open(page, LIST, { app: APP('') }); const yes = async (id: string) => { await page.locator(`#${id}`).click(); await act(page).click(); expect(await at(page)).toBe(id); }, take = (id: string) => page.evaluate(id => (window as any).take(id), id);
  await yes('a'); await drawnAfter(page, 50); await take('a'); await expect.poll(() => at(page)).toBe('b');
  await yes('b'); await page.locator('#after').focus(); await page.mouse.click(600, 500); await take('b'); await drawnAfter(page, 50); expect(await at(page)).toBe('');
  await open(page, LIST, { app: APP('') }); await yes('a'); await page.mouse.click(600, 500); await drawnAfter(page, 50); await take('a'); await drawnAfter(page, 50); expect(await at(page)).toBe('');
});
test('a person who let go with no press, or went on and then let go, is not called back', async ({ page }) => {
  for (const on of [false, true]) {
    await open(page, LIST, { app: APP('') }); await page.locator('#b').click(); await act(page).click(); expect(await at(page)).toBe('b'); if (on) await page.locator('#after').focus(); await page.evaluate(() => (window as any).root.activeElement.blur()); await drawnAfter(page, 50); await page.evaluate(() => (window as any).take('b')); await drawnAfter(page, 50); expect(await at(page)).toBe('');
  }
});
test('the browser tells late that the box is closed: a person who let go meanwhile is not called back', async ({ page }) => {
  await open(page, LIST, { app: `{ const add = root.addEventListener.bind(root); window.held = []; root.addEventListener = (type, f, how) => add(type, type === 'toggle' ? e => { if (e.newState === 'closed') held.push(() => f(e)); else f(e); } : f, how); }` + APP('') });
  await page.locator('#b').click(); await act(page).click(); expect(await at(page)).toBe('b'); await page.mouse.click(600, 500);
  await page.evaluate(() => { (window as any).take('b'); for (const f of (window as any).held) f(); }); await drawnAfter(page, 50); expect(await page.evaluate(() => (window as any).held.length)).toBeGreaterThan(0); expect(await at(page)).toBe('');
});
test('the app draws the whole list again: the focus is at the place where the thing was', async ({ page }) => {
  await open(page, LIST, { app: APP(`const list = root.getElementById('list'), html = list.innerHTML; list.innerHTML = html; take(d.value);`) }); await page.locator('#b').click(); await act(page).click(); await expect.poll(() => at(page)).toBe('c');
});
test('with no such button in the row that comes next the focus goes to what one can press there', async ({ page }) => {
  await open(page, `<ul>${ROW('a')}<li hidden><a href="#x" id="gone">x</a></li><li><a href="#y" id="next">y</a></li></ul>${BOX}`, { app: APP('take(d.value);') }); await page.locator('#a').click(); await act(page).click(); await expect.poll(() => at(page)).toBe('next');
  await open(page, `<ul><li><a href="#y" id="next">y</a></li>${ROW('a')}</ul>${BOX}`, { app: APP('take(d.value);') }); await page.locator('#a').click(); await act(page).click(); await expect.poll(() => at(page), 'it was the last one').toBe('next');
});
test('a write that takes time: the box stays and says so, a second press does nothing, and it closes when it is done', async ({ page }) => {
  await open(page, LIST, { app: APP(`d.until = new Promise((yes, no) => Object.assign(window, { yes, fail: no }));`) }); await page.locator('#a').click(); await act(page).click();
  await expect(sure(page)).toHaveAttribute('data-is', 'work'); await expect(page.locator('[data-el="start"]')).toBeVisible(); for (const one of [keep(page), act(page)]) { await expect(one).toHaveAttribute('aria-disabled', 'true'); await one.click({ force: true }); } expect((await heard(page)).filter(e => e.yes).length).toBe(1); await expect(sure(page)).toBeVisible();
  await page.evaluate(() => { (window as any).take('a'); (window as any).yes(); }); await expect(sure(page)).toBeHidden(); await expect.poll(() => at(page)).toBe('b');
});
test('a bad end says so and leaves the box open; the next try can be good; a false is a bad end too', async ({ page }) => {
  await open(page, LIST, { app: APP(`d.until = new Promise((yes, no) => Object.assign(window, { yes, fail: no }));`) }); await page.locator('#a').click();
  for (const end of ['fail(new Error("x"))', 'yes(false)']) { await act(page).click(); await expect(sure(page)).toHaveAttribute('data-is', 'work'); await page.evaluate(end => (0, eval)(end), end); await expect(sure(page)).toHaveAttribute('data-is', 'failed'); await expect(page.locator('[data-el="failed"]')).toBeVisible(); await expect(act(page)).toHaveAttribute('aria-disabled', 'false'); }
  await act(page).click(); await expect(page.locator('[data-el="failed"]')).toBeHidden(); await page.evaluate(() => (window as any).yes()); await expect(sure(page)).toBeHidden(); expect(await at(page)).toBe('a');
});
test('closed while it is being written, and opened for another thing: the end of the first one does not close it', async ({ page }) => {
  await open(page, LIST, { app: APP(`d.until = new Promise((yes, no) => Object.assign(window, { yes, fail: no }));`) }); await page.locator('#a').click(); await act(page).click(); await page.keyboard.press('Escape'); await expect(sure(page)).toBeHidden();
  await page.locator('#b').click(); await expect(sure(page)).not.toHaveAttribute('data-is'); await expect(act(page)).toHaveAttribute('aria-disabled', 'false'); await page.evaluate(() => (window as any).yes()); await drawnAfter(page, 50); await expect(sure(page)).toBeVisible(); await expect(sure(page)).not.toHaveAttribute('data-is'); expect(await at(page)).toBe('keep');
});
test('the app says no: it does not open, or it stays open after a yes', async ({ page }) => {
  await open(page, LIST); await page.evaluate(() => { (window as any).no = (d: any) => d.open || d.yes; }); await page.locator('#a').click(); await drawnAfter(page, 30); await expect(sure(page)).toBeHidden(); await expect(keep(page)).not.toHaveAttribute('autofocus');
  await page.evaluate(() => { (window as any).no = (d: any) => d.yes; }); await page.locator('#a').click(); await act(page).click(); await expect(sure(page)).toBeVisible();
});
test('opened in code from a menu of a row: it hangs on the button of the row, and the focus goes to the button of the next one', async ({ page }) => {
  await open(page, bare('work-table').replace(/<th scope="row">(.*?)<\/th>/g, '<th scope="row"><a href="#x">$1</a></th>') + BOX, { app: `root.addEventListener('partchange', e => { const d = e.detail; if (d.value === 'void' && d.act) { d.act.dataset.name = 'invoice ' + d.row; lib['small-question'].show(one('#sure'), d.act); } if (d.yes) d.at.closest('tr').remove(); });` });
  await page.locator('button[value="1041"]').click(); await page.getByRole('menuitem', { name: 'Make it void' }).click(); await expect(page.locator('[data-el="ask"]')).toHaveText('Delete invoice 1041?'); expect(await at(page)).toBe('keep'); await act(page).click();
  await expect.poll(() => page.evaluate(() => (window as any).root.activeElement.value)).toBe('1039'); expect((await told(page)).find(e => e.yes)?.value).toBe('1041');
});
test('an app that draws the state: the library writes no word and no state, and says what a person answered', async ({ page }) => {
  await open(page, LIST.replace('data-part="small-question"', 'data-part="small-question" data-controlled')); await page.locator('#a').click(); expect(await at(page)).toBe('keep'); await expect(page.locator('[data-el="ask"]')).toHaveText('Delete this invoice?'); await expect(page.locator('#a')).not.toHaveAttribute('aria-expanded');
  await act(page).click(); expect((await heard(page)).filter(e => e.yes)).toEqual([{ yes: true, value: 'a' }]); await expect(sure(page)).toBeVisible(); await page.keyboard.press('Escape'); await expect(sure(page)).toBeHidden(); expect(await at(page)).toBe('a');
});
const SLOW = APP(`d.until = new Promise((yes, no) => Object.assign(window, { yes, fail: no }));`);
test('a button with no name brings the words of the markup back, and not those of the last thing', async ({ page }) => {
  await open(page, LIST.replace(' data-name="Quay"', '')); await page.locator('#a').click(); await expect(page.locator('[data-el="ask"]')).toHaveText('Delete Mill?'); await page.keyboard.press('Escape'); await page.locator('#b').click(); await expect(page.locator('[data-el="ask"]')).toHaveText('Delete this invoice?');
});
test('the thing goes before its write is done: the focus goes to the next one, and so it does when the person closed the box meanwhile', async ({ page, browserName }) => {
  const take = (id: string) => page.evaluate(id => (window as any).take(id), id), yes = () => page.evaluate(() => (window as any).yes());
  await open(page, LIST, { app: SLOW }); await page.locator('#b').click(); await act(page).click(); /* after a click WebKit goes from another place with Tab */ if (browserName === 'webkit') await keep(page).focus(); else await page.keyboard.press('Shift+Tab'); expect(await at(page)).toBe('keep'); await take('b'); await drawnAfter(page, 50); await yes(); await drawnAfter(page, 50); await expect(sure(page)).toBeHidden(); expect(await at(page)).toBe('c');
  for (const first of [take, yes]) {
    await open(page, LIST, { app: SLOW }); await page.locator('#a').click(); await act(page).click(); await page.keyboard.press('Escape'); expect(await at(page)).toBe('a'); await first('a'); await drawnAfter(page, 50); if (first === yes) await take('a'); await drawnAfter(page, 50); expect(await at(page)).toBe('b');
  }
});
test('opened again for the thing that is still being written: it says so, and nothing is done twice', async ({ page }) => {
  await open(page, LIST, { app: SLOW }); await page.locator('#a').click(); await act(page).click(); await page.keyboard.press('Escape'); await page.locator('#b').click(); await expect(act(page)).toHaveAttribute('aria-disabled', 'false'); await page.keyboard.press('Escape');
  await page.locator('#a').click(); await expect(sure(page)).toHaveAttribute('data-is', 'work'); await act(page).click({ force: true }); expect((await heard(page)).filter(e => e.yes).length).toBe(1); await page.evaluate(() => (window as any).yes()); await expect(sure(page)).toBeHidden(); await page.locator('#a').click(); await expect(act(page)).toHaveAttribute('aria-disabled', 'false');
});
test('the app draws the row of the thing again and it is still there: the focus is on its new button', async ({ page }) => {
  await open(page, LIST, { app: APP(`const row = root.getElementById('row-a'); row.outerHTML = row.outerHTML;`) }); await page.locator('#a').click(); await act(page).click(); await drawnAfter(page, 50); expect(await at(page)).toBe('a');
});
test('the button is off, or drawn again, during the write: the focus stays in the box, also after a bad end; after a good one it is on the button, or on the next one that is not off', async ({ page }) => {
  for (const [does, want] of [["one('#b').disabled = true", 'c'], ["one('#row-b').outerHTML += ''", 'b'], ["one('#list').innerHTML += ''", 'b']]) for (const later of [false, true]) {
    await open(page, LIST, { app: SLOW + `window.busy = () => { ${does}; };` + (later ? '' : `root.addEventListener('partchange', e => { if (e.detail.yes) window.busy(); });`) }); await page.locator('#b').click(); await act(page).click(); await drawnAfter(page, 50); if (later) await page.evaluate(() => (window as any).busy()); await drawnAfter(page, 50);
    expect(await at(page), does).toBe('act'); await page.evaluate(() => (window as any).yes(false)); await expect(sure(page)).toHaveAttribute('data-is', 'failed'); await drawnAfter(page, 50); expect(await at(page), does).toBe('act');
    await act(page).click(); await page.evaluate(() => (window as any).yes()); await expect(sure(page)).toBeHidden(); await expect.poll(() => at(page), does).toBe(want);
  }
});
test('axe finds nothing: open, on its way and after a bad end', async ({ page }) => {
  await open(page, `<main><h1>Page</h1>${LIST}</main>`, { app: APP(`d.until = new Promise((yes, no) => Object.assign(window, { yes, fail: no }));`), css: 'button { min-height: 28px }' });
  const clean = async (state: string) => expect((await new AxeBuilder({ page }).analyze()).violations.map(v => v.id), state).toEqual([]);
  await page.locator('#a').click(); await drawnAfter(page, 300); await clean('open'); await act(page).click(); await expect(page.locator('[data-el="start"]')).toBeVisible(); await clean('on its way'); await page.evaluate(() => (window as any).yes(false)); await expect(page.locator('[data-el="failed"]')).toBeVisible(); await clean('failed');
});
