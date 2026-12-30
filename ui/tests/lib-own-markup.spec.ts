// A component writes its own markup: make() of dialog, combobox and breadcrumbs, from words and values, in an empty page. It is the markup of parts/<name>.html, it works and is drawn as that one, and what a person wrote never becomes code.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

/** The three examples of parts/<name>.html, as an app says them. */
const FIELD = `(() => { const t = document.createElement('template'); t.innerHTML = '<div data-part="field" data-el="field"><label data-el="label" for="customer-name">Name</label><input data-el="input" id="customer-name" type="text" autocomplete="off"></div>'; return t.content.firstChild; })()`;
const CUSTOMER = `lib.dialog.make({ id: 'new-customer', title: 'New customer', text: 'The number of the customer comes by itself.', cross: 'Close', close: 'Cancel', act: 'Save', body: ${FIELD} })`;
const QUESTION = `lib.dialog.make({ id: 'delete-customer', title: 'Delete Mill Bakery?', text: 'Its 41 invoices go away too, and nobody can bring them back.', close: 'Keep it', act: 'Delete it', question: true, danger: true, wide: 'small' })`;
const TOWN = `lib.combobox.make({ id: 'town', label: 'Town', name: 'town', value: 'opo', required: true, open: 'Show the towns', hint: 'Type a few letters.', error: 'Choose a town from the list.', none: 'No town has these letters',
  options: [{ value: 'bga', words: 'Braga' }, { value: 'evr', words: 'Évora', off: true }, { value: 'fao', words: 'Faro' }, { value: 'lis', words: 'Lisbon' }, { value: 'opo', words: 'Porto' }] })`;
const PATH = `lib.breadcrumbs.make({ name: 'Breadcrumb', steps: [['Tern', '#tern'], ['Customers', '#customers'], ['Mill Bakery', '#mill'], ['Invoices', '#invoices']].map(([words, href]) => ({ words, href })), here: '1042', between: { one: '{count} step between', other: '{count} steps between' } })`;
/** The openers of the example are the app's, `wait` is for a list that a server gives, and nothing reads the id of the box. */
const BY_HAND = { dialog: bare('dialog').replace(/^<button.*\n/gm, ''), combobox: bare('combobox').replace(/<p data-el="wait".*?<\/p>/, '').replace(' id="towns"', ''), breadcrumbs: bare('breadcrumbs') };
const MADE = { dialog: [CUSTOMER, QUESTION], combobox: [TOWN], breadcrumbs: [PATH] };

const put = (page: Page, ...codes: string[]) => page.evaluate(`root.querySelector('#here').append(${codes.join(', ')})`);
const EMPTY = '<div id="here"></div>';
/** The elements and their words, the attributes by name; an id that the library made has the number of its first place. */
const shape = (page: Page) => page.evaluate(() => {
  const ids = new Map<string, string>(), name = (v: string) => v.split(' ').map(id => /^part-\d+$/.test(id) || id === 'between' ? ids.get(id) ?? (ids.set(id, `id ${ids.size + 1}`), ids.get(id)!) : id).join(' ');
  const line = (e: Element, deep = 0): string[] => [`${' '.repeat(deep)}${e.localName} ${[...e.attributes].map(a => `${a.name}="${/^(id|for|popovertarget|aria-(controls|labelledby|describedby))$/.test(a.name) ? name(a.value) : a.value}"`).sort().join(' ')}`, ...[...e.childNodes].flatMap(n => n.nodeType === 1 ? line(n as Element, deep + 1) : n.nodeType === 3 && n.nodeValue!.trim() ? [`${' '.repeat(deep + 1)}"${n.nodeValue!.trim()}"`] : [])];
  return [...(window as any).root.querySelector('#here').children].flatMap(e => line(e)).join('\n');
});

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1024, height: 600 } });

for (const part of ['dialog', 'combobox', 'breadcrumbs'] as const) test(`${part}: make() writes the markup of parts/${part}.html, and the library does the same with it`, async ({ page }) => {
  await open(page, `<div id="here">${BY_HAND[part]}</div>`); await drawn(page); const want = await shape(page);
  await open(page, EMPTY); await put(page, ...MADE[part]); await drawn(page);
  expect(await shape(page)).toBe(want); expect(want.length).toBeGreaterThan(300);
});

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in an empty page', () => {
  test('a question from a title, a text and two buttons: it opens, has its names at once, and each button does its work', async ({ page }) => {
    await open(page, EMPTY, { shadow });
    // in one go: nothing of the library has looked at it yet
    expect(await page.evaluate(`(() => { const el = window.ask = lib.dialog.make({ title: 'Delete Mill Bakery?', text: 'Its 41 invoices go away too.', close: 'Keep it', act: 'Delete it', question: true, danger: true });
      root.querySelector('#here').append(el); lib.dialog.show(el); const words = name => root.getElementById(el.getAttribute(name)).textContent; return [el.open, el.getAttribute('role'), words('aria-labelledby'), words('aria-describedby'), root.activeElement.textContent, el.getAttribute('closedby')]; })()`)).toEqual([true, 'alertdialog', 'Delete Mill Bakery?', 'Its 41 invoices go away too.', 'Keep it', 'closerequest']);
    await page.evaluate(`ask.querySelector('[data-el="act"]').addEventListener('click', () => ask.close('gone'))`);
    await page.getByRole('button', { name: 'Keep it' }).click(); expect(await page.evaluate('ask.open')).toBe(false); expect(await told(page)).toHaveLength(1);
    await page.evaluate('lib.dialog.show(ask)'); await page.getByRole('button', { name: 'Delete it' }).click(); expect(await page.evaluate('[ask.open, ask.returnValue]')).toEqual([false, 'gone']);
  });
  test('two of each in one page: no id two times, and each label, list and fold is of its own', async ({ page }) => {
    await open(page, EMPTY, { shadow });
    const field = (label: string) => `lib.combobox.make({ label: '${label}', name: '${label}', options: ['One', 'Two'], none: 'None' })`, path = (name: string) => `lib.breadcrumbs.make({ name: '${name}', steps: ['a', 'b', 'c'].map(x => ({ words: x, href: '#' + x })), here: 'd', between: '{count} between' })`, box = (title: string) => `lib.dialog.make({ title: '${title}', close: 'Close' })`;
    await put(page, field('From'), field('To'), path('A'), path('B'), box('First'), box('Second')); await drawn(page);
    const ids = await page.evaluate(`[...root.querySelectorAll('#here [id]')].map(e => e.id)`) as string[]; expect(ids.length).toBeGreaterThan(8); expect(new Set(ids).size).toBe(ids.length);
    await page.getByRole('combobox', { name: 'To' }).click(); await page.getByRole('option', { name: 'Two' }).click();
    expect(await page.evaluate(`[...root.querySelectorAll('[data-el="value"]')].map(e => e.name + '=' + e.value)`)).toEqual(['From=', 'To=Two']);
    expect(await page.evaluate(`[...root.querySelectorAll('[data-el="open"][popovertarget]')].map(e => e.popoverTargetElement === e.nextElementSibling)`)).toEqual([true, true]);
  });
});

test('a long text that opens in the same moment: it can be scrolled by key and has its name', async ({ page }) => {
  await open(page, EMPTY);
  await page.evaluate(`(() => { const el = lib.dialog.make({ title: 'Terms', text: 'Long words. '.repeat(3000), close: 'Close' }); root.querySelector('#here').append(el); lib.dialog.show(el); })()`); await drawn(page);
  await expect(page.getByRole('region', { name: 'Terms' })).toBeFocused();
});
test('an answer with no value of its own keeps each space of its words, at the start and after a pick', async ({ page }) => {
  await open(page, EMPTY); await put(page, `lib.combobox.make({ label: 'Customer', name: 'c', options: ['Mill  Bakery', 'Tern '], none: 'None', value: 'Mill  Bakery' })`); await drawn(page);
  const value = () => page.evaluate(`one('[data-el="value"]').value`); expect(await value()).toBe('Mill  Bakery'); await expect(page.locator('[aria-selected="true"]')).toHaveCount(1);
  await page.getByRole('combobox').click(); await page.getByRole('option').nth(1).click(); expect(await value()).toBe('Tern '); await page.getByRole('combobox').click(); await page.getByRole('option').nth(0).click(); expect(await value()).toBe('Mill  Bakery');
});
test('how the steps fold: all but the first and the last two, the number in the words, and none without a name for the button', async ({ page }) => {
  await open(page, EMPTY);
  const line = (n: number, more: string) => page.evaluate(`(() => { const el = lib.breadcrumbs.make({ name: 'x', steps: Array.from({ length: ${n} }, (_, i) => ({ words: 's' + (i + 1), href: '#' + i })), ${more} }); return [[...el.firstChild.children].map(li => li.querySelector('ol') ? '(' + [...li.querySelectorAll('li')].map(x => x.textContent).join(' ') + ')' : li.textContent).join(' '), el.querySelector('button')?.ariaLabel ?? null]; })()`);
  const between = `between: { one: '{count} step', other: '{count} steps' }`;
  expect(await line(4, `here: 'now', ${between}`)).toEqual(['s1 (s2 s3) s4 now', '2 steps']); expect(await line(3, `here: 'now', ${between}`)).toEqual(['s1 (s2) s3 now', '1 step']); expect(await line(2, `here: 'now', ${between}`)).toEqual(['s1 s2 now', null]);
  expect(await line(4, between)).toEqual(['s1 (s2) s3 s4', '1 step']); expect(await line(3, between)).toEqual(['s1 s2 s3', null]); expect(await line(5, `here: 'now'`)).toEqual(['s1 s2 s3 s4 s5 now', null]); expect(await line(4, `here: 'now', between: ' '`)).toEqual(['s1 s2 s3 s4 now', null]); expect(await line(1, between)).toEqual(['s1', null]);
});
test('a word that a person needs and that is not there is an error with its name, and an empty list of answers is none', async ({ page }) => {
  await open(page, EMPTY);
  const says = (code: string) => page.evaluate(`(() => { try { ${code}; return ''; } catch (e) { return e.message; } })()`);
  expect(await says(`lib.dialog.make({ title: 'A', close: ' ' })`)).toContain('make() of dialog needs close'); expect(await says(`lib.dialog.make({ close: 'A' })`)).toContain('needs title'); expect(await says(`lib.combobox.make({ label: 'A', name: 'a', options: [] })`)).toContain('make() of combobox needs none');
  expect(await says(`lib.breadcrumbs.make({ steps: [] })`)).toContain('make() of breadcrumbs needs name'); expect(await says(`lib.combobox.make({ label: 'A', name: 'a', options: [], none: 'None' })`)).toBe('');
  expect(await says(`lib.combobox.make({ label: 'A', name: 'a', options: [null], none: 'None' })`)).toContain('needs words'); expect(await says(`lib.breadcrumbs.make({ name: 'x', steps: [{ href: '/a' }] })`)).toContain('needs words');
  // an optional word that is blank is as not there, and so is what is false in the body
  expect(await page.evaluate(`lib.dialog.make({ title: 'A', close: 'B', act: '', text: ' ', cross: '', body: false }).querySelectorAll('button, p').length`)).toBe(1); expect(await page.evaluate(`lib.dialog.make({ title: 'A', close: 'B', body: false }).textContent`)).toBe('AB');
  // null, as JSON has it, is as not there
  expect(await page.evaluate(`[lib.dialog.make({ title: 'A', close: 'B', text: null, act: null, cross: null, wide: null, id: null, body: null }), lib.combobox.make({ label: 'A', name: 'a', options: [0, 1].map(value => ({ words: 'n' + value, value })), none: 'None', value: 0, hint: null, error: null, open: null }), lib.breadcrumbs.make({ name: 'x', steps: [], here: null, between: null })].map(e => e.outerHTML).join()`)).not.toMatch(/null|undefined/);
});

// what a person can have written into a name, a title or an address
const BAD = ['<img src=x onerror="hit(1)">', '<script>hit(2)</script>', '"><svg onload=hit(3)>', '\' onfocus=hit(4) autofocus x=\'', '</p></dialog><iframe srcdoc="<script>parent.hit(5)</script>"></iframe>', '&lt;b onclick=hit(6)&gt;', '{count} {name} ${hit(7)}'];
test('the text of a person never becomes code: markup and script in each word and value of the three', async ({ page }) => {
  await open(page, EMPTY); await page.evaluate('window.hits = []; window.hit = n => hits.push(n); 0');
  for (const bad of BAD) {
    const b = JSON.stringify(bad), found = await page.evaluate(`(async () => {
      const b = ${b}, all = [
        lib.dialog.make({ title: b, text: b, close: b, act: b, cross: b, wide: b, id: b, body: b, question: b, danger: b }),
        lib.combobox.make({ label: b, name: b, open: b, value: b, hint: b, error: b, none: b, id: b + 1, required: b, options: [b, { words: b, value: b + 2, off: b }] }),
        lib.breadcrumbs.make({ name: b, here: b, between: { other: b }, steps: [1, 2, 3, 4].map(() => ({ words: b, href: b })) }),
      ];
      const plain = ['dialog', 'div', 'h2', 'p', 'button', 'label', 'input', 'ul', 'li', 'nav', 'ol', 'a', 'span'], here = root.querySelector('#here'); here.replaceChildren(...all); lib.dialog.show(all[0]);
      await new Promise(done => setTimeout(done, 60));
      const each = [...here.querySelectorAll('*')], wrong = each.filter(e => !plain.includes(e.localName) || [...e.attributes].some(a => /^on|^src|^style$|^autofocus$/i.test(a.name))).map(e => e.outerHTML);
      const words = el => [...el.querySelectorAll('h2, p:not([data-el="said"]), label, button:not([aria-label]), li[data-el="option"], a, span')].filter(e => e.textContent !== b).map(e => e.outerHTML);
      const out = { wrong, words: all.flatMap(words), title: all[0].querySelector('h2').textContent === b, names: [all[2].ariaLabel === b, all[0].querySelector('[aria-label]').ariaLabel === b, all[1].querySelector('[data-el="value"]').value === b], hits: [...hits] };
      all[0].close(); return out;
    })()`);
    expect(found, bad).toEqual({ wrong: [], words: [], title: true, names: [true, true, true], hits: [] });
  }
});
test('an address that would run a script is left out, and the words of its link stay', async ({ page }) => {
  await open(page, EMPTY); await page.evaluate('window.hits = []; window.hit = n => hits.push(n); 0');
  const run = ['javascript:hit(1)', 'JavaScript:hit(1)', ' javascript:hit(1)', 'java\nscript:hit(1)', '\tjava\tscript:hit(1)', '\u0001javascript:hit(1)', 'data:text/html,<script>opener.hit(1)</script>', 'vbscript:hit(1)', 'blob:http://desk.test/1', 'http://[', 'javascript://desk.test/%0ahit(1)'], good = ['/a', '#b', '?c=javascript:1', 'd/e', 'https://tern.example/', '//tern.example/', 'mailto:a@tern.example', 'tel:123', ''];
  const got = await page.evaluate(`(() => { const el = lib.breadcrumbs.make({ name: 'x', steps: ${JSON.stringify([...run, ...good])}.map(href => ({ words: 'to', href })) }); root.querySelector('#here').append(el); return [...el.querySelectorAll('[data-el="link"]')].map(a => { const href = a.getAttribute('href'); if (href === null) a.click(); return [a.textContent, href]; }); })()`);
  expect(got).toEqual([...run.map(() => ['to', null]), ...good.map(href => ['to', href])]); await drawn(page); expect(await page.evaluate('hits')).toEqual([]);
});

test('axe finds nothing in the three, with the dialog open and shut', async ({ page }) => {
  await open(page, EMPTY); await put(page, TOWN, PATH, `window.ask = ${QUESTION}`); await drawn(page);
  const faults = async () => (await new AxeBuilder({ page }).include('#here').disableRules(['region', 'color-contrast']).analyze()).violations.map(v => v.id);
  // the button of the list is empty, and a theme draws it: its name is what counts here
  expect(await faults()).toEqual([]); await page.evaluate('lib.dialog.show(ask)'); expect(await faults()).toEqual([]);
});

// as an app gets it: take.py reads a commit, so a change in ui/ is here after `git commit`
const KIND: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
// the mouse goes to the edge before each look: a field under it is drawn as hovered a moment sooner or later
/** All that decides the picture: each element that is drawn, with its words, its box to the last fraction of a pixel, and each style of it and of what stands before and after it. Not the pixels: Chromium smooths letters and corners now and then in another way, also for the same page opened two times. */
const drawing = (page: Page) => page.evaluate(() => {
  const out: string[] = [], styles = (e: Element, of?: string) => { const s = getComputedStyle(e, of); return [...s].map(n => `${n}: ${s.getPropertyValue(n)}`); };
  document.querySelectorAll('body, body *:not(script)').forEach((e, i) => {
    const at = `${i} ${e.localName}[${e.getAttribute('data-el')}]`, r = e.getBoundingClientRect(), words = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue!.trim()).join('');
    out.push(`${at} box ${[r.x, r.y, r.width, r.height].join()}`, `${at} words ${words} ${(e as HTMLInputElement).value ?? ''}`, `${at} has the focus: ${document.activeElement === e}`, `${at} on top: ${e.matches(':modal, :popover-open')}`);
    if (!e.checkVisibility()) { out.push(`${at} is not drawn`); return; }
    const beside = ['::before', '::after'].filter(of => getComputedStyle(e, of).content !== 'none');
    for (const of of [undefined, ...beside, ...e.matches('dialog') ? ['::backdrop'] : [], ...e.matches('input') ? ['::placeholder'] : []]) for (const one of styles(e, of)) out.push(`${at}${of ?? ''} ${one}`);
  });
  return out;
});
for (const theme of ['rcl', 'minimal']) test(`${theme}: in an empty page with what take.py brings, the three are drawn as the markup by hand`, async ({ page }) => {
  const to = mkdtempSync(join(tmpdir(), 'own-markup-'));
  try {
    execFileSync('python3', [fileURLToPath(new URL('../take.py', import.meta.url)), 'dialog', 'combobox', 'breadcrumbs', '--look', theme, '--into', to], { stdio: 'pipe' });
    await page.route('http://own.test/**', r => {
      const { pathname } = new URL(r.request().url()), file = join(to, pathname), made = pathname === '/made';
      if (!made && pathname !== '/hand') return existsSync(file) ? r.fulfill({ contentType: KIND[extname(file)] ?? 'text/plain', body: readFileSync(file) }) : r.fulfill({ status: 404 });
      return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>own</title><link rel="stylesheet" href="/look/look.css"><style>*, *::before, *::after, *::backdrop { transition: none !important; animation: none !important; caret-color: transparent !important }</style>${made ? '' : BY_HAND.breadcrumbs + BY_HAND.combobox + BY_HAND.dialog}
        <script type="module">import * as dialog from './dialog.js'; import * as combobox from './combobox.js'; import * as breadcrumbs from './breadcrumbs.js'; import { mount } from './core.js'; mount(document); window.lib = { dialog, combobox, breadcrumbs }; ${made ? `document.body.append(${[PATH, TOWN, CUSTOMER, QUESTION].join(', ')});` : ''} window.ready = true;</script></html>` });
    });
    const seen: Record<string, string[][]> = {};
    for (const way of ['hand', 'made']) {
      seen[way] = [];
      for (const width of [390, 1024, 1440]) {
        await page.setViewportSize({ width, height: 600 }); await page.goto(`http://own.test/${way}`); await page.waitForFunction(() => (window as any).ready); await page.evaluate(() => document.fonts.ready.then(() => null)); await drawn(page);
        const snap = async () => { await page.mouse.move(1, 599); await drawn(page); seen[way].push(await drawing(page)); };
        await snap(); await page.locator('#town').click(); await snap(); await page.keyboard.press('Escape');
        for (const id of ['new-customer', 'delete-customer']) { await page.evaluate(`lib.dialog.show(document.getElementById('${id}'))`); await snap(); await page.evaluate(`document.getElementById('${id}').close()`); }
      }
    }
    expect(seen.made.length).toBe(12); expect(seen.made[0].length, 'each style of each element').toBeGreaterThan(5000);
    for (const [i, one] of seen.made.entries()) { expect(one.length, `state ${i + 1}`).toBe(seen.hand[i].length); expect(one.filter((line, n) => line !== seen.hand[i][n]).slice(0, 8), `state ${i + 1}`).toEqual([]); }
    expect(new Set(seen.made.map(one => one.join('\n'))).size, 'each state is another one').toBe(12);
  } finally { rmSync(to, { recursive: true }); }
});

test('first-component.md, "With no markup at all": the page as it stands there opens its question, and its button is heard', async ({ page }) => {
  const html = [...readFileSync(new URL('../docs/pages/first-component.md', import.meta.url), 'utf8').matchAll(/^```html\n([\s\S]*?)^```/gm)].map(m => m[1]).find(one => one.includes('make('))!, to = mkdtempSync(join(tmpdir(), 'own-page-')), said: string[] = [];
  try {
    execFileSync('python3', [fileURLToPath(new URL('../take.py', import.meta.url)), 'dialog', '--look', 'minimal', '--into', join(to, 'lib')], { stdio: 'pipe' });
    page.on('console', m => said.push(m.text()));
    await page.route('http://own.test/**', r => { const { pathname } = new URL(r.request().url()), file = join(to, pathname); return pathname === '/' ? r.fulfill({ contentType: 'text/html', body: html }) : existsSync(file) ? r.fulfill({ contentType: KIND[extname(file)] ?? 'text/plain', body: readFileSync(file) }) : r.fulfill({ status: 204 }); });
    expect(html).not.toContain('data-part'); await page.goto('http://own.test/'); await expect(page.getByRole('alertdialog', { name: 'Delete Mill Bakery?' })).toBeVisible();
    // the theme draws it: the button that destroys does not look as the other one
    const [yes, no] = await Promise.all(['Delete it', 'Keep it'].map(name => page.getByRole('button', { name }).evaluate(e => { const s = getComputedStyle(e); return [s.backgroundColor, s.color, s.borderTopWidth].join(); }))); expect(yes).not.toBe(no);
    await page.getByRole('button', { name: 'Delete it' }).click(); await expect.poll(() => said).toEqual(['delete it']);
  } finally { rmSync(to, { recursive: true }); }
});

test('no script of the library reads HTML from words', () => {
  for (const file of ['markup', 'dialog', 'combobox', 'breadcrumbs']) expect(readFileSync(new URL(`../lib/${file}.js`, import.meta.url), 'utf8'), file).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|setHTML|DOMParser|createContextualFragment|document\.write/);
});
