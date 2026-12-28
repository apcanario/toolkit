// A message to close on the bare markup: what is heard, what the cross and the button do, and where the focus goes.
// Read: www.w3.org/WAI/ARIA/apg/patterns/alert/, www.w3.org/WAI/WCAG22/Understanding/status-messages.html, carbondesignsystem.com/building-blocks/core/components/notification/usage.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';
import { drawn } from './drawn';

const one = (id: string, { hidden = false, more = '', text = 'Your text is still here.' } = {}) => `<div data-part="message-to-close" data-el="message-to-close" id="${id}"${more}><div data-el="message" data-kind="fault"${hidden ? ' hidden' : ''}><div data-el="body"><div data-el="words"><p data-el="title">${id} is not saved</p><p data-el="text">${text}</p><p data-el="again" hidden>Still not saved.</p></div><button type="button" data-el="action">Try ${id}</button></div><button type="button" data-el="shut" aria-label="Close" id="shut-${id}">×</button></div></div>`;
const PAGE = `<button id="before">Before</button>${one('Milk')}${one('Bread')}<input id="note" type="text"><button id="after">After</button>`;
const run = async (page: Page, f: string) => { await page.evaluate(f); await drawn(page); };
const seen = (page: Page, id: string) => page.locator(`#${id} [data-el="message"]`).isVisible();
/** The words that a screen reader gets from the place. */
const words = (page: Page, id: string) => page.locator(`#${id} [data-el="words"]`).evaluate(e => (e as HTMLElement).innerText.replace(/\s+/g, ' ').trim());

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`the cross closes it, and the place stays and takes no room, ${shadow ? 'in a shadow root' : 'in the document'}`, async ({ page }) => {
  await open(page, `<div id="list" style="display: grid; gap: 20px"><p id="over">Over</p>${one('Milk')}<p id="under">Under</p></div>`, { shadow, css: 'p { margin: 0 }' });
  await expect(page.locator('#Milk')).toHaveRole('status'); await expect(page.locator('#shut-Milk')).toHaveAccessibleName('Close Milk is not saved');
  await page.locator('#shut-Milk').click(); expect(await seen(page, 'Milk')).toBe(false); expect(await told(page)).toMatchObject([{ of: 'Milk', open: false }]);
  const over = (await page.locator('#over').boundingBox())!, under = (await page.locator('#under').boundingBox())!; expect(under.y - over.y - over.height, 'one gap, as if it was not there').toBe(20);
  await expect(page.locator('#Milk'), 'it is there for the next one').toHaveRole('status');
});
test('by key: Enter closes it and the focus goes on, and an Enter that is held closes no second one', async ({ page }) => {
  await open(page, PAGE); await page.locator('#before').focus(); await press(page, 'Tab', 'Try Milk'); await press(page, 'Tab', '×');
  await page.keyboard.down('Enter'); expect(await at(page), 'the next thing in the page').toBe('Try Bread'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter');
  expect((await told(page)).length, 'one press, one message').toBe(1); expect(await seen(page, 'Bread')).toBe(true);
  await press(page, 'Tab', '×'); await page.keyboard.press('Space'); expect(await at(page)).toBe('note'); expect(await seen(page, 'Bread')).toBe(false);
});
test('Enter that is held closes one, also in a shadow root with the document mounted too', async ({ page }) => {
  await open(page, `${one('Milk')}${one('Bread')}`.replace(/<button type="button" data-el="action">.*?<\/button>/g, ''), { shadow: true }); await page.evaluate("import('http://desk.test/core.js').then(core => core.mount(document))");
  await page.locator('#shut-Milk').focus(); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect([await seen(page, 'Milk'), await seen(page, 'Bread')]).toEqual([false, true]);
});
test('the next thing is off with its group, or is a text that one edits', async ({ page }) => {
  await open(page, `${one('Milk')}<fieldset disabled><input id="off"></fieldset><div contenteditable id="text">Text</div><button>After</button>`); await page.locator('#shut-Milk').focus(); await page.keyboard.press('Enter'); expect(await at(page)).toBe('Text');
});
test('the app takes the message, or the whole place, out of the page: the focus goes on too', async ({ page }) => {
  for (const what of ['e.detail.message', 'e.target']) { await open(page, PAGE, { app: `root.addEventListener('partchange', e => ${what}.remove());` }); await page.locator('#shut-Milk').focus(); await page.keyboard.press('Enter'); expect(await at(page), what).toBe('Try Bread'); }
});
test('Enter works again after it was held', async ({ page }) => {
  await open(page, PAGE); await page.locator('#shut-Milk').focus(); await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await page.evaluate("one('#after').addEventListener('click', () => told.push('pressed'))");
  await page.locator('#after').focus(); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect((await told(page)).filter(t => t === 'pressed').length).toBe(2);
});
test('the last thing in the page: the focus goes back to the one before; in a dialog it stays in the dialog', async ({ page }) => {
  await open(page, `<button id="before">Before</button>${one('Milk')}`); await page.locator('#shut-Milk').focus(); await page.keyboard.press('Enter'); expect(await at(page)).toBe('Before');
  await open(page, `<dialog id="d" data-part="dialog" data-el="dialog" aria-label="Order"><button id="in">In</button>${one('Milk')}</dialog><button id="out">Out</button>`); await run(page, "one('#d').showModal()"); await page.locator('#shut-Milk').focus(); await page.keyboard.press('Enter'); expect(await at(page)).toBe('In'); expect(await page.locator('#d').evaluate(e => (e as HTMLDialogElement).open), 'the cross closes the message and not the dialog').toBe(true);
});
test('by mouse nothing jumps, and no field gets the focus', async ({ page }) => {
  await open(page, PAGE); await page.locator('#shut-Bread').click(); await expect.poll(() => at(page)).toBe(''); expect(await seen(page, 'Bread')).toBe(false);
});
test('the app says no: the message stays, and the focus with it', async ({ page }) => {
  await open(page, PAGE); await page.evaluate('window.no = d => d.open === false'); await page.locator('#shut-Milk').focus(); await page.keyboard.press('Enter'); expect(await seen(page, 'Milk')).toBe(true); expect(await at(page)).toBe('×');
});
test('the app draws it itself: it hears, and nothing is written', async ({ page }) => {
  await open(page, one('Milk', { more: ' data-controlled' })); expect(await page.locator('#Milk').getAttribute('role')).toBeNull(); await page.locator('#shut-Milk').click(); expect(await told(page)).toMatchObject([{ open: false }]); expect(await seen(page, 'Milk')).toBe(true);
});
test('it comes and takes no focus; the app takes it away and the focus goes on', async ({ page }) => {
  await open(page, `<button id="before">Before</button>${one('Milk', { hidden: true })}<button id="after">After</button>`); await page.locator('#before').focus(); await run(page, "one('[data-el=\"message\"]').hidden = false"); expect(await seen(page, 'Milk')).toBe(true); expect(await at(page)).toBe('Before');
  await page.keyboard.press('Tab'); expect(await at(page)).toBe('Try Milk'); await run(page, "one('[data-el=\"message\"]').hidden = true"); expect(await at(page)).toBe('After');
  await run(page, "one('[data-el=\"message\"]').hidden = false; one('#before').focus()"); await run(page, "one('[data-el=\"message\"]').hidden = true"); expect(await at(page), 'who is somewhere else stays there').toBe('Before');
});
test('a fault that stops the person: the role that the app wrote stays', async ({ page }) => { await open(page, one('Milk', { more: ' role="alert"' })); await expect(page.locator('#Milk')).toHaveRole('alert'); });

const TRY = "window.ends = []; root.addEventListener('partchange', e => { if (e.detail.action) e.detail.until = new Promise((good, bad) => ends.push({ good, bad })); });";
const busy = (page: Page) => page.locator('#Milk [data-el="action"]').getAttribute('aria-busy');
test('the button tries again: busy, a bad end with other words, and a good end', async ({ page }) => {
  await open(page, PAGE, { app: TRY }); await page.locator('#Milk [data-el="action"]').focus(); await page.keyboard.press('Enter'); expect(await busy(page)).toBe('true'); await page.keyboard.press('Enter'); expect((await told(page)).length, 'not two at once').toBe(1);
  await run(page, 'ends[0].good(false)'); expect(await busy(page)).toBeNull(); expect(await words(page, 'Milk')).toBe('Milk is not saved Still not saved.'); expect(await at(page)).toBe('Try Milk');
  await page.keyboard.press('Enter'); await run(page, 'ends[1].bad(new Error("no"))'); expect(await busy(page)).toBeNull(); expect(await seen(page, 'Milk')).toBe(true);
  await page.keyboard.press('Enter'); await run(page, 'ends[2].good()'); expect(await seen(page, 'Milk')).toBe(false); expect(await at(page)).toBe('Try Bread');
  await run(page, "one('#Milk [data-el=\"message\"]').hidden = false"); expect(await words(page, 'Milk'), 'the next time it begins anew').toBe('Milk is not saved Your text is still here.');
});
test('a second bad end is heard too: its words go for a moment and come back, and nothing moves', async ({ page }) => {
  await open(page, PAGE, { app: TRY }); const again = page.locator('#Milk [data-el="again"]'), button = page.locator('#Milk [data-el="action"]');
  await button.click(); await run(page, 'ends[0].good(false)'); const was = await page.locator('#Bread').boundingBox();
  await page.evaluate("window.went = []; new MutationObserver(() => went.push(getComputedStyle(one('#Milk [data-el=\"again\"]')).visibility)).observe(one('#Milk [data-el=\"again\"]'), { attributes: true })");
  await button.click(); await run(page, 'ends[1].good(false)'); expect(await page.locator('#Bread').boundingBox()).toEqual(was); await expect.poll(() => page.evaluate('went')).toEqual(['hidden', 'visible']); await expect(again).toBeVisible();
});
test('the message speaks of another thing now: an old answer changes nothing, and its words are the new ones', async ({ page }) => {
  await open(page, PAGE, { app: TRY }); await page.locator('#Milk [data-el="action"]').click(); await run(page, "one('#Milk [data-el=\"title\"]').textContent = 'No paper'"); await run(page, 'ends[0].good()'); expect(await seen(page, 'Milk')).toBe(true); expect(await busy(page)).toBeNull();
  await page.locator('#Milk [data-el="action"]').click(); await run(page, 'ends[1].good(false)'); expect(await words(page, 'Milk')).toBe('No paper Still not saved.'); await run(page, "one('#Milk [data-el=\"title\"]').textContent = 'No ink'"); expect(await words(page, 'Milk')).toBe('No ink Your text is still here.');
});
test('the message speaks of another thing now, and the old answer comes in the same moment', async ({ page }) => {
  await open(page, one('Milk'), { app: "root.addEventListener('partchange', e => { e.detail.until = new Promise(done => { window.end = done; }); });" }); await page.getByRole('button', { name: 'Try Milk' }).click();
  await run(page, "end(true); one('[data-el=\"title\"]').textContent = 'Bread is not saved'"); expect(await seen(page, 'Milk')).toBe(true);
});
test('the app hides it during a try and shows it again: the old answer changes nothing', async ({ page }) => {
  await open(page, PAGE, { app: TRY }); await page.locator('#Milk [data-el="action"]').click(); await run(page, "one('#Milk [data-el=\"message\"]').hidden = true"); expect(await busy(page)).toBeNull(); await run(page, "one('#Milk [data-el=\"message\"]').hidden = false"); await run(page, 'ends[0].good()'); expect(await seen(page, 'Milk')).toBe(true);
});
test('a link is a link, and a button with no answer of the app does nothing', async ({ page }) => {
  await open(page, PAGE.replaceAll('<button type="button" data-el="action">Try Milk</button>', '<a href="#x" data-el="action">Milk</a>')); await page.locator('#Milk [data-el="action"]').click(); expect(await told(page)).toEqual([]); expect(page.url()).toContain('#x');
  await page.locator('#Bread [data-el="action"]').click(); expect(await told(page)).toMatchObject([{ action: true }]); expect(await seen(page, 'Bread')).toBe(true); expect(await page.locator('#Bread [data-el="action"]').getAttribute('aria-busy')).toBeNull();
});
test('the button stands at the end of the words, and under them where there is no room; long words break', async ({ page }) => {
  await open(page, `<div id="box" style="width: 600px">${one('Milk', { text: 'Averylongwordthatgoesonandonandonandonandon' })}</div>`); const place = async () => { const w = (await page.locator('#Milk [data-el="words"]').boundingBox())!, b = (await page.locator('#Milk [data-el="action"]').boundingBox())!, m = (await page.locator('#Milk').boundingBox())!; return { beside: b.x >= w.x + w.width - 1, under: b.y >= w.y + w.height - 1, fits: m.width >= b.x + b.width - m.x && w.x + w.width <= m.x + m.width, inside: await page.locator('#Milk').evaluate(e => e.scrollWidth <= e.clientWidth) }; };
  expect(await place()).toEqual({ beside: true, under: false, fits: true, inside: true }); await run(page, "one('#box').style.width = '230px'"); expect(await place()).toEqual({ beside: false, under: true, fits: true, inside: true });
});
test('axe finds nothing: with four of them, after a bad end, and with an empty place', async ({ page }) => {
  await open(page, `<main><h1>Order</h1>${bare('message-to-close')}${one('Milk', { hidden: true })}</main>`, { app: TRY }); const wrong = async () => (await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  expect(await wrong()).toEqual([]); await page.locator('#not-saved [data-el="action"]').click(); await run(page, 'ends[0].good(false)'); expect(await wrong()).toEqual([]);
});
