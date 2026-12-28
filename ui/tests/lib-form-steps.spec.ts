// A form in steps on the bare markup: which step is there, what must be right before the next one comes, one submit with all answers, and the way back.
// Read: www.w3.org/WAI/tutorials/forms/multi-page/ and carbondesignsystem.com, progress indicator, guidelines.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawnAfter } from './drawn';

const NAMES = ['Customer', 'Delivery', 'Bill', 'Read'], IDS = ['buyer', 'street', 'mail'];
const step = (name: string, i: number, now: number) => `<li data-el="step" id="s${i + 1}" data-is="${i < now ? 'done' : i === now ? 'now' : 'later'}"><button type="button" data-el="go" id="g${i + 1}" value="${name.toLowerCase()}" ${i === now ? 'aria-current="step"' : ''} ${i > now ? 'disabled' : ''}><span data-el="name">${name}</span> <span data-el="done" ${i < now ? '' : 'hidden'}>Done</span><span data-el="wrong" hidden>To repair</span></button></li>`;
const field = (id: string, type = 'text') => `<div data-part="field" data-el="field"><label data-el="label" for="${id}">${id}</label><input data-el="input" id="${id}" name="${id}" type="${type}" required autocomplete="off"><p data-el="error" id="e-${id}" hidden>Write the ${id}</p></div>`;
const FORM = (now = 0) => `<div data-part="form-steps" data-el="form-steps" id="steps"><nav data-el="steps" aria-label="Steps of the order"><button type="button" data-el="open" id="open" popovertarget="list" aria-expanded="false" data-away data-text="Step {at} of {of}: {name}">Step 1 of 9: ?</button><ol data-el="fold" id="list">${NAMES.map((n, i) => step(n, i, now)).join('')}</ol></nav>
<form data-part="form" data-el="form" id="form" aria-label="New order"><div data-el="errors" id="errors" hidden><h2 data-el="heading">Not yet</h2><ul data-el="list">${IDS.map(id => `<li data-el="line" id="l-${id}" hidden><a data-el="to" href="#${id}">Write the ${id}</a></li>`).join('')}</ul></div>
${[field('buyer'), field('street'), field('mail', 'email'), '<p>All of it</p>'].map((inner, i) => `<section data-el="page" id="p${i + 1}"><h2 data-el="title" id="t${i + 1}">${NAMES[i]}</h2>${inner}</section>`).join('')}
<div data-el="foot"><button type="button" data-part="button" data-el="back" id="back" hidden>Back</button><button data-part="button" data-el="ahead" id="next"><span data-el="onward" hidden>Next</span><span data-el="last">Send the order</span></button></div></form></div>`;
const CSS = '[data-el="fold"]:not([popover]) { gap: 4px } [data-el="go"] { width: 100%; min-width: 110px; padding: 6px 12px } h2 { margin: 8px 0 }', APP = 'window.sent = []; root.addEventListener("submit", e => { e.preventDefault(); sent.push(Object.fromEntries(new FormData(e.target))); });';
const start = (page: Page, more: Parameters<typeof open>[2] = {}, html = FORM()) => open(page, html, { css: CSS, ...more, app: `${APP} ${more.app ?? ''}` });
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return !e || e === document.body ? '' : e.id || e.textContent.trim(); });
const sent = (page: Page) => page.evaluate(() => (window as any).sent as Record<string, string>[]);
/** What each step is, and the page that one sees. */
const how = (page: Page) => page.evaluate(() => { const root = (window as any).root as Document; return { is: [...root.querySelectorAll<HTMLElement>('#list > li')].map(e => e.dataset.is).join(' '), page: [...root.querySelectorAll<HTMLElement>('form > section')].filter(e => e.getClientRects().length).map(e => e.id).join(' ') }; });
const type = async (page: Page, id: string, words: string) => { await page.locator(`#${id}`).fill(words); }, next = (page: Page) => page.locator('#next').click();
/** On to the last step, with right answers. */
const through = async (page: Page, steps = 3) => { for (const [id, words] of [['buyer', 'Mill'], ['street', 'Quay 7'], ['mail', 'a@b.example']].slice(0, steps)) { await type(page, id, words); await next(page); } };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1024, height: 700 } });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root' : 'in the document'}: one step at a time, each one right before the next, and one submit with all answers`, async ({ page }) => {
  await start(page, { shadow }); expect(await how(page)).toEqual({ is: 'now later later later', page: 'p1' }); expect(await at(page), 'the page takes no focus when it opens').toBe(''); await expect(page.locator('#back')).toBeHidden(); await expect(page.locator('#next')).toHaveText(/^Next/); await expect(page.locator('#g2')).toBeDisabled();
  await next(page); expect(await at(page), 'the list of errors').toBe('errors'); expect(await how(page)).toEqual({ is: 'now later later later', page: 'p1' }); await expect(page.locator('#l-buyer')).toBeVisible(); await expect(page.locator('#l-street'), 'a step that is to come is not asked').toBeHidden(); await expect(page.locator('#e-buyer')).toBeVisible();
  await told(page); await type(page, 'buyer', 'Mill'); await next(page); expect(await how(page)).toEqual({ is: 'done now later later', page: 'p2' }); expect(await at(page), 'the name of the new step').toBe('t2'); await expect(page.locator('#errors')).toBeHidden(); expect((await told(page)).filter(t => 'to' in t)).toEqual([{ of: 'steps', from: 'customer', to: 'delivery', by: 'next' }]);
  await expect(page.locator('#s1 [data-el="done"]')).toBeVisible(); await expect(page.locator('#g2')).toHaveAttribute('aria-current', 'step'); await expect(page.locator('#g1')).not.toHaveAttribute('aria-current'); await expect(page.locator('#back')).toBeVisible();
  await type(page, 'street', 'Quay 7'); await page.locator('#street').press('Enter'); expect(await how(page), 'Enter goes on').toEqual({ is: 'done done now later', page: 'p3' });
  await type(page, 'mail', 'a@b.example'); await next(page); expect(await sent(page), 'nothing went out yet').toEqual([]); await expect(page.locator('#next [data-el="last"]')).toBeVisible(); await expect(page.locator('#next [data-el="onward"]')).toBeHidden();
  await next(page); expect(await sent(page)).toEqual([{ buyer: 'Mill', street: 'Quay 7', mail: 'a@b.example' }]); expect(await how(page)).toEqual({ is: 'done done done now', page: 'p4' });
});
test('back asks nothing and loses nothing; a step that was open can be opened again', async ({ page }) => {
  await start(page); await through(page, 1); await next(page); await expect(page.locator('#errors')).toBeVisible(); await told(page); await page.locator('#back').click(); expect(await how(page)).toEqual({ is: 'now begun later later', page: 'p1' }); expect(await at(page)).toBe('t1'); expect(await told(page)).toEqual([{ of: 'steps', from: 'delivery', to: 'customer', by: 'back' }]); await expect(page.locator('#buyer')).toHaveValue('Mill'); await expect(page.locator('#errors')).toBeHidden();
  await page.locator('#g2').click(); expect(await how(page)).toEqual({ is: 'done now later later', page: 'p2' }); await through(page, 0); await type(page, 'street', 'Quay 7'); await next(page); await type(page, 'mail', 'a@b.example'); await next(page);
  await page.locator('#g1').click(); expect(await how(page), 'what is right stays done').toEqual({ is: 'now done done begun', page: 'p1' }); await page.locator('#g4').click(); expect((await how(page)).page).toBe('p4'); await page.locator('#g4').click(); expect(await at(page), 'the step of now is where one is').toBe('g4');
});
test('to go ahead by a step asks all that one leaves behind, and brings the first one that is wrong', async ({ page }) => {
  await start(page); await through(page); await page.locator('#g1').click(); await type(page, 'buyer', ''); await told(page); await page.locator('#g3').click(); expect(await how(page)).toEqual({ is: 'now done done begun', page: 'p1' }); expect(await at(page)).toBe('errors'); await expect(page.locator('#l-buyer')).toBeVisible(); expect((await told(page)).some(t => 'to' in t), 'the step did not change').toBe(false);
  await type(page, 'buyer', 'Mill'); await expect(page.locator('#l-buyer')).toHaveAttribute('data-mended', ''); await page.locator('#g2').click(); await type(page, 'street', ''); await page.locator('#g1').click(); expect((await how(page)).is, 'one went on from it, and it is not right any more').toBe('now wrong done begun'); await expect(page.locator('#s2 [data-el="wrong"]')).toBeVisible(); await expect(page.locator('#s2 [data-el="done"]')).toBeHidden();
  await page.locator('#g4').click(); expect(await how(page), 'its step comes, with the list').toEqual({ is: 'done now done begun', page: 'p2' }); expect(await at(page)).toBe('errors'); await expect(page.locator('#l-street')).toBeVisible(); await page.locator('#l-street a').click(); expect(await at(page)).toBe('street');
});
test('a server that says no after the last step: the step of the first wrong answer comes, and a line leads into another step', async ({ page }) => {
  await start(page); await through(page); await page.evaluate(() => { const w = window as any; for (const id of ['street', 'mail']) w.one(`#${id}`).setCustomValidity('no'); w.lib.form.look(w.one('#form')); });
  expect(await how(page)).toEqual({ is: 'done now wrong begun', page: 'p2' }); expect(await at(page)).toBe('errors'); await expect(page.locator('#l-street')).toBeVisible(); await expect(page.locator('#l-mail'), 'the line of a later step is there too').toBeVisible();
  await page.evaluate(() => (window as any).one('#street').setCustomValidity('')); await type(page, 'street', 'Quay 8'); await expect(page.locator('#l-street')).toHaveAttribute('data-mended', ''); await expect(page.locator('#l-mail'), 'a wrong answer of a later step is not told as repaired').not.toHaveAttribute('data-mended');
  await page.locator('#l-mail a').click(); expect((await how(page)).page).toBe('p3'); expect(await at(page)).toBe('mail'); expect(await sent(page)).toEqual([]);
});
test('an app that says no keeps the step, and open() goes there in code with no event', async ({ page }) => {
  await start(page); await page.evaluate(() => { (window as any).no = (d: any) => 'to' in d; }); await type(page, 'buyer', 'Mill'); await next(page); expect((await how(page)).page).toBe('p1'); await told(page);
  expect(await page.evaluate(() => { const w = window as any; return w.lib['form-steps'].open(w.one('#steps'), 'delivery'); })).toBe(true); expect(await how(page)).toEqual({ is: 'done now later later', page: 'p2' }); expect(await at(page)).toBe('t2'); expect(await told(page)).toEqual([]);
  expect(await page.evaluate(() => { const w = window as any; w.one('#next').focus(); return [w.lib['form-steps'].open(w.one('#steps'), 'customer', { focus: false }), w.lib['form-steps'].open(w.one('#steps'), 'nowhere')]; })).toEqual([true, false]); expect((await how(page)).page).toBe('p1'); expect(await at(page)).toBe('next');
});
test('by key: Tab goes over the steps that are open, the arrows go from step to step and stop at the ends', async ({ page }) => {
  await start(page); await through(page, 2); await page.locator('#g1').focus(); for (const [key, want] of [['ArrowRight', 'g2'], ['ArrowRight', 'g3'], ['ArrowRight', 'g3'], ['Home', 'g1'], ['ArrowLeft', 'g1'], ['End', 'g3'], ['ArrowLeft', 'g2'], ['ArrowDown', 'g2'], ['Tab', 'g3'], ['Tab', 'mail']]) { await page.keyboard.press(key); expect(await at(page), key).toBe(want); }
  expect((await how(page)).page, 'an arrow changes no step').toBe('p3'); await page.locator('#g1').focus(); await page.keyboard.press('Enter'); expect((await how(page)).page).toBe('p1'); expect(await at(page)).toBe('t1');
  await start(page, { dir: 'rtl' }); await through(page, 2); await page.locator('#g2').focus(); await page.keyboard.press('ArrowRight'); expect(await at(page), 'from right to left').toBe('g1'); await page.keyboard.press('ArrowLeft'); expect(await at(page)).toBe('g2');
});
for (const dir of ['', 'rtl']) test(`at 390 px one button says where one is, and opens the list${dir && ', from right to left'}`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 }); await start(page, { dir }); await through(page, 1); await expect(page.locator('#open')).toHaveText('Step 2 of 4: Delivery'); await expect(page.locator('#g1')).toBeHidden(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.locator('#open').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#open')).toHaveAttribute('aria-expanded', 'true'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('g1'); await page.keyboard.press('ArrowDown'); expect(await at(page)).toBe('g2'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('Escape'); await expect(page.locator('#list')).toBeHidden(); expect(await at(page)).toBe('open');
  await page.locator('#open').click(); await page.locator('#g1').click(); await expect(page.locator('#list')).toBeHidden(); expect(await at(page), 'the focus is on the step, and not on the button').toBe('t1'); await expect(page.locator('#open')).toHaveText('Step 1 of 4: Customer');
  await page.locator('#open').click(); await page.locator('#g1').click(); await expect(page.locator('#list'), 'the step where one is').toBeHidden();
  await page.setViewportSize({ width: 1024, height: 700 }); await drawnAfter(page, 50); await expect(page.locator('#g1')).toBeVisible(); await expect(page.locator('#open')).toBeHidden(); await page.locator('#g2').focus(); await page.setViewportSize({ width: 390, height: 700 }); await drawnAfter(page, 50); expect(await at(page)).toBe('open');
});
test('a new step begins at its top, when the one before was longer than the window', async ({ page }) => {
  await start(page, { css: `${CSS} #p1 { min-height: 1600px } #p2 { min-height: 900px }` }); await type(page, 'buyer', 'Mill'); await page.locator('#next').scrollIntoViewIfNeeded(); await next(page); expect(await page.evaluate(() => Math.round((window as any).one('#steps').getBoundingClientRect().top))).toBe(0);
});
test('Enter in a field does what the button does: it goes on, and a wrong step stays', async ({ page }) => {
  await start(page); await page.locator('#buyer').press('Enter'); expect(await at(page)).toBe('errors'); expect((await how(page)).page).toBe('p1'); await type(page, 'buyer', 'Mill'); await page.locator('#buyer').press('Enter'); expect((await how(page)).page).toBe('p2'); expect(await sent(page)).toEqual([]);
});
test('a draft: a button with formnovalidate sends the form as it is, from each step and with the answers of all', async ({ page }) => {
  await start(page, {}, FORM().replace('</div></form>', '<button id="keep" formnovalidate>Keep it</button></div></form>')); await through(page, 2); await page.locator('#g1').click(); await page.locator('#keep').click(); expect(await sent(page)).toEqual([{ buyer: 'Mill', street: 'Quay 7', mail: '' }]); expect((await how(page)).page).toBe('p1');
});
test('an app that begins at a later step, and a reset', async ({ page }) => {
  await start(page, {}, FORM(2).replaceAll('name="buyer" type="text"', 'name="buyer" type="text" value="Mill"').replaceAll('name="street" type="text"', 'name="street" type="text" value="Quay 7"')); expect(await how(page)).toEqual({ is: 'done done now later', page: 'p3' }); await expect(page.locator('#g2')).toBeEnabled();
  await page.locator('#form').evaluate((f: HTMLFormElement) => f.reset()); await expect.poll(() => how(page)).toEqual({ is: 'now later later later', page: 'p1' });
  await start(page, { app: 'root.addEventListener("reset", e => e.preventDefault());' }, FORM(2)); await page.locator('#form').evaluate((f: HTMLFormElement) => f.reset()); await drawnAfter(page, 50); expect((await how(page)).page, 'a reset that the app stopped').toBe('p3');
});
for (const part of ['pagination', 'side-panel', 'date-range', 'breadcrumbs']) test(`another part in a step keeps its own elements: ${part}`, async ({ page }) => {
  await start(page, {}, FORM().replace('</section>', () => `${bare(part)}</section>`)); expect(await how(page)).toEqual({ is: 'now later later later', page: 'p1' }); await expect(page.locator('#p1')).toBeVisible(); const inner = await page.locator('#p1 [data-part]').count(); expect(inner).toBeGreaterThan(1);
  await page.locator('#p1 :is(input, select)').evaluateAll(all => { for (const e of all as HTMLInputElement[]) e.required = false; }); await type(page, 'buyer', 'Mill'); await next(page); await expect(page.locator('#p2')).toBeVisible(); await expect(page.locator('#p1')).toBeHidden(); expect(await at(page)).toBe('t2'); await page.locator('#back').click(); await expect(page.locator('#p1')).toBeVisible();
});
test('an app that draws the part again in its listener: the focus is on the name of the new step', async ({ page }) => {
  await start(page, { app: `const again = ${JSON.stringify(FORM(1).replace('name="buyer" type="text"', 'name="buyer" type="text" value="Mill"'))}; root.addEventListener("partchange", e => { if (e.detail.to === "delivery") host.innerHTML = again; });` }); await type(page, 'buyer', 'Mill'); await next(page); expect(await how(page)).toEqual({ is: 'done now later later', page: 'p2' }); expect(await at(page)).toBe('t2');
});
test('the app does not hear that a wrong answer of a later step is right', async ({ page }) => {
  await start(page); await through(page, 1); await next(page); await page.locator('#back').click(); await told(page); await next(page); expect((await told(page)).filter(t => t.of === 'field')).toEqual([]); await expect(page.locator('#e-street')).toBeVisible();
});
test('data-controlled: the library writes nothing, tells of each step, and still holds back the submit', async ({ page }) => {
  const html = FORM().replace('id="steps"', 'id="steps" data-controlled').replace('data-is="now"', 'data-is="now"').replaceAll(/data-el="page" id="p([234])"/g, 'data-el="page" id="p$1" data-later hidden');
  await start(page, {}, html); const now = () => page.locator('#steps nav, #p2').evaluateAll(all => all.map(e => e.outerHTML)), was = await now(); await type(page, 'buyer', 'Mill'); await told(page); await next(page); expect((await told(page)).filter(t => 'to' in t)).toEqual([{ of: 'steps', from: 'customer', to: 'delivery', by: 'next' }]); expect(await now()).toEqual(was); expect(await sent(page)).toEqual([]); expect((await how(page)).page).toBe('p1');
});
test('with no script all fields are there with the button that sends; before the script runs one sees the first step', async ({ browser }) => {
  const off = await browser.newContext({ javaScriptEnabled: false }), page = await off.newPage(); await open(page, FORM(), { script: false, css: CSS }); for (const id of IDS) await expect(page.locator(`#${id}`)).toBeVisible(); await expect(page.locator('#open')).toBeHidden(); await expect(page.locator('#g1')).toBeHidden(); await expect(page.locator('#next')).toHaveText(/Send the order/); await expect(page.locator('#next [data-el="onward"]')).toBeHidden(); await open(page, bare('form-steps'), { script: false, css: CSS }); for (const id of ['buyer', 'street', 'bill-to']) await expect(page.locator(`#${id}`), 'also where the markup hides the other steps').toBeVisible(); await expect(page.locator('[data-el="last"]')).toBeVisible(); await expect(page.locator('[data-el="onward"]')).toBeHidden(); await off.close();
  const on = await browser.newContext(), early = await on.newPage(); await open(early, FORM(), { script: false, css: CSS }); await expect(early.locator('#buyer')).toBeVisible(); await expect(early.locator('#street')).toBeHidden(); await on.close();
});
test('axe finds nothing: at the first step, wrong, in the middle, folded and with the list open', async ({ page }) => {
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  await start(page); expect(await faults()).toEqual([]); await next(page); expect(await faults()).toEqual([]); await through(page, 2); expect(await faults()).toEqual([]); await page.setViewportSize({ width: 390, height: 700 }); await drawnAfter(page, 50); expect(await faults()).toEqual([]); await page.locator('#open').click(); expect(await faults()).toEqual([]);
  await start(page, {}, bare('form-steps')); expect(await faults()).toEqual([]);
});
test('the bare markup is what the library writes', async ({ page }) => {
  await start(page, {}, bare('form-steps')); await page.setViewportSize({ width: 1024, height: 700 }); const clean = (html: string) => html.replace(/ (?:data-row|novalidate|aria-labelledby|aria-describedby|aria-invalid|role|id)="[^"]*"| tabindex="-1"/g, '');
  const nav = await page.locator('nav').evaluate(e => e.outerHTML); expect(clean(nav)).toBe(clean(await page.evaluate(html => { const t = document.createElement('template'); t.innerHTML = html; return t.content.querySelector('nav')!.outerHTML; }, bare('form-steps'))));
});
