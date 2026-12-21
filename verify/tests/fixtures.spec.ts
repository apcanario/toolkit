// Every rule proved by a planted fault: the clean page has no finding (on both paths: the colour scheme and the
// page's switch) and examines something under every rule; each fault page is caught by its own rule and no other.
import { test, expect, type Browser } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { resolveConfig, RULE_NAMES, type Rule } from '../config.ts';
import { checkPage } from '../run.ts';
import { serve } from '../serve.ts';

const dir = fileURLToPath(new URL('../fixtures/', import.meta.url));
const cfg = resolveConfig({ base: dir, widths: [320, 1024], themeSwitch: { selector: '.theme-switch', attribute: 'data-theme' } });
let site: { origin: string; close: () => void };
test.beforeAll(async () => { site = await serve(dir); });
test.afterAll(() => site.close());

async function all(browser: Browser, path: string) {
  const findings = [], examined: Partial<Record<Rule, number>> = {}, vias: string[] = [];
  for (const theme of cfg.themes) for (const via of ['scheme', 'switch'] as const) {
    if (via === 'switch' && !vias.includes(`${theme} switch?`)) continue;
    const r = await checkPage(browser, site.origin, path, cfg, theme, via);
    if (r.hasSwitch && via === 'scheme') vias.push(`${theme} switch?`);
    vias.push(`${theme} ${via}`);
    findings.push(...r.findings);
    for (const [k, v] of Object.entries(r.examined)) examined[k as Rule] = (examined[k as Rule] ?? 0) + v;
  }
  return { findings, examined, vias: vias.filter(v => !v.endsWith('?')) };
}

test('clean page: no finding, every rule examined something', async ({ browser }) => {
  const r = await all(browser, '/clean.html');
  expect(r.vias).toEqual(['light scheme', 'light switch', 'dark scheme', 'dark switch']);
  expect(r.findings).toEqual([]);
  for (const rule of RULE_NAMES) expect(r.examined[rule], rule).toBeGreaterThan(0);
});

for (const rule of RULE_NAMES) {
  test(`fault page caught: ${rule}`, async ({ browser }) => {
    const r = await all(browser, `/${rule}.html`);
    expect([...new Set(r.findings.map(f => f.rule))], JSON.stringify(r.findings, null, 1)).toEqual([rule]);
  });
}
