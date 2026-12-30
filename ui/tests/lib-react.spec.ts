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
  const attrs = [...node.attributes].filter(a => !drop(a)).map(a => a.name + '="' + a.value.replace(/(part|-way)-\\d+/g, '$1-N').replace(/\\s*([:;])\\s*/g, '$1').replace(/;$/, '') + '"').sort().join(' ');
  const state = node.matches('input, textarea, select') ? ' {' + (node.checked ?? '') + ' ' + node.value + '}' : '';
  return '<' + node.localName + ' ' + attrs + state + '>\\n' + (window.quiet && node.matches('[role="status"]') ? [] : [...(node.content ?? node).childNodes]).map(tidy).filter(Boolean).join('\\n') + '\\n</' + node.localName + '>';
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

// What these tell needs a story of its own: a finger that rests, a clock, a list that loads. The tests of each have it. Here the event is sent by hand, so this proves of them that React hears it and no more.
const BY_HAND = ['breath-ring', 'hidden-controls', 'line-in-place', 'long-press', 'plan', 'sheet', 'slider', 'stage', 'trail-reader', 'undo'];

test('React hears the event of each component, and drawing the page again takes nothing back', async ({ page }) => {
  const tells = NAMES.filter(n => all[n].contract.types?.partchange), wrong = await open(page, '<div id="root"></div>', await script(OPEN, NAMES, { how: 'open' }));
  const { silent, changed } = await page.evaluate(async ({ tells, byHand }) => {
    const w = window as any, tick = () => new Promise(done => setTimeout(done)), silent: string[] = [], changed: string[] = [];
    for (const name of tells) {
      const box = document.querySelector<HTMLElement>(`[data-example="${name}"]`)!, done = () => !!w.log[name];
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
      for (const d of box.querySelectorAll('dialog[open]')) (d as HTMLDialogElement).close();
      for (const p of box.querySelectorAll(':popover-open')) (p as HTMLElement).hidePopover();
    }
    await w.settle();
    const was = w.shots();
    for (const name of tells) w.again[name](false);
    await w.settle();
    const is = w.shots();
    for (const name of tells) if (was[name] !== is[name]) changed.push(`${name}: drawn again it is\n${is[name]}\nand was\n${was[name]}`);
    return { silent, changed };
  }, { tells, byHand: BY_HAND });
  expect(changed).toEqual([]);
  expect(silent).toEqual(BY_HAND.filter(n => NAMES.includes(n)));
  expect(wrong).toEqual([]);
});

test('a value that the app writes from outside is that of the component: it is as if it had begun with it', async ({ page }) => {
  const has = NAMES.filter(n => all[n].contract.types?.value), wrong = await open(page, '<div id="root"></div>', await script(OPEN, has, { how: 'open' }));
  const faults = await page.evaluate(async values => {
    const w = window as any, faults: string[] = [], shot = (name: string) => w.shots()[name];
    w.quiet = true; // what a screen reader hears comes a moment later, so that it does not hear each letter
    const byName: Record<string, string> = { 'any-colour': '#2f9e44', 'pick-in-levels': 'santa-catarina', 'find-all': 'iris' };
    const byType: Record<string, string> = { number: '5', date: '2026-12-09', time: '10:30', range: '61' };
    for (const [name, value] of Object.entries(values)) {
      const box = document.querySelector(`[data-example="${name}"]`)!, was = w.now[name], first = shot(name);
      const items = [...box.querySelectorAll<HTMLInputElement>(`[data-el="${value.in}"], [data-part="${value.in}"]`)], at = items[0];
      const words = items.filter(i => !i.disabled && i.getAttribute('aria-disabled') !== 'true').map(i => i.getAttribute('value') ?? i.dataset.value ?? (i.id || i.textContent!.trim()));
      const options = at instanceof HTMLSelectElement ? [...at.options].map(o => o.value) : value.name.startsWith('aria-') || at.type === 'radio' ? words : [...box.querySelectorAll<HTMLElement>('[data-el="option"]')].filter(o => o.getAttribute('aria-disabled') !== 'true').map(o => o.dataset.value);
      const to = typeof was === 'boolean' ? !was : typeof was === 'number' ? was + 1 : Array.isArray(was) ? [options[0]] : value.is === 'html' ? '<p>Bring the flour.</p>' : byName[name] ?? options.find(o => o && o !== was) ?? byType[at.type] ?? 'Faro';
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
