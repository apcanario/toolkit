// The runner: loads each page once per theme (and once more through the page's theme switch, when it has one),
// resizes through the widths and runs every rule. verifySite() turns a site config into Playwright tests; each test
// attaches its findings, and reporter.ts writes them to verify-report.json.
import { test as base, expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { resolveConfig, type Events, type Opts, type Rule, type SiteConfig, type Theme, type Via } from './config.ts';
import { RULES, type When } from './rules/index.ts';
import { serve } from './serve.ts';

export interface Found { page: string; theme: Theme; via: Via; width: number | null; rule: Rule; detail: string }
export interface Note { page: string; detail: string }   // one case: one text at one width, theme and path
export interface Checked { findings: Found[]; examined: Partial<Record<Rule, number>>; notes: Note[] }
type Resolved = ReturnType<typeof resolveConfig>;

async function watch(ctx: BrowserContext, page: Page, origin: string): Promise<Events> {
  const ev: Events = { console: [], blocked: [], failedImages: [] };
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.origin === origin) return r.continue();
    ev.blocked.push(`${r.request().resourceType()} request to ${u.origin}${u.pathname} (blocked)`);
    return r.abort();
  });
  page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) ev.console.push(`console error: ${m.text()}`); });
  page.on('pageerror', e => ev.console.push(`uncaught exception: ${e.message}`));
  page.on('response', r => { if (r.status() >= 400 && r.request().resourceType() === 'image') ev.failedImages.push(`${r.url().slice(origin.length)} answered ${r.status()}`); });
  page.on('requestfailed', q => { if (q.resourceType() === 'image' && q.url().startsWith(origin)) ev.failedImages.push(`${q.url().slice(origin.length)} failed`); });
  return ev;
}

// web fonts loaded one by one, lazy images made eager and decoded, two frames drawn; then whatever still moves is
// ended, so colours and layout are measured at rest (the motion rule measures movement in its own context)
const PREP = `(async () => {
  await document.fonts.ready;
  await Promise.all([...document.fonts].filter(f => f.status === 'loading').map(f => f.loaded.catch(() => null)));
  for (const i of document.images) i.loading = 'eager';
  await Promise.all([...document.images].map(i => i.decode().catch(() => null)));
  for (const a of document.getAnimations()) { try { a.finish(); } catch (e) { a.cancel(); } }
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
})()`;
const FRAMES = 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))';

/** Every rule on one page in one theme by one path (the colour scheme, or the page's switch). */
export async function checkPage(browser: Browser, origin: string, path: string, cfg: Resolved, theme: Theme, via: Via):
    Promise<Checked & { hasSwitch: boolean }> {
  const out: Checked = { findings: [], examined: {}, notes: [] };
  const scheme: Theme = via === 'switch' ? (theme === 'light' ? 'dark' : 'light') : theme;
  const ctx = await browser.newContext({ viewport: { width: cfg.widths[0], height: cfg.height }, colorScheme: scheme,
    reducedMotion: 'no-preference', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const events = await watch(ctx, page, origin);
  const opts: Opts = { ...cfg, theme, events };
  const add = (rule: Rule, width: number | null, r: { findings: string[]; examined: number; notes?: string[] }, tail = '') => {
    out.examined[rule] = (out.examined[rule] ?? 0) + r.examined;
    out.notes.push(...(r.notes ?? []).map(detail => ({ page: path, detail })));
    for (const d of new Set(r.findings)) out.findings.push({ page: path, theme, via, width, rule, detail: d + tail });
  };
  const run = async (when: When, width: number | null, tail = '') => {
    for (const rule of cfg.rules) if (RULES[rule].when === when) add(rule, width, await RULES[rule].check(page, opts), tail);
  };
  let hasSwitch = false;
  try {
    await page.goto(origin + path, { waitUntil: 'load' });
    const sw = cfg.themeSwitch;
    if (sw) hasSwitch = await page.locator(sw.selector).first().isVisible().catch(() => false);
    if (via === 'switch' && !hasSwitch) throw new Error(`${path}: no visible theme switch to press`);
    if (sw && via === 'switch') {
      const at = () => page.evaluate(a => document.documentElement.getAttribute(a), sw.attribute);
      for (let i = 0; i < 3 && (await at()) !== theme; i++) await page.locator(sw.selector).first().click();
      if ((await at()) !== theme) add('contrast', null, { findings: [`the theme switch did not reach ${theme}`], examined: 0 });
    }
    await page.evaluate(PREP);
    for (const w of cfg.widths) {
      await page.setViewportSize({ width: w, height: cfg.height });
      await page.evaluate(FRAMES);
      await run('layout', w);
      // what folds is measured open too: every <details> opened, the layout rules again, then closed as it was
      if (await page.evaluate(() => { const d = [...document.querySelectorAll('details:not([open])')];
        d.forEach(x => { x.open = true; x.dataset.verifyOpened = ''; }); return d.length; })) {
        await page.evaluate(FRAMES);
        await run('layout', w, ' (details open)');
        await page.evaluate(() => document.querySelectorAll('[data-verify-opened]').forEach(x => {
          (x as HTMLDetailsElement).open = false; delete (x as HTMLElement).dataset.verifyOpened; }));
      }
    }
    await run('once', null);
    if (via === 'scheme') await run('motion', null);
    if (via === 'scheme' && theme === cfg.themes[0]) await run('print', null);
  } finally { await ctx.close(); }
  return { ...out, hasSwitch };
}

/** Both paths for one page and theme: the colour scheme, then the page's switch when it has a visible one. */
export async function checkTheme(browser: Browser, origin: string, path: string, cfg: Resolved, theme: Theme): Promise<Checked> {
  const first = await checkPage(browser, origin, path, cfg, theme, 'scheme');
  if (!first.hasSwitch) return first;
  const second = await checkPage(browser, origin, path, cfg, theme, 'switch');
  for (const [k, v] of Object.entries(second.examined)) first.examined[k as Rule] = (first.examined[k as Rule] ?? 0) + v;
  return { findings: [...first.findings, ...second.findings], examined: first.examined, notes: [...first.notes, ...second.notes] };
}

/** Declare one Playwright test per page and theme. Call it from a spec file. */
export function verifySite(site: SiteConfig): void {
  const cfg = resolveConfig(site);
  const test = base.extend<object, { origin: string }>({
    origin: [async ({}, use) => { const s = await serve(cfg.base); await use(s.origin); s.close(); }, { scope: 'worker' }],
  });
  test.describe.configure({ mode: 'parallel' });
  const meta = { pages: cfg.pages, widths: cfg.widths, themes: cfg.themes, rules: cfg.rules, allowEmpty: cfg.allowEmpty };
  for (const path of cfg.pages) for (const theme of cfg.themes) {
    // the annotation tells the reporter which tests are the pack's, so it can name one that did not finish
    test(`${path} ${theme}`, { annotation: { type: 'verify', description: path } }, async ({ browser, origin }, info) => {
      const r = await checkTheme(browser, origin, path, cfg, theme);
      await info.attach('verify', { contentType: 'application/json', body: JSON.stringify({ ...r, meta }) });
      expect(r.findings.map(f => `${f.rule} [${f.width ?? '-'} ${f.via}] ${f.detail}`)).toEqual([]);
    });
  }
}
