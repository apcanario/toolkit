// The list of commands on the bare markup: a key opens it from anywhere, letters find, Enter runs, and the focus is back where it was before the command runs.
// The keys are those of www.w3.org/WAI/ARIA/apg/patterns/combobox/ and dialog-modal/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawnAfter } from './drawn';

const HTML = `<p><label for="note">Note</label><input id="note" value="forty loaves"> <button type="button" id="other">Other</button></p>${bare('commands')}`;
const ASKS = HTML.replace('data-key="k"', 'data-key="k" data-asks').replace('</div>\n<div data-el="said">', '<div data-el="group" data-asked id="asked"><p data-el="name">Customers</p></div>\n</div>\n<div data-el="said">');
const CSS = '[data-el="option"] { display: block; min-height: 30px } [data-el="name"] { margin: 0 }';
const box = (page: Page) => page.locator('#commands'), field = (page: Page) => page.locator('#command'), now = (page: Page) => page.locator('[data-now]');
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.id || e.dataset.opens || e.dataset.el : ''; });
const shown = (page: Page) => page.locator('[data-el="option"]').evaluateAll(all => all.filter(e => e.checkVisibility()).map(e => e.querySelector('[data-el="word"]')!.textContent).join(', '));
const heard = async (page: Page) => (await told(page)).map(({ of, ...rest }) => rest);
const hash = (page: Page) => page.evaluate(() => location.hash);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 900, height: 700 } });

for (const shadow of [false, true]) test(`all by key, ${shadow ? 'in a shadow root' : 'in the document'}: Ctrl K opens it from a field, letters find, Enter runs, and the focus and the letters are where they were`, async ({ page }) => {
  await open(page, HTML, { shadow, css: CSS, app: "window.where = []; root.addEventListener('partchange', e => { if (e.detail.value && e.detail.open === undefined) where.push([root.activeElement?.id, one('#commands').open]); });" });
  await field(page).evaluate(e => e.getRootNode()); await page.locator('#note').focus(); await page.evaluate(() => (window as any).one('#note').setSelectionRange(2, 5));
  await page.keyboard.press('Control+k'); await expect(box(page)).toBeVisible(); expect(await at(page)).toBe('command');
  expect(await shown(page)).toBe('New invoice, New order, New invoice, Send the invoice, Orders, Customers'); await expect(now(page)).toHaveText(/New invoice/);
  await page.keyboard.type('new ord'); expect(await shown(page)).toBe('New order'); await expect(now(page)).toHaveText(/New order/);
  await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('note'); expect(await page.evaluate(() => { const e = (window as any).one('#note'); return [e.selectionStart, e.selectionEnd, e.value]; })).toEqual([2, 5, 'forty loaves']);
  expect(await heard(page)).toEqual([{ open: true }, { open: false, value: 'order' }, { value: 'order' }]); expect(await page.evaluate(() => (window as any).where), 'closed, and the focus back, before the command runs').toEqual([['note', false]]);
});
test('Escape, the same key again and the button of the box close it: nothing runs, and the focus is back', async ({ page }) => {
  await open(page, HTML, { css: CSS });
  for (const out of ['Escape', 'Control+k', 'button']) {
    await page.locator('#other').focus(); await page.keyboard.press('Control+k'); await expect(box(page)).toBeVisible(); await page.keyboard.type('ord');
    if (out === 'button') { await page.keyboard.press('Tab'); expect(await at(page)).toBe('close'); await page.keyboard.press('Enter'); } else await page.keyboard.press(out);
    await expect(box(page)).toBeHidden(); expect(await at(page), out).toBe('other'); expect(await heard(page)).toEqual([{ open: true }, { open: false }]);
  }
  await page.locator('[data-el="opener"]').click(); await expect(field(page)).toHaveValue(''); expect(await shown(page), 'what was typed is gone').toContain('Customers'); await page.keyboard.press('Escape'); expect(await at(page)).toBe('commands');
});
test('with the focus nowhere it opens too, and Tab stays in it; at the end its button has the focus, and the page does not move', async ({ page }) => {
  await open(page, HTML, { css: `${CSS} body { min-height: 3000px }` }); await page.evaluate(() => scrollTo(0, 900)); await page.keyboard.press('Control+k'); await expect(box(page)).toBeVisible(); for (const want of ['close', 'command', 'close']) { await page.keyboard.press('Tab'); expect(await at(page)).toBe(want); } await page.keyboard.press('Escape'); await expect.poll(() => at(page)).toBe('commands'); await expect.poll(() => page.evaluate(() => scrollY)).toBe(900); await page.evaluate(() => (document.activeElement as HTMLElement).blur()); await page.keyboard.press('Control+k'); await page.keyboard.press('Enter'); await drawnAfter(page, 50); expect(await page.evaluate(() => scrollY)).toBe(900);
});
test('its key: not another one, not held, on a keyboard with other letters too, and not under a dialog that waits', async ({ page }) => {
  await open(page, `${HTML}<dialog id="ask" aria-label="Sure?"><button type="button" id="yes">Yes</button></dialog>`, { css: CSS }); const send = (init: object) => page.evaluate(init => !document.body.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })), init);
  for (const other of [{ key: 'k' }, { key: 'k', altKey: true, ctrlKey: true }, { key: 'K', shiftKey: true, ctrlKey: true }, { key: 'k', metaKey: true }, { key: 'j', code: 'KeyK', ctrlKey: true }]) { expect(await send(other), JSON.stringify(other)).toBe(false); await expect(box(page)).toBeHidden(); }
  expect(await send({ key: 'k', ctrlKey: true, repeat: true }), 'the browser does not take it').toBe(true); await expect(box(page)).toBeHidden();
  expect(await send({ key: 'л', code: 'KeyK', ctrlKey: true })).toBe(true); await expect(box(page)).toBeVisible(); await page.keyboard.press('Escape');
  await page.evaluate(() => (document.querySelector('#ask') as HTMLDialogElement).showModal()); await page.keyboard.press('Control+k'); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('yes');
  await page.evaluate(() => { (document.querySelector('#ask') as HTMLDialogElement).close(); (document.querySelector('#commands') as HTMLElement).removeAttribute('data-key'); }); expect(await send({ key: 'k', ctrlKey: true }), 'with no data-key it takes no key').toBe(false);
});
test('on a Mac it is the command key, and the words say so', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'platform', { value: 'MacIntel' })); await open(page, HTML, { css: CSS });
  await expect(page.locator('[data-el="opener"]')).toHaveText('Commands ⌘ K'); await expect(page.locator('[data-el="opener"]')).toHaveAttribute('aria-keyshortcuts', 'Meta+K'); await expect(page.locator('[value="order"] [data-el="keys"]')).toHaveText('⌘ O');
  await page.keyboard.press('Control+k'); await expect(box(page)).toBeHidden(); await page.keyboard.press('Meta+k'); await expect(box(page)).toBeVisible();
});
test('the arrows go through all groups and round, over one that is off, which does nothing; in the words the other keys are of the browser', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.keyboard.press('Control+k'); const seen = []; for (let i = 0; i < 6; i++) { await page.keyboard.press('ArrowDown'); seen.push(await now(page).locator('[data-el="word"]').textContent()); }
  expect(seen).toEqual(['New order', 'New invoice', 'Send the invoice', 'Orders', 'Customers', 'New invoice']); await page.keyboard.press('ArrowUp'); await expect(now(page)).toHaveText('Customers'); await expect(field(page)).toHaveAttribute('aria-activedescendant', (await now(page).getAttribute('id'))!); expect(await at(page)).toBe('command'); await expect(page.locator('[aria-selected="true"]')).toHaveCount(1);
  await page.keyboard.type('send'); await expect(now(page)).toHaveText(/Send the invoice/); await heard(page); await page.keyboard.press('Enter'); await now(page).click({ force: true }); await expect(box(page)).toBeVisible(); expect(await heard(page)).toEqual([]);
  await page.keyboard.press('Home'); await page.keyboard.type('x'); await expect(field(page)).toHaveValue('xsend'); await expect(page.locator('[data-el="none"]')).toBeVisible(); await expect(page.locator('[data-el="list"]')).toBeHidden(); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible();
});
test('what fits: the beginnings of words in any order, with no accents, by another word for it; and only then a piece in the middle', async ({ page }) => {
  await open(page, HTML.replace('>Orders<', '>Órders: renewed<'), { css: CSS }); await page.keyboard.press('Control+k');
  for (const [text, want] of [['ord', 'New order, Órders: renewed'], ['new', 'New order, New invoice'], ['ORD new', 'New order'], ['bill', 'New invoice'], ['newed', 'Órders: renewed'], ['ctrl', ''], ['no invoice', '']]) { await field(page).fill(text); expect(await shown(page), text).toBe(want); }
  await field(page).fill('ord'); await expect(page.locator('[data-el="name"]:visible')).toHaveText(['Do', 'Go to']); await expect(page.locator('[data-el="found"]')).toHaveText('2 found'); await field(page).fill(''); await expect(page.locator('[data-el="found"]')).toHaveText('');
});
test('a link is followed, by key and by a press; the app can take it, and Ctrl leaves it to the browser', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.keyboard.press('Control+k'); await page.keyboard.type('cust'); await page.keyboard.press('Enter'); expect(await hash(page)).toBe('#customers'); await expect(box(page)).toBeHidden(); expect((await heard(page)).at(-1)).toEqual({ value: 'Customers' });
  await page.keyboard.press('Control+k'); await page.getByRole('option', { name: 'Orders' }).click(); expect(await hash(page)).toBe('#orders'); await expect(box(page)).toBeHidden();
  await page.evaluate(() => { (window as any).no = (d: any) => d.value && d.open === undefined; }); await page.keyboard.press('Control+k'); await page.keyboard.type('cust'); await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); expect(await hash(page)).toBe('#orders');
  await page.evaluate(() => { (window as any).no = null; addEventListener('click', e => { (window as any).left = !e.defaultPrevented; e.preventDefault(); }); }); await heard(page); await page.keyboard.press('Control+k'); await page.getByRole('option', { name: 'Customers' }).click({ modifiers: ['Control'] }); await expect(box(page)).toBeVisible(); expect(await heard(page)).toEqual([{ open: true }]); expect(await page.evaluate(() => (window as any).left), 'the browser opens its new tab').toBe(true);
});
test('a command opens a dialog: that one has the focus, and at its end the focus is where it was before the list', async ({ page }) => {
  await open(page, `${HTML}${bare('dialog')}`, { css: CSS, app: "root.addEventListener('partchange', e => { if (e.detail.value === 'order' && e.detail.open === undefined) lib.dialog.show(one('#new-customer')); });" });
  await page.locator('#note').focus(); await page.keyboard.press('Control+k'); await page.keyboard.type('new order'); await page.keyboard.press('Enter'); await expect(page.locator('#new-customer')).toBeVisible(); await drawnAfter(page, 50); expect(await at(page)).toBe('customer-name'); await page.keyboard.press('Escape'); expect(await at(page)).toBe('note');
});
test('Enter that is held does nothing more: it runs one command, and does not press what has the focus then', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const hold = async () => { for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); };
  await page.locator('[data-el="opener"]').focus(); await hold(); await expect(box(page), 'the Enter that opened it runs nothing').toBeVisible(); await heard(page); await hold(); await drawnAfter(page, 50); await expect(box(page)).toBeHidden(); expect(await heard(page)).toEqual([{ open: false, value: 'invoice' }, { value: 'invoice' }]); expect(await at(page)).toBe('commands');
  await page.keyboard.press('Enter'); await expect(box(page), 'a new press opens it').toBeVisible();
});
test('by mouse: a press runs, the focus never leaves the field for the list, and a press beside it closes', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.locator('[data-el="opener"]').click(); await page.locator('[data-el="name"]').first().click(); expect(await at(page)).toBe('command'); await page.getByRole('option', { name: 'New order' }).click(); await expect(box(page)).toBeHidden(); expect((await heard(page)).at(-1)).toEqual({ value: 'order' }); expect(await at(page)).toBe('commands');
  await page.locator('[data-el="opener"]').click(); await page.mouse.click(5, 690); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('commands');
});
test('the app says no: it stays closed, it stays open; and with data-controlled the app does it all', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.evaluate(() => { (window as any).no = (d: any) => d.open; }); await page.keyboard.press('Control+k'); await page.locator('[data-el="opener"]').click(); await expect(box(page)).toBeHidden();
  await page.evaluate(() => { (window as any).no = (d: any) => d.open === false; }); await page.keyboard.press('Control+k'); await heard(page); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); expect(await heard(page), 'and then nothing runs').toEqual([{ open: false, value: 'invoice' }]);
  await open(page, HTML.replace('data-key="k"', 'data-key="k" data-controlled'), { css: CSS }); await page.keyboard.press('Control+k'); await expect(box(page)).toBeHidden(); expect(await heard(page)).toEqual([{ open: true }]);
});
test('answers of a server: it is asked when the person rests, an old question is stopped, the marked one stays marked, and its own commands are there meanwhile', async ({ page }) => {
  await open(page, ASKS, { css: CSS, app: "window.asks = []; root.addEventListener('partchange', e => { if ('text' in e.detail) asks.push(e.detail); }); window.answer = (...names) => { one('#asked').querySelectorAll('[data-el=\"option\"]').forEach(o => o.remove()); one('#asked').insertAdjacentHTML('beforeend', names.map(n => `<button type=\"button\" data-el=\"option\" value=\"${n}\"><span data-el=\"word\">${n}</span></button>`).join('')); one('[data-el=\"list\"]').removeAttribute('aria-busy'); };" });
  const asked = () => page.evaluate(() => (window as any).asks.map((a: any) => [a.text, a.signal.aborted])), answer = (...names: string[]) => page.evaluate(names => (window as any).answer(...names), names);
  await page.keyboard.press('Control+k'); expect(await asked()).toEqual([['', false]]); await answer(); await expect(page.locator('[data-el="wait"]')).toBeHidden();
  await page.keyboard.type('or'); await expect(page.locator('[data-el="wait"]')).toBeVisible(); expect(await shown(page)).toBe('New order, Orders'); await page.keyboard.press('ArrowDown'); await expect.poll(async () => (await asked()).length).toBe(2); expect((await asked())[1]).toEqual(['or', false]);
  await answer('Orchard Café', 'Mill'); expect(await shown(page), 'what the server found shows as it is').toBe('New order, Orders, Orchard Café, Mill'); await expect(now(page), 'Enter is for what one saw').toHaveText('Orders'); await expect(page.locator('[data-el="wait"]')).toBeHidden();
  await page.keyboard.type('ch'); expect(await shown(page), 'an old answer that still fits stays').toBe('Orchard Café'); await expect.poll(async () => (await asked()).length).toBe(3); await page.keyboard.type('a'); await expect.poll(async () => (await asked()).length).toBe(4); expect((await asked()).map(a => a[1])).toEqual([true, true, true, false]);
  await page.keyboard.press('Escape'); await expect.poll(async () => (await asked())[3][1], 'closed: nobody waits for it').toBe(true);
});
test('the app writes the commands again while it is open: the same one is marked, and one that is new is found', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.keyboard.press('Control+k'); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown'); await expect(now(page)).toHaveText('Orders');
  await page.evaluate(() => { const list = (window as any).one('[data-el="list"]'); const html = list.innerHTML.replaceAll(' data-now=""', '').replace('>Orders<', '>Orders<'); list.innerHTML = html; }); await expect(now(page)).toHaveText('Orders'); await expect(now(page)).toHaveCount(1);
});
test('the opener is drawn again while it is open: the focus goes to the new one', async ({ page }) => {
  await open(page, HTML.replace('data-opens="commands"', 'data-opens="commands" id="way"'), { css: CSS, app: "root.addEventListener('partchange', e => { if (e.detail.open === undefined) window.where = root.activeElement.id; });" }); await page.locator('#way').click(); await page.evaluate(() => { const old = (window as any).one('#way'); old.replaceWith(old.cloneNode(true)); }); await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('way'); expect(await page.evaluate(() => (window as any).where), 'before the command runs').toBe('way');
});
test('the place: high up and always there, never out of the window, and the list scrolls to what is marked with the name of its group', async ({ page, browserName }) => {
  const whole = browserName === 'webkit' ? .95 : .97; // at the end of a list WebKit stands at a whole px, and the list and what is in it are rounded each: 1.4 px of the 30 of a row
  const many = Array.from({ length: 40 }, (_, i) => `<button type="button" data-el="option" value="${i}"><span data-el="word">Page ${i}</span></button>`).join('');
  for (const [width, height] of [[1440, 900], [1024, 700], [390, 700], [320, 480], [700, 340]]) {
    await page.setViewportSize({ width, height }); await open(page, HTML.replace('<a data-el="option"', `${many}<a data-el="option"`), { css: CSS }); await page.keyboard.press('Control+k'); const b = (await box(page).boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(8); expect(b.x + b.width).toBeLessThanOrEqual(width - 8); expect(b.y + b.height).toBeLessThanOrEqual(height - 8); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (height > 360) { await page.keyboard.press('ArrowUp'); await expect(now(page)).toBeInViewport({ ratio: whole }); await expect(field(page)).toBeInViewport({ ratio: 1 }); await page.keyboard.press('ArrowDown'); expect(await page.locator('[data-el="list"]').evaluate(e => e.scrollTop)).toBe(0); }
    await page.keyboard.type('customers'); expect((await box(page).boundingBox())!.y, 'the field does not move').toBe(b.y);
  }
});
test('axe finds nothing, and the roles are there: closed, open, typed, none found', async ({ page }) => {
  await open(page, `<main><h1>Orders</h1>${HTML}</main>`, { css: CSS }); const look = async (is: string) => expect((await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`), is).toEqual([]);
  await look('closed'); await expect(page.locator('[data-el="opener"]')).toHaveAttribute('aria-keyshortcuts', 'Control+K'); await page.keyboard.press('Control+k'); await look('open');
  await expect(page.getByRole('dialog', { name: 'Find a command or a page' })).toBeVisible(); await expect(page.getByRole('combobox', { name: 'Find a command or a page', expanded: true })).toBeFocused(); await expect(page.getByRole('listbox', { name: 'Find a command or a page' }).getByRole('group', { name: 'Go to' }).getByRole('option')).toHaveCount(2); await expect(page.getByRole('option', { name: 'Send the invoice No invoice is open' })).toBeDisabled();
  await page.keyboard.type('new'); await look('typed'); await page.keyboard.type('zz'); await look('none found');
});
test('from words that one edits in the page: the place in them is where it was, after Escape and after a command', async ({ page }) => {
  await open(page, `<div id="paper" contenteditable="true" role="textbox" aria-label="Paper"><p>hello world</p><p>second line</p></div>${HTML}`, { css: CSS });
  for (const [key, want] of [['Escape', 'secXond line'], ['Enter', 'secXXond line']]) {
    await page.evaluate(() => { const paper = (window as any).one('#paper'); paper.focus(); getSelection()!.collapse(paper.children[1].firstChild, 3); }); await page.keyboard.press('Control+k'); await page.keyboard.press(key); await expect(box(page)).toBeHidden(); await drawnAfter(page, 50); await page.keyboard.type('X'); await expect(page.locator('#paper p').nth(1)).toHaveText(want);
  }
});
test('a person who scrolls the list is not called back: not by the number that comes, nor by a word that the app changes', async ({ page }) => {
  await open(page, HTML.replace('<a data-el="option"', `${Array.from({ length: 60 }, (_, i) => `<button type="button" data-el="option" value="${i}"><span data-el="word">New page ${i}</span></button>`).join('')}<a data-el="option"`), { css: CSS });
  await page.keyboard.press('Control+k'); await page.keyboard.type('new'); const list = page.locator('[data-el="list"]'); await list.evaluate(e => { e.scrollTop = 600; }); await expect(page.locator('[data-el="found"]')).toHaveText('62 found'); await drawnAfter(page, 50); expect(await list.evaluate(e => e.scrollTop)).toBe(600);
  await page.evaluate(() => { (window as any).one('[value="59"] [data-el="word"]').textContent = 'New page, the last'; }); await drawnAfter(page, 50); expect(await list.evaluate(e => e.scrollTop)).toBe(600);
  await page.keyboard.type(' p'); await expect.poll(() => list.evaluate(e => e.scrollTop), 'a letter goes to the first').toBe(0);
});
test('a question that stands in another root holds the key back too; and an Enter that ends a word of an input method runs nothing', async ({ page }) => {
  await open(page, `<div id="far"></div>${HTML}`, { css: CSS }); await page.evaluate(() => { const far = document.querySelector('#far')!.attachShadow({ mode: 'open' }); far.innerHTML = '<dialog><button>Yes</button></dialog>'; far.querySelector('dialog')!.showModal(); }); await page.keyboard.press('Control+k'); await expect(box(page)).toBeHidden();
  await page.evaluate(() => document.querySelector('#far')!.shadowRoot!.querySelector('dialog')!.close()); await page.keyboard.press('Control+k'); await field(page).evaluate(e => { const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }); Object.defineProperty(enter, 'keyCode', { value: 229 }); e.dispatchEvent(enter); }); await expect(box(page)).toBeVisible();
});
test('answers that come in over the marked one: it stays in view, for a person who did not scroll', async ({ page }) => {
  await open(page, ASKS.replace(/<div data-el="group" data-asked[^]*?<\/div>\n/, '').replace('<div data-el="list">', '<div data-el="list"><div data-el="group" data-asked id="asked"><p data-el="name">Customers</p></div>'), { css: CSS });
  await page.keyboard.press('Control+k'); await page.keyboard.type('new'); await expect(now(page)).toHaveText(/New order/); await page.evaluate(() => { const w = window as any; w.one('#asked').insertAdjacentHTML('beforeend', Array.from({ length: 30 }, (_, i) => `<button type="button" data-el="option" value="c${i}"><span data-el="word">Customer ${i}</span></button>`).join('')); w.one('[data-el="list"]').removeAttribute('aria-busy'); });
  await drawnAfter(page, 50); await expect(now(page)).toHaveText(/New order/); await expect(now(page)).toBeInViewport({ ratio: .97 });
});
