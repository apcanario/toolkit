// The dialog on the bare markup, and two boxes over each other: Escape closes the one on top, and the focus goes back two times.
// Read: www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ and /alertdialog/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

const dialog = (id: string, name: string, body: string, foot: string, more = '') => `<dialog data-part="dialog" id="${id}"${more}><div data-el="head"><h2 data-el="heading">${name}</h2><button type="button" data-el="close" id="${id}-x" aria-label="Close ${name}">x</button></div><div data-el="body" id="${id}-body">${body}</div><div data-el="foot">${foot}</div></dialog>`;
const opener = (of: string, id = `to-${of}`) => `<button type="button" data-opens="${of}" id="${id}">${id}</button>`;
const TEXT = '<p style="height: 1500px">Long words</p>';
const TWO = `<button type="button" id="page">Page</button>${opener('edit')}${dialog('edit', 'Mill Bakery', '<label>Name <input id="name"></label>', `<button type="button" data-el="close" id="edit-no">Cancel</button>${opener('drop')}`)}
${dialog('drop', 'Delete it?', '<p>41 invoices go away too.</p>', '<button type="button" data-el="close" id="keep">Keep it</button><button type="button" data-el="act" id="act">Delete it</button>', ' role="alertdialog" data-wide="small"')}`;
const CSS = 'dialog { border: 1px solid; background: #fff } dialog::backdrop { background: #0005 }';
const on = (page: Page) => page.evaluate(() => { const w = window as any, e = w.root.activeElement as HTMLElement; return e?.id || (e?.dataset.el ? `${e.dataset.el} of ${e.closest('dialog')?.id}` : e?.localName) || 'none'; });
const opened = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('dialog[open]')].map((d: Element) => d.id).join());
/** Escape by a key, and then two frames: the browser says `close` later. */
const escape = async (page: Page) => { await page.keyboard.press('Escape'); await drawn(page); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1024, height: 600 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('two over each other: Escape closes the one on top, and the focus goes back two times', async ({ page }) => {
    for (const by of ['key', 'mouse']) {
      const go = (id: string) => by === 'key' ? page.locator(id).focus().then(() => page.keyboard.press('Enter')) : page.locator(id).click();
      await open(page, TWO, { shadow, css: CSS }); await go('#to-edit'); expect([await opened(page), await on(page)], by).toEqual(['edit', 'name']); await page.locator('#name').fill('Mill');
      await go('#to-drop'); expect([await opened(page), await on(page)]).toEqual(['edit,drop', 'keep']); await escape(page); expect([await opened(page), await on(page)], 'the first Escape').toEqual(['edit', 'to-drop']); await expect(page.locator('#name')).toHaveValue('Mill');
      await escape(page); expect([await opened(page), await on(page)], 'the second Escape').toEqual(['', 'to-edit']); expect(await told(page)).toEqual([['edit', true], ['drop', true], ['drop', false], ['edit', false]].map(([of, open]) => ({ of, open })));
    }
  });
  test('the one on top holds the focus, and nothing under it can be pressed; a button closes the top one alone', async ({ page }) => {
    await open(page, TWO, { shadow, css: CSS }); await page.locator('#to-edit').click(); await page.locator('#to-drop').click();
    for (const want of ['act', 'drop-x', 'keep']) { await page.keyboard.press('Tab'); expect(await on(page)).toBe(want); } for (const want of ['drop-x', 'act', 'keep']) { await page.keyboard.press('Shift+Tab'); expect(await on(page)).toBe(want); }
    const under = (await page.locator('#edit-x').boundingBox())!; await page.mouse.click(under.x + 4, under.y + 4); expect(await opened(page), 'a click on the one under it').toBe('edit,drop');
    await page.locator('#keep').click(); await drawn(page); expect([await opened(page), await on(page)]).toEqual(['edit', 'to-drop']); for (const want of ['edit-x', 'name', 'edit-no']) { await page.keyboard.press('Tab'); expect(await on(page), 'the focus stays in the one that is left').toBe(want); }
  });
  test('the opener went away: another one, and with none the box under it', async ({ page }) => {
    await open(page, TWO, { shadow, css: CSS }); await page.locator('#to-edit').click(); await page.locator('#to-drop').click(); await page.locator('#to-drop').evaluate(e => e.remove()); await escape(page); expect([await opened(page), await on(page)]).toEqual(['edit', 'edit-x']);
    await page.locator('#to-edit').evaluate(e => { e.outerHTML = e.outerHTML; }); await escape(page); expect(await on(page), 'drawn again, with its id').toBe('to-edit');
    await open(page, `${opener('a', 'one')}${opener('a', 'two')}${dialog('a', 'A', '', '<button data-el="close">Done</button>')}`, { shadow, css: CSS }); await page.locator('#two').click(); await page.locator('#two').evaluate(e => { e.outerHTML = e.outerHTML; }); await escape(page); expect(await on(page), 'the same one of two').toBe('two');
  });
});
test('two sheets over each other do the same', async ({ page }) => {
  await open(page, TWO.replaceAll('data-part="dialog"', 'data-part="sheet"'), { css: CSS }); await page.locator('#to-edit').click(); await page.locator('#to-drop').click(); expect(await opened(page)).toBe('edit,drop'); await escape(page); expect([await opened(page), await on(page)]).toEqual(['edit', 'to-drop']); await escape(page); expect([await opened(page), await on(page)]).toEqual(['', 'to-edit']);
});
test('where the focus goes first', async ({ page }) => {
  const foot = '<button type="button" data-el="close" id="done">Done</button><button type="button" id="more">More</button>';
  for (const [what, html, want] of [
    ['the first field', dialog('d', 'D', '<p>Words</p><label>A <input id="a"></label>', foot), 'a'], ['words alone: the first button at the foot', dialog('d', 'D', '<p>Words</p>', foot), 'done'], ['what the app says', dialog('d', 'D', '<input id="a">', `${foot}<button autofocus id="b">B</button>`), 'b'],
    ['long words: the body, so the arrows scroll it', dialog('d', 'D', TEXT, foot), 'd-body'], ['a field under long words: the words come first', dialog('d', 'D', `${TEXT}<input id="a">`, foot), 'd-body'], ['a question: what changes nothing', dialog('d', 'D', '<p>Words</p>', '<button type="button" id="act">Delete</button><button type="button" data-el="close" id="keep">Keep</button>', ' role="alertdialog"'), 'keep'],
    ['a question with a field', dialog('d', 'D', '<input id="a">', '<button type="button" id="act">Delete</button><button type="button" data-el="close" id="keep">Keep</button>', ' role="alertdialog"'), 'keep'], ['no foot', '<dialog data-part="dialog" id="d" aria-label="D"><div data-el="body">Words</div><button data-el="close" id="x">x</button></dialog>', 'x'], ['the picked one of a set', dialog('d', 'D', '<input type="radio" name="r" id="r1" aria-label="1"><input type="radio" name="r" id="r2" checked aria-label="2">', foot), 'r2'],
  ] as const) { await open(page, `${opener('d')}${html}`, { css: CSS }); await page.locator('#to-d').click(); expect(await on(page), what).toBe(want); }
});
test('a body that scrolls can be read by key, and is no stop when it does not scroll any more', async ({ page }) => {
  await open(page, `${opener('d')}${dialog('d', 'Rules', TEXT, '<button data-el="close" id="done">Done</button>')}`, { css: CSS }); await page.locator('#to-d').click(); const body = page.locator('#d-body');
  await expect(page.getByRole('region', { name: 'Rules' })).toBeVisible(); await page.keyboard.press('End'); await expect.poll(() => body.evaluate(e => e.scrollTop)).toBeGreaterThan(800); for (const id of ['#d-x', '#done']) await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
  await body.evaluate(e => { e.innerHTML = '<p>Short</p>'; }); await drawn(page); await expect(body).not.toHaveAttribute('tabindex'); await expect(body).not.toHaveAttribute('role'); await body.evaluate(e => { e.querySelector('p')!.style.height = '1500px'; }); await expect(body, 'and again').toHaveAttribute('tabindex', '0');
});
test('the body stops to scroll: what the app wrote on it stays, and the focus stays in the dialog', async ({ page }) => {
  await open(page, `${opener('d')}${dialog('d', 'Rules', TEXT, '<button data-el="close" id="done">Done</button>').replace('data-el="body"', 'data-el="body" role="group" aria-label="All rules"')}`, { css: CSS }); await page.locator('#to-d').click(); expect(await on(page)).toBe('d-body');
  await page.locator('#d-body').evaluate(e => { e.innerHTML = '<p>Short</p>'; }); await drawn(page); expect(await on(page)).toBe('done'); await expect(page.getByRole('group', { name: 'All rules' })).toBeVisible(); await expect(page.locator('#d-body')).not.toHaveAttribute('tabindex');
});
test('the app draws the dialog again when it hears that it opens: the new one opens', async ({ page }) => {
  await open(page, `<div id="round">${TWO}</div>`, { css: CSS, app: `one('#round').addEventListener('partchange', e => { if (e.detail.open) e.target.outerHTML = e.target.outerHTML; });` }); await page.locator('#to-edit').click(); await drawn(page); expect([await opened(page), await on(page)]).toEqual(['edit', 'name']); await escape(page); expect([await opened(page), await on(page)]).toEqual(['', 'to-edit']);
});
test('the opener is in a menu that closes with the press, or stood in a panel beside the page and is gone', async ({ page }) => {
  await open(page, `<button type="button" id="more" popovertarget="m">More</button><div id="m" popover>${opener('drop')}</div>${TWO.slice(TWO.indexOf('<dialog data-part="dialog" id="drop"'))}`, { css: CSS }); await page.locator('#more').click(); await page.locator('#to-drop').click(); expect(await on(page)).toBe('keep'); await escape(page); expect(await on(page), 'the button of the menu').toBe('more');
  await open(page, `<div data-el="frame"><div data-el="page">${opener('p')}</div><dialog data-part="side-panel" id="p"><h2 data-el="heading" id="name">P</h2>${opener('drop')}</dialog></div>${TWO.slice(TWO.indexOf('<dialog data-part="dialog" id="drop"'))}`, { css: CSS }); await page.locator('#to-p').click(); await page.locator('#to-drop').click(); await page.locator('#to-drop').evaluate(e => e.remove()); await escape(page); expect(await on(page), 'the panel').toBe('name');
});
test('a click beside it closes it when nothing is lost by that: no field, no question', async ({ page }) => {
  const foot = '<button data-el="close">Done</button>';
  for (const [what, html, left] of [['words', dialog('d', 'D', '<p>Words</p>', foot), ''], ['a field', dialog('d', 'D', '<input aria-label="A">', foot), 'd'], ['a question', dialog('d', 'D', '<p>Words</p>', foot, ' role="alertdialog"'), 'd'], ['the app says so', dialog('d', 'D', '<input aria-label="A">', foot, ' closedby="any"'), '']] as const) {
    await open(page, `${opener('d')}${html}`, { css: CSS }); await page.locator('#to-d').click(); await page.mouse.click(5, 5); await drawn(page); expect(await opened(page), what).toBe(left); if (left) { await escape(page); expect(await opened(page), `${what}, and Escape`).toBe(''); } else expect(await on(page)).toBe('to-d');
  }
  // a browser that does not know `closedby`
  await page.addInitScript(() => { delete (HTMLDialogElement.prototype as any).closedBy; const set = Element.prototype.setAttribute; Element.prototype.setAttribute = function (name, value) { set.call(this, name === 'closedby' ? 'data-was' : name, value); }; const get = Element.prototype.getAttribute; Element.prototype.getAttribute = function (name) { return get.call(this, name === 'closedby' ? 'data-was' : name); }; });
  for (const [body, left] of [['<p>Words</p>', ''], ['<input aria-label="A">', 'd']]) { await open(page, `${opener('d')}${dialog('d', 'D', body, foot)}`, { css: CSS }); await page.locator('#to-d').click(); await page.mouse.click(5, 5); await drawn(page); expect(await opened(page), 'an old browser').toBe(left); }
});
test('the app says no: to the opener, to each way out; and it hears what the button said', async ({ page }) => {
  await open(page, TWO, { css: CSS }); await page.evaluate(() => { (window as any).no = () => true; }); await page.locator('#to-edit').click(); expect(await opened(page)).toBe('');
  await page.evaluate(() => { (window as any).no = (d: any) => !d.open; }); await page.locator('#to-edit').click(); await page.locator('#edit-x').click(); await page.locator('#name').press('Escape'); await drawn(page); expect(await opened(page)).toBe('edit'); expect((await told(page)).map((d: any) => d.open)).toEqual([true, true, false, false]);
  await page.evaluate(() => { (window as any).no = null; (window as any).one('#edit-no').value = 'no'; }); await page.locator('#edit-no').click(); expect(await page.evaluate(() => (window as any).one('#edit').returnValue)).toBe('no');
  await page.evaluate(() => { const w = window as any; w.lib.dialog.show(w.one('#drop'), w.one('#page')); }); expect(await on(page), 'your own code opens it').toBe('keep'); await page.evaluate(() => (window as any).one('#drop').close()); await drawn(page); expect(await on(page), 'back to what your code named').toBe('page');
});
for (const [width, height] of [[1440, 900], [1024, 600], [390, 844], [320, 256]]) test(`at ${width} by ${height} it is in the middle and whole, in each size, and the page behind it stays; from right to left too`, async ({ page }) => {
  for (const [size, px] of [['small', 400], ['', 560], ['large', 800], ['huge', 1120], ['full', 9999]] as const) for (const body of [TEXT, '<p>Words</p>']) {
    await page.setViewportSize({ width, height }); await open(page, `${opener('d')}${dialog('d', 'D', body, '<button data-el="close" id="done">Done</button>', size && ` data-wide="${size}"`)}<p style="height: 3000px">Page</p>`, { css: `* { margin: 0 } ${CSS}`, dir: size === 'large' ? 'rtl' : '' }); await page.locator('#to-d').click();
    const r = (await page.locator('#d').boundingBox())!, name = `${size || 'medium'} at ${width}, ${body.length}`, free = size === 'full' ? 0 : 16, wide = Math.min(px, width - 2 * free); expect(Math.abs(r.width - wide), name).toBeLessThan(1); expect(Math.abs(r.x * 2 + r.width - width), name).toBeLessThan(1.5); expect(Math.abs(r.y * 2 + r.height - height), name).toBeLessThan(1.5); expect(r.height, name).toBeLessThanOrEqual(height - 2 * free + .5);
    if (body === TEXT || size === 'full') expect(r.height, name).toBeGreaterThanOrEqual(height - 2 * free - 1);
    await page.locator('#done').scrollIntoViewIfNeeded(); await expect(page.locator('#done'), name).toBeInViewport({ ratio: .98 }); await page.mouse.move(2, 2); await page.mouse.wheel(0, 300); await drawn(page); expect(await page.evaluate(() => scrollY), name).toBe(0);
  }
});
test('data-controlled: the library writes nothing and asks', async ({ page }) => {
  await open(page, TWO.replace('data-part="dialog" id="edit"', 'data-part="dialog" id="edit" data-controlled aria-label="E"'), { css: CSS, app: `one('#edit').addEventListener('partchange', e => { if (e.target.id === 'edit' && e.detail.open) one('#edit').showModal(); });` }); const was = await page.locator('#edit').evaluate(e => e.outerHTML);
  await page.locator('#to-edit').click(); await page.locator('#edit-no').click(); await escape(page); expect(await opened(page)).toBe('edit'); expect((await told(page)).map((d: any) => d.open)).toEqual([true, false, false]); expect(await page.locator('#edit').evaluate(e => e.outerHTML.replace(' open=""', ''))).toBe(was);
});
test('axe finds nothing in the bare markup: closed, a form, a question, and long words', async ({ page }) => {
  await open(page, `<main><h1>Customers</h1>${bare('dialog')}</main>`, { css: CSS }); const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await page.getByRole('button', { name: 'New customer' }).click(); await expect(page.getByRole('dialog', { name: 'New customer' })).toBeVisible(); expect(await faults()).toEqual([]); await page.locator('#new-customer [data-el="body"]').evaluate(e => { e.innerHTML = '<p style="height: 1500px">Words</p>'; }); await drawn(page); expect(await faults()).toEqual([]); await escape(page);
  await page.getByRole('button', { name: 'Delete' }).click(); const ask = page.getByRole('alertdialog', { name: 'Delete Mill Bakery?' }); await expect(ask).toHaveAccessibleDescription(/41 invoices/); await expect(page.getByRole('button', { name: 'Keep it' })).toBeFocused(); expect(await faults()).toEqual([]);
});
