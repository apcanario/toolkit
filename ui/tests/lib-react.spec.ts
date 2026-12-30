// The components for React (ui/react.mjs): each example of ui/react/ in one page, as an app has it. One page holds them all, and nothing waits by the clock.
import { expect, test, type Page } from '@playwright/test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { contractsOf } from '../types.mjs';
import { NAMES, drawn, script } from './react-page.mjs';

const LIB = fileURLToPath(new URL('../lib/', import.meta.url)), read = (file: string) => readFileSync(LIB + file, 'utf8'), all = contractsOf();
const folderOf = (name: string) => all[name].folder, scriptOf = (name: string) => folderOf(name) === 'instruments' ? `instruments/${name}.js` : `${name}.js`;
const CSS = ['', 'instruments/'].flatMap(f => readdirSync(LIB + f).filter(n => n.endsWith('.css')).map(n => f + n)).sort((a, b) => +(b === 'lib.css') - +(a === 'lib.css')).map(read).join('\n');

/** A page with this body and this script. Gives back what went wrong in it. */
async function open(page: Page, body: string, code: string) {
  const wrong: string[] = [];
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) wrong.push(m.text()); });
  page.on('pageerror', e => wrong.push(String(e.stack)));
  await page.route('**/*', route => {
    const { pathname, host } = new URL(route.request().url());
    if (host !== 'app.test') return route.abort();
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>App</title><style>${CSS}</style><body>${body}<script type="module" src="/app.js"></script></body></html>` });
    if (pathname === '/app.js') return route.fulfill({ contentType: 'text/javascript', body: code });
    return route.fulfill({ status: 404, body: '' });
  });
  await page.goto('http://app.test/');
  await page.waitForFunction(() => (window as any).ready);
  return wrong;
}
/** Two frames: what the library and React do after a change is done then. */
const SETTLE = `window.settle = async () => { for (let i = 0; i < 2; i++) await new Promise(done => requestAnimationFrame(() => setTimeout(done))); };`;
/** The markup of an element in one form: attributes in order, the ids that the library made without their number, the value of each field. */
const TIDY = `window.tidy = node => {
  if (node.nodeType === 3) return node.data.replace(/\\s+/g, ' ').trim();
  if (node.nodeType !== 1) return '';
  const drop = a => ['data-opens', 'selected', 'checked'].includes(a.name) || a.name === 'value' && node.matches('input') && !a.value;
  const attrs = [...node.attributes].filter(a => !drop(a)).map(a => a.name + '="' + a.value.replace(/(part|-way|sphere)-\\d+/g, '$1-N').replace(/\\s*([:;])\\s*/g, '$1').replace(/;$/, '') + '"').sort().join(' ');
  const state = node.matches('input, textarea, select') ? ' {' + (node.checked ?? '') + ' ' + node.value + '}' : '';
  return '<' + node.localName + ' ' + attrs + state + '>\\n' + (window.quiet && node.matches('[role="status"], [aria-live], [data-el="told"]') ? [] : [...(node.localName === 'template' ? node.content : node).childNodes]).map(tidy).filter(Boolean).join('\\n') + '\\n</' + node.localName + '>';
};
window.shots = () => Object.fromEntries([...document.querySelectorAll('[data-example]')].map(s => [s.dataset.example, [...s.childNodes].map(tidy).filter(Boolean).join('\\n')]));`;
const shots = (page: Page) => page.evaluate(() => (window as any).shots()) as Promise<Record<string, string>>;

test('a server draws each example, and with no document no script of the library stops', async () => {
  const { html, said } = await drawn();
  expect(said).toEqual([]);
  for (const name of NAMES) expect(html, name).toContain(`data-example="${name}"`);
});

test('drawn on a server and taken over in strict mode, each component has the markup of a page without React', async ({ page, context }) => {
  const [{ html }, react, plain] = await Promise.all([drawn(NAMES, 'bare'), script(`
    import { hydrateRoot } from 'react-dom/client'; import { StrictMode, useEffect } from 'react'; import { All } from 'all';
    ${SETTLE}${TIDY}
    window.faults = [];
    const Page = () => { useEffect(() => { settle().then(() => { window.ready = true; }); }, []); return <All />; };
    hydrateRoot(document.querySelector('#root'), <StrictMode><Page /></StrictMode>, { onRecoverableError: e => faults.push(e.message), onUncaughtError: e => faults.push(e.message) });`, NAMES, { how: 'bare' }),
  script(`${NAMES.map(n => scriptOf(n)).filter(f => existsSync(LIB + f)).map(f => `import './lib/${f}';`).join('\n')} import { mount } from './lib/core.js'; ${SETTLE}${TIDY} mount(document); await settle(); window.ready = true;`)]);
  // both pages stay at their first moment: a word that comes after a time (grey-forms, 1 s) would stand in one of them and not yet in the other. A timer with no time runs
  await context.addInitScript(() => { const run = window.setTimeout; (window as any).setTimeout = (does: TimerHandler, ms = 0, ...rest: unknown[]) => ms > 0 ? 0 : run(does, 0, ...rest); });
  const other = await context.newPage();
  const markup = NAMES.map(n => `<section data-example="${n}">${read(`${folderOf(n)}/${n}.html`)}</section>`).join('');
  const [wrong] = await Promise.all([open(page, `<div id="root">${html}</div>`, react), open(other, `<div id="root"><main>${markup}</main></div>`, plain)]);
  expect(wrong).toEqual([]);
  expect(await page.evaluate(() => (window as any).faults)).toEqual([]);
  const [is, want] = await Promise.all([shots(page), shots(other)]);
  for (const name of NAMES) expect.soft(is[name], name).toBe(want[name]);
});

// ---- the events, and a value from outside
const OPEN = `
  import { createRoot } from 'react-dom/client'; import { StrictMode, createElement, useEffect, useState } from 'react'; import { examples } from 'all';
  ${SETTLE}${TIDY}
  window.log = {}; window.write = {}; window.now = {}; window.born = {}; window.again = {};
  window.heard = (name, hear) => e => { (log[name] ??= []).push(e.detail); hear?.(e); };
  window.useOutside = (name, first) => { const [value, set] = useState(name in born ? born[name] : first); now[name] = value; write[name] = set; return [value, set]; };
  const One = ({ name, Example }) => { const [n, set] = useState(0); again[name] = fresh => set(n => fresh ? n + 1 : n + .001); return createElement(Example, { key: Math.floor(n) }); };
  const Page = () => { useEffect(() => { settle().then(() => { window.ready = true; }); }, []); return <main>{Object.entries(examples).map(([name, Example]) => <section key={name} data-example={name}><One name={name} Example={Example} /></section>)}</main>; };
  createRoot(document.querySelector('#root')).render(<StrictMode><Page /></StrictMode>);`;

/** stand(): each clock of the page that has begun, with a time, stops where it is, so what it would end stays: the light of a hit, a word that is said for a moment. One with no time, and one that begins later, runs. */
const STAND = () => {
  const run = window.setTimeout, begun = new Set<number>();
  (window as any).setTimeout = (does: (...rest: unknown[]) => void, ms = 0, ...rest: unknown[]) => { const id = run(() => { begun.delete(id); does(...rest); }, ms); if (ms > 0) begun.add(id); return id; };
  (window as any).stand = () => { for (const id of begun) clearTimeout(id); begun.clear(); };
};

// What these tell needs a story of its own: a finger that rests, a clock, a scroll, a list that loads. The tests of each have it. Here the event is sent by hand, so this proves of them that React hears it and no more.
const BY_HAND = ['breath-ring', 'contents', 'hidden-controls', 'line-in-place', 'long-press', 'plan', 'sheet', 'slider', 'stage', 'trail-reader', 'undo'];

const TELLS = NAMES.filter(n => all[n].contract.types?.partchange), HALF = Math.ceil(TELLS.length / 2);
for (const [part, tells] of [['first', TELLS.slice(0, HALF)], ['second', TELLS.slice(HALF)]] as const) test(`React hears the event of each component, and drawing the page again takes nothing back: the ${part} half`, async ({ page }) => {
  await page.addInitScript(STAND);
  const wrong = await open(page, '<div id="root"></div>', await script(OPEN, tells, { how: 'open' }));
  const { silent, changed } = await page.evaluate(async ({ tells, byHand }) => {
    const w = window as any, { port1, port2 } = new MessageChannel(), silent: string[] = [], changed: string[] = [];
    for (const name of tells) {
      const box = document.querySelector<HTMLElement>(`[data-example="${name}"]`)!, done = () => !!w.log[name];
      // the clocks stand from the moment that the event is heard, in the same task: both pictures have the component as it is then, on a slow machine too
      const tick = () => { if (done()) w.stand(); return new Promise(next => { port1.onmessage = next; port2.postMessage(0); }); };
      const stops = () => [...box.querySelectorAll<HTMLInputElement>('button, summary, input, select, textarea, a[href], [role="option"], [role="menuitem"], [tabindex]')].filter(e => !e.disabled);
      for (const e of stops()) { if (done()) break; if (e.localName === 'a') e.addEventListener('click', c => c.preventDefault(), { once: true }); e.click(); await tick(); }
      for (const key of ['ArrowRight', 'ArrowDown', 'Enter', ' ', 'Escape']) for (const e of stops()) { if (done()) break; e.focus(); e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); await tick(); }
      for (const e of box.querySelectorAll<HTMLInputElement>('input:not([type="file"]), select, textarea')) for (const value of ['@m', '2026-12-09', '5', '']) {
        if (done()) break;
        e.focus(); e.value = value;
        for (const event of [new InputEvent('input', { bubbles: true, data: value.slice(-1) }), new Event('change', { bubbles: true }), new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })]) e.dispatchEvent(event);
        e.required = true; e.reportValidity(); e.blur(); await tick();
      }
      if (!done()) { box.style.cssText = 'display: block; width: 200px'; await w.settle(); for (const e of stops()) { if (done()) break; e.click(); await tick(); } }
      if (!done()) { silent.push(name); if (byHand.includes(name)) box.querySelector(`[data-part="${name}"]`)!.dispatchEvent(new CustomEvent('partchange', { bubbles: true, cancelable: true, detail: {} })); if (!done()) changed.push(`${name}: not heard`); }
      w.stand();
      for (const d of box.querySelectorAll('dialog[open]')) (d as HTMLDialogElement).close();
      for (const p of box.querySelectorAll(':popover-open')) (p as HTMLElement).hidePopover();
    }
    await w.settle();
    // a card that opens has a mark until its movement is over: the picture comes after that, or it is another one a moment later
    await Promise.allSettled(document.getAnimations().filter(a => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity).map(a => a.finished));
    await w.settle();
    w.stand();
    const was = w.shots();
    for (const name of tells) w.again[name](false);
    await w.settle();
    const is = w.shots();
    for (const name of tells) if (was[name] !== is[name]) changed.push(`${name}: drawn again it is\n${is[name]}\nand was\n${was[name]}`);
    return { silent, changed };
  }, { tells, byHand: BY_HAND });
  expect(changed).toEqual([]);
  // on a slow machine the clock of one of these can speak by itself
  expect(silent.filter(n => !BY_HAND.includes(n))).toEqual([]);
  expect(wrong).toEqual([]);
});

test('a value that the app writes from outside is that of the component: it is as if it had begun with it', async ({ page }) => {
  const has = NAMES.filter(n => all[n].contract.types?.value), wrong = await open(page, '<div id="root"></div>', await script(OPEN, has, { how: 'open' }));
  const faults = await page.evaluate(async values => {
    const w = window as any, faults: string[] = [], shot = (name: string) => w.shots()[name];
    w.quiet = true; // what a screen reader hears comes a moment later, so that it does not hear each letter
    const byName: Record<string, string> = { 'any-colour': '#2f9e44', 'pick-in-levels': 'santa-catarina', 'find-all': 'iris', sphere: 'sage', 'sphere-swap': 'kitchen' };
    const byType: Record<string, string> = { number: '5', date: '2026-12-09', time: '10:30', range: '61' };
    for (const [name, value] of Object.entries(values)) {
      const box = document.querySelector(`[data-example="${name}"]`)!, was = w.now[name], first = shot(name);
      const [el] = value.in.split(', '), items = [...box.querySelectorAll<HTMLInputElement>(`[data-el="${el}"], [data-part="${el}"]`)], at = items[0];
      const words = items.filter(i => !i.disabled && i.getAttribute('aria-disabled') !== 'true').map(i => i.getAttribute('value') ?? i.dataset.value ?? (i.id || i.textContent!.trim()));
      const options = at instanceof HTMLSelectElement ? [...at.options].map(o => o.value) : value.name.startsWith('aria-') || at.type === 'radio' ? words : [...box.querySelectorAll<HTMLElement>('[data-el="option"]')].filter(o => o.getAttribute('aria-disabled') !== 'true').map(o => o.dataset.value);
      const to = typeof was === 'boolean' ? !was : typeof was === 'number' ? was + 1 : Array.isArray(was) ? was.every(one => typeof one === 'boolean') ? was.map(one => !one) : [options[0]] : value.is === 'html' ? '<p>Bring the flour.</p>' : byName[name] ?? options.find(o => o && o !== was) ?? byType[at.type] ?? 'Faro';
      w.write[name](to);
      await w.settle();
      const now = shot(name);
      if (now === first) faults.push(`${name}: ${JSON.stringify(to)} changes nothing`);
      w.born[name] = to;
      w.again[name](true);
      await w.settle();
      if (shot(name) !== now) faults.push(`${name}: with ${JSON.stringify(to)} from outside it is\n${now}\nand begun with it\n${shot(name)}`);
      w.write[name](was);
      await w.settle();
      if (value.name === 'shown' && (to !== true || !/<dialog[^>]* open="/.test(now) || box.querySelector('dialog[open]'))) faults.push(`${name}: true does not open it, or false does not close it`);
    }
    return faults;
  }, Object.fromEntries(has.map(n => [n, all[n].contract.types.value])));
  expect(faults).toEqual([]);
  expect(wrong).toEqual([]);
});

// ---- an app
test('in an app: typing, lists, what goes away, what comes late, a shadow root', async ({ page }) => {
  const code = await script(`await import('${fileURLToPath(new URL('./fixtures/react/app.tsx', import.meta.url))}');`, [], {}), wrong = await open(page, '<div id="root"></div>', code);
  const knows = async (want: object) => expect.poll(async () => JSON.parse((await page.locator('#known').textContent())!)).toMatchObject(want);
  expect(await page.evaluate(() => (window as any).tabsAre)).toBe('tabs');

  await test.step('tabs: a hand, a key, and the app', async () => {
    await page.getByRole('tab', { name: 'week' }).click();
    await knows({ view: 'week' });
    await page.keyboard.press('ArrowLeft');
    await knows({ view: 'day' });
    await page.locator('#to-year').click();
    await expect(page.getByRole('tabpanel')).toHaveText('year');
    await expect(page.getByRole('tab', { name: 'year' })).toHaveAttribute('tabindex', '0');
  });
  await test.step('what the app refuses stays as it is', async () => {
    const one = page.locator('#refused');
    await one.click();
    await knows({ on: true });
    await page.locator('#strict').click();
    await one.click();
    await expect(one).toHaveAttribute('aria-checked', 'true');
    await knows({ on: true });
  });
  await test.step('fields: the app changes the letters while a person types, and the caret stays', async () => {
    const name = page.locator('#name');
    await name.pressSequentially('ana');
    await expect(name).toHaveValue('ANA');
    await knows({ name: 'ANA' });
    const secret = page.locator('#secret');
    await page.getByRole('button', { name: 'Show' }).click();
    await expect(secret).toHaveAttribute('type', 'text');
    await secret.press('End');
    await secret.pressSequentially('bed');
    await secret.press('ArrowLeft');
    await secret.pressSequentially('nd');
    await knows({ secret: 'riverbendd' });
    expect(await secret.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(9);
    await expect(secret).toHaveAttribute('type', 'text');
    // a step is written by the library, and onChange of React hears it
    await page.getByRole('button', { name: 'More', exact: true }).click();
    await knows({ boxes: '4' });
    await expect(page.locator('#boxes')).toHaveValue('4');
  });
  await test.step('a text of more than one piece is one text', async () => {
    const pager = page.locator('[data-part="pager"]');
    await pager.getByRole('button', { name: 'After' }).click();
    await expect(pager.locator('output')).toHaveText('3 of 5');
    await page.locator('#to-five').click();
    await expect(pager.locator('output')).toHaveText('5 of 5');
    await expect(pager.getByRole('button', { name: 'After' })).toBeDisabled();
  });
  await test.step('a list that opens, and a search with a space at its end', async () => {
    await page.locator('#town').fill('far');
    await page.getByRole('option', { name: 'Faro' }).click();
    await knows({ town: 'fao' });
    await expect(page.locator('#town')).toHaveValue('Faro');
    const words = page.locator('#words');
    await words.pressSequentially('blue ');
    await knows({ words: 'blue' });
    await expect(words).toHaveValue('blue ');
    await page.locator('#find-iris').click();
    await expect(words).toHaveValue('iris');
    await expect(page.locator('#find')).toContainText('All true');
  });
  await test.step('a dialog that the app opens and a person closes; and one that goes away while it is open', async () => {
    const ask = page.locator('#question');
    for (let i = 0; i < 2; i++) {
      await page.locator('#ask').click();
      await expect(ask).toBeVisible();
      await page.getByRole('button', { name: 'No', exact: true }).click();
      await expect(ask).toBeHidden();
      await knows({ asks: false });
      await expect(page.locator('#ask')).toBeFocused();
    }
    await page.locator('#ask').click();
    await page.locator('#gone').evaluate((el: HTMLElement) => el.click());
    await expect(ask).toHaveCount(0);
  });
  await test.step('a state that the app alone knows', async () => {
    await page.locator('#done').click();
    await expect(page.getByText('It is there')).toBeVisible();
  });
  await test.step('tags: the library takes one away and so does the app; the list is turned and gets one more', async () => {
    const tags = page.locator('#towns');
    await page.getByRole('button', { name: 'Take lis away' }).click();
    await expect(tags).toHaveText('FaroPorto');
    await page.locator('#turn').click();
    await expect(tags).toHaveText('PortoFaro');
    await page.locator('#add').click();
    await expect(tags).toHaveText('LisbonPortoFaro');
    await page.getByRole('button', { name: 'Take opo away' }).click();
    await expect(tags).toHaveText('LisbonFaro');
  });
  await test.step('a component whose file comes later, and one in a shadow root', async () => {
    await page.locator('#load').click();
    await page.getByText('More', { exact: true }).last().click();
    await knows({ late: 'open' });
    await page.getByRole('switch', { name: 'It is off' }).click();
    await expect(page.getByRole('switch', { name: 'It is on' })).toHaveAttribute('aria-checked', 'true');
  });
  expect(wrong).toEqual([]);
});

test('at the edges: another answer of the app, a box that comes later, a part of a page that is taken over late', async ({ page }) => {
  const wrong = await open(page, '<div id="root"></div>', await script(`await import('${fileURLToPath(new URL('./fixtures/react/edges.tsx', import.meta.url))}');`, [], {}));
  const run = (name: string) => page.evaluate(name => (window as any)[name](), name);
  await test.step('the value of the app counts, also when it is the old one', async () => {
    await page.locator('#other').getByRole('tab', { name: 'week' }).click();
    await expect(page.locator('#other [aria-selected="true"]')).toHaveText('year');
    await expect(page.locator('#other [tabindex="0"]')).toHaveText('year');
    await page.locator('#held').getByRole('button', { name: 'After' }).click();
    await expect(page.locator('#held')).toHaveAttribute('data-at', '2');
    await expect(page.locator('#held output')).toHaveText('2 of 5');
    const two = page.locator('#two [aria-pressed="true"]');
    for (const name of ['b', 'c']) { await page.locator('#two').getByRole('button', { name }).click(); await expect(two).toHaveText(['a', 'b']); }
    await page.locator('#two').getByRole('button', { name: 'a' }).click();
    await expect(two).toHaveText(['b']);
    await page.locator('#twice').click();
    await expect(page.locator('#twice')).toHaveAttribute('aria-checked', 'false');
    await page.locator('#alone').click();
    await expect(page.locator('#alone')).toHaveAttribute('aria-checked', 'true');
  });
  await test.step('onChange of a field that keeps its own value hears a step', async () => {
    await page.getByRole('button', { name: 'More' }).click();
    expect(await page.evaluate(() => (window as any).heard)).toEqual(['4']);
  });
  await test.step('a page that is taken over late works', async () => {
    await run('come');
    await page.locator('#late-tabs').getByRole('tab', { name: 'b' }).click();
    await expect(page.locator('#late-tabs [aria-selected="true"]')).toHaveText('b');
  });
  await test.step('the library lets go of a shadow root', async () => {
    expect(await run('roots')).toBe(2);
    await run('unmount');
    await expect.poll(() => run('roots')).toBe(1);
  });
  await test.step('a box that comes into the page later has its data, its dialog and its events', async () => {
    await run('attach');
    await expect(page.locator('#there')).toBeVisible();
    await page.locator('#there').getByRole('button', { name: 'Close' }).click();
    await page.locator('#boxed').click();
    await expect(page.locator('#boxed')).toHaveAttribute('aria-checked', 'true');
    await expect.poll(() => page.locator('#level').getAttribute('style')).toContain('0.4');
  });
  // React says of the late part that the library has written into it already: frameworks.md, "On a server"
  expect(wrong.filter(w => !/hydrat/i.test(w))).toEqual([]);
});

test('the instruments that draw: new data, a value from outside, and an app that answers with another one', async ({ page }) => {
  const names = ['names', 'radar', 'bloom', 'strip', 'handpan', 'sphere', 'touch-pad'].map(n => read(`draw/${n}.css`)).join('\n');
  const wrong = await open(page, `<style>${names}</style><div id="root"></div>`, await script(`await import('${fileURLToPath(new URL('./fixtures/react/instruments.tsx', import.meta.url))}');`, [], {}));
  const knows = (want: object) => expect.poll(() => page.evaluate(() => (window as any).known)).toMatchObject(want), press = (id: string) => page.locator(`#${id}`).evaluate((el: HTMLElement) => el.click());
  /** The picture of a canvas, when it has one. */
  const picture = (id: string) => page.locator(`#${id} > canvas`).evaluate((c: HTMLCanvasElement) => { const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height); let sum = 0; for (let i = 0; i < data.length; i++) sum = (sum * 31 + data[i]) | 0; return data.some(v => v) ? sum : 0; });
  const changes = async (id: string, by: () => Promise<unknown>) => { await expect.poll(() => picture(id)).not.toBe(0); const was = await picture(id); await by(); await expect.poll(() => picture(id), id).not.toBe(was); };

  await test.step('a scene runs from the start, before the app is drawn again', async () => {
    const reads = () => page.evaluate(() => (window as any).known.reads), was = await reads();
    await expect.poll(reads).toBeGreaterThan(was + 5);
  });
  await test.step('radar, bloom and strip draw by themselves, and again with new data', async () => {
    await changes('radar', () => press('dots'));
    await changes('bloom', () => press('turn'));
    await changes('strip', () => press('notes'));
    await expect(page.locator('#strip [data-el="note"]')).toHaveText('note 57');
  });
  await test.step('a mark is drawn, with the state of the app and with its own', async () => {
    await changes('radar', () => page.getByRole('button', { name: 'Mark 2' }).press('Enter'));
    await knows({ on: [false, false, true, false] });
    await changes('own', () => page.getByRole('button', { name: 'Own mark' }).press('Enter'));
  });
  await test.step('bloom: the app writes both ranges, and holds one of them', async () => {
    const [stage, line] = ['Stage', 'Line'].map(name => page.getByRole('slider', { name }));
    await changes('bloom', () => press('pick'));
    await expect(stage).toHaveValue('2');
    await expect(line).toHaveValue('2');
    await expect(line).toHaveAttribute('max', '3');
    await line.press('ArrowUp');
    await expect(line).toHaveValue('2');
    await line.press('ArrowDown');
    await knows({ pick: { stage: 1, line: 0 } });
    await stage.press('ArrowRight');
    await knows({ pick: { stage: 2, line: 0 } });
    await expect(stage).toHaveValue('3');
    await press('more'); // the data and the value in one drawing: the value is higher than the range went before
    await expect(line).toHaveAttribute('max', '8');
    await expect(line).toHaveValue('7');
    await line.press('ArrowUp');
    await knows({ pick: { stage: 1, line: 7 } });
  });
  await test.step('a scene runs as long as it is there, with the drawings of now', async () => {
    await knows({ drawn: 'red' });
    await press('scene');
    await knows({ drawn: 'blue' });
    await press('no-scene');
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    const reads = await page.evaluate(() => (window as any).known.reads);
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done)))));
    expect(await page.evaluate(() => (window as any).known.reads)).toBe(reads);
  });
  await test.step('sphere: a point from outside, one that the app refuses, and none', async () => {
    const chosen = page.locator('#sphere [aria-selected="true"]'), list = page.locator('#sphere [data-el="list"]');
    await press('sage');
    await expect(chosen).toContainText('Sage');
    await list.press('ArrowDown');
    await list.press('Enter');
    await expect(chosen).toContainText('Sage');
    await knows({ id: 'sage' });
    await press('none');
    await expect(chosen).toHaveCount(0);
    await list.press('Home');
    await list.press('Enter');
    await list.press('End');
    await list.press('Enter');
    await knows({ id: 'sage' });
  });
  await test.step('touch-pad: the app writes both, and holds y', async () => {
    const [x, y] = ['Tone', 'Edge'].map(name => page.getByRole('slider', { name }));
    await press('far');
    await expect(x).toHaveValue('10');
    await expect(page.locator('#pad')).toHaveAttribute('style', /--x: 0.1;.*--y: 0.4/);
    await y.press('End');
    await knows({ at: { x: 10, y: 50 } });
    await expect(y).toHaveValue('50');
    await expect(page.locator('#pad')).toHaveAttribute('style', /--y: 0.5/);
  });
  await test.step('touch-pad with lanes: a key says the lane, also when the lanes are other ones', async () => {
    const note = page.getByRole('slider', { name: 'Note' });
    await note.press('ArrowUp');
    await knows({ lane: 'D' });
    await press('lanes');
    await note.press('End');
    await knows({ lane: 'G' });
  });
  await test.step('upload: the files that a person picks are heard, and stay', async () => {
    const field = page.getByLabel('Bills');
    await field.setInputFiles([{ name: 'may.pdf', mimeType: 'application/pdf', buffer: Buffer.from('may') }]);
    await knows({ files: ['may.pdf'] });
    expect(await field.evaluate((el: HTMLInputElement) => [...el.files!].map(f => f.name))).toEqual(['may.pdf']);
  });
  await test.step('handpan: a tap is heard, and the app plays', async () => {
    await page.locator('#pan').getByRole('button', { name: 'D' }).press('Enter');
    await knows({ note: '50' });
    await press('play');
    await expect(page.locator('#pan [value="57"]')).toHaveAttribute('data-hit', /./);
  });
  expect(wrong).toEqual([]);
});
