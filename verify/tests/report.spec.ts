// A whole run as a site runs it (verifySite + verifyConfig in tests/site/): exit code and verify-report.json.
import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
function run(pages: string) {
  const out = mkdtempSync(join(tmpdir(), 'verify-'));
  const env = { ...process.env, SITE_PAGES: pages, OUT: out, PLAYWRIGHT_HTML_OUTPUT_DIR: join(out, 'html') };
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
