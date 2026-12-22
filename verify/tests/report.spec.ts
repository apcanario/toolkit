// A whole run as a site runs it (verifySite + verifyConfig in tests/site/): exit code and verify-report.json.
import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
function run(pages: string, timeout = 30_000) {
  const out = mkdtempSync(join(tmpdir(), 'verify-'));
  const env = { ...process.env, SITE_PAGES: pages, SITE_TIMEOUT: String(timeout), OUT: out, PLAYWRIGHT_HTML_OUTPUT_DIR: join(out, 'html') };
  for (const k of Object.keys(env)) if (k.startsWith('TEST_') || k.startsWith('PW_')) delete env[k];
  const p = spawnSync('npx', ['playwright', 'test', '-c', join(here, 'site/playwright.config.ts')], { env, encoding: 'utf8', cwd: here });
  return { code: p.status, log: p.stdout + p.stderr, report: JSON.parse(readFileSync(join(out, 'verify-report.json'), 'utf8')) };
}

test.describe.configure({ mode: 'parallel' });
test('a clean site passes and every rule examined something', async () => {
  const r = run('/clean.html');
  expect(r.code, r.log).toBe(0);
  expect(r.report.ok).toBe(true);
  expect(Object.values(r.report.examined).every(n => (n as number) > 0)).toBe(true);
});

test('a finding fails the run; a rule that examined nothing fails it too', async () => {
  const r = run('/console.html');
  expect(r.code, r.log).toBe(1);
  const rules = new Set(r.report.failures.map((f: { rule: string }) => f.rule));
  expect(r.report.failures.find((f: { rule: string; detail: string }) => f.rule === 'console' && /planted error/.test(f.detail))).toBeTruthy();
  expect(rules.has('images') && rules.has('diagram')).toBe(true);
  expect(r.report.failures.filter((f: { page: string }) => f.page === '*').every((f: { detail: string }) => /examined nothing/.test(f.detail))).toBe(true);
});

test('what is not measured names its page, its reason and its cases, and does not fail the run by itself', async () => {
  const r = run('/clean.html,/contrast-unknown.html');
  const of = r.report.not_measured.filter((n: { page: string }) => n.page === '/contrast-unknown.html');
  expect(of).toHaveLength(5);
  // one width, two themes, no switch on the page: two cases each
  expect(of).toContainEqual({ page: '/contrast-unknown.html', detail: '.image: contrast not measured: a background image on p.image behind it', cases: 2 });
  expect(r.report.failures.filter((f: { rule: string }) => f.rule === 'contrast')).toEqual([]);
  expect(r.log).toContain('verify: not measured on /contrast-unknown.html: 5 element(s), 10 case(s): ');
  expect(r.log).toContain('SVG text 2');
  expect(r.log).toMatch(/2 themes: .*NOT MEASURED: 18 case\(s\) on 2 page\(s\) \(\/clean\.html, \/contrast-unknown\.html\)/);
});

test('a page test that runs out of time fails the summary and is named', async () => {
  const r = run('/clean.html,/hang.html', 15_000);
  expect(r.code, r.log).toBe(1);
  expect(r.log).toMatch(/verify: FAILED .* 0 finding\(s\), 2 page test\(s\) did not finish/);
  expect(r.log).toContain('verify: did not finish (timedOut), page not checked: /hang.html light');
  expect(r.log).not.toContain('verify: ok');
  expect(r.report.ok).toBe(false);
  expect(r.report.unfinished).toEqual(['light', 'dark'].map(t => ({ test: `/hang.html ${t}`, status: 'timedOut' })));
});

test('a run where no page test finishes still writes a report that is not ok', async () => {
  const r = run('/hang.html', 3_000);
  expect(r.code, r.log).toBe(1);
  expect(r.log).toMatch(/verify: FAILED .* 2 page test\(s\) did not finish/);
  expect(r.report).toMatchObject({ ok: false, failures: [] });
  expect(r.report.unfinished).toHaveLength(2);
});
