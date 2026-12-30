// A page of an app that took some components and a theme with take.py: what a person gets, and not the board. take.py reads a commit: a change in ui/ is here after `git commit`.
import type { Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const UI = fileURLToPath(new URL('../', import.meta.url)), KIND: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const having = (file: string) => ['fronts', 'concepts'].flatMap(d => readdirSync(join(UI, d)).filter(n => existsSync(join(UI, d, n, file))));
/** The themes that the base draws: those with a theme.css, and those of values alone. */
export const DRAWN = having('theme.css'), BASED = [...DRAWN, ...having('values.css')];
const made = new Map<string, string>();
export function take(theme: string, parts: string[], at = '') {
  const key = [theme, at, ...parts].join(' ');
  if (!made.has(key)) { const to = mkdtempSync(join(tmpdir(), 'taken-')); execFileSync('python3', [join(UI, 'take.py'), ...parts, '--look', theme, ...at ? ['--at', at] : [], '--into', to], { stdio: 'pipe' }); made.set(key, to); }
  return made.get(key)!;
}
export const clean = () => { for (const to of made.values()) rmSync(to, { recursive: true }); made.clear(); };
/** An example of a component (ui/lib/…/<file>) with no style of its own: a theme draws it. */
export const example = (file: string) => readFileSync(join(UI, 'lib', file), 'utf8').replace(/<link[^>]*>|<style>[\s\S]*?<\/style>/g, '');
export const bareOf = (file: string) => example(file).replace(/<script[\s\S]*<\/script>/, '');
export async function openTaken(page: Page, theme: string, parts: string[], body: string, { mode = 'light', at = '', css = '' } = {}) {
  const lib = take(theme, parts, at);
  await page.unrouteAll();
  await page.route('http://taken.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1), file = join(lib, path.replace(/^lib\//, ''));
    if (path === 'page.html') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en" data-mode="${mode}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>taken</title>${['lib.css', 'instruments/instruments.css', ...parts.map(p => `instruments/${p}.css`), 'look/look.css'].filter(f => existsSync(join(lib, f))).map(f => `<link rel="stylesheet" href="lib/${f}">`).join('')}<style>body { margin: 0; padding: 20px; background: var(--a-page); color: var(--a-ink); font-family: var(--a-font) } ${css}</style>${body}</html>` });
    return existsSync(file) ? r.fulfill({ contentType: KIND[extname(file)] ?? 'text/plain', body: readFileSync(file) }) : r.fulfill({ status: 404 });
  });
  await page.goto('http://taken.test/page.html');
  await page.evaluate(() => document.fonts.ready.then(() => null));
}
/** The contrast of a colour on some layers, the lowest first, as the names of the element say them: contrast(page, 'button', 'var(--a-ink)', ['var(--a-over)', 'var(--a-soft)']). */
export const contrast = (page: Page, selector: string, ink: string, grounds: string[]) => page.locator(selector).first().evaluate((el, [ink, grounds]) => {
  const probe = el.appendChild(document.createElement('i')), g = new OffscreenCanvas(1, 1).getContext('2d')!;
  probe.style.transition = 'none';
  const paint = (colour: string) => { probe.style.color = 'red'; probe.style.color = colour; g.fillStyle = getComputedStyle(probe).color; g.fillRect(0, 0, 1, 1); };
  const light = () => { const [r, gr, b] = [...g.getImageData(0, 0, 1, 1).data].map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * gr + .0722 * b; };
  for (const one of ['#fff', ...grounds]) paint(one);
  const under = light(); paint(ink); const over = light(); probe.remove();
  return (Math.max(under, over) + .05) / (Math.min(under, over) + .05);
}, [ink, grounds] as [string, string[]]);
