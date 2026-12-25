// A page with the bare markup of one part, or with `html`, and the library mounted on the document or on a shadow root.
// FAULT=<n> plants one fault of docs/plans/lib-keys/faults.mjs in the files that the page gets: then a test must be red.
import type { Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/lib-keys/faults.mjs';

const LIB = new URL('../lib/', import.meta.url);
export const PARTS = ['button', 'choice', 'switch', 'slider', 'tabs', 'sheet', 'disclosure', 'pager', 'field', 'card', 'row', 'toast', 'select', 'checkbox', 'radio', 'link', 'danger', 'search', 'alert', 'table'];
const fault = (FAULTS as { name: string; file: string; from: string; to: string }[])[Number(process.env.FAULT) - 1];
export const read = (path: string) => {
  const text = readFileSync(new URL(path, LIB), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
const TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css', html: 'text/html' };
const IMPORTS = PARTS.filter(p => existsSync(new URL(`${p}.js`, LIB))).map(p => `import './${p}.js';`).join(' ');

/** late: the library is not mounted; window.start() does it. */
export async function open(page: Page, part: string, shadow: boolean, { html, late = false }: { html?: string; late?: boolean } = {}) {
  const markup = html ?? read(`parts/${part}.html`);
  await page.route('http://lib.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!], body: read(path) });
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><title>${part}</title><style>${read('lib.css')} ${read('table.css')} body { min-height: 300vh }</style>
      <main id="host">${shadow ? `<template shadowrootmode="open">${markup}</template>` : markup}</main>
      <script type="module">${IMPORTS} import { mount, sync } from './core.js'; import { toast } from './toast.js';
      const host = document.getElementById('host'); window.root = host.shadowRoot ?? document; window.box = host.shadowRoot ?? host; window.lib = { mount, sync, toast }; window.log = []; window.said = [];
      window.start = () => { window.stop = mount(root); }; ${late ? '' : 'start();'} window.ready = true;
      for (const type of ['partchange', 'cancel', 'close', 'click']) root.addEventListener(type, e => log.push(type), true);
      root.addEventListener('partchange', e => { const { item, ...rest } = e.detail; said.push(rest); });</script></html>` });
  });
  await page.goto('http://lib.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
export const said = (page: Page) => page.evaluate(() => (window as any).said);
/** The words of the element with the focus, or its value for an item with no words. */
export const focused = (page: Page) => page.evaluate(() => { const at = (window as any).root.activeElement; return at && at !== document.body ? at.textContent.trim() || at.ariaLabel || at.id : ''; });
export const refuse = (page: Page) => page.evaluate(() => (window as any).root.addEventListener('partchange', (e: Event) => e.preventDefault()));
