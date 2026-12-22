// Writes verify-report.json from the tests' attachments, prints what each rule examined, and fails the run when a
// rule examined nothing in the whole run (no rule passes on nothing) unless the config's allowEmpty names it, or when
// a page test did not finish (out of time, an error, never started): its page was not checked.
import { writeFileSync } from 'node:fs';
import type { FullConfig, FullResult, Reporter, Suite, TestCase, TestResult } from '@playwright/test/reporter';
import type { Found, Note } from './run.ts';

type Part = { findings: Found[]; examined: Record<string, number>; notes: Note[];
  meta: { pages: string[]; widths: number[]; themes: string[]; rules: string[]; allowEmpty: string[] } };

export default class VerifyReporter implements Reporter {
  private parts = new Map<string, Part>();
  private ran = false;
  private open = new Map<string, { test: string; status: string }>();   // the pack's tests with no result to read
  private file: string;
  constructor(o: { outputFile?: string } = {}) { this.file = o.outputFile ?? 'verify-report.json'; }

  onBegin(_config: FullConfig, suite: Suite): void {
    for (const t of suite.allTests()) if (t.annotations.some(a => a.type === 'verify')) this.open.set(t.id, { test: t.title, status: 'not run' });
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.ran = true;
    const a = result.attachments.find(x => x.name === 'verify' && x.body);
    if (a) { this.parts.set(test.id, JSON.parse(a.body!.toString())); this.open.delete(test.id); }
    else if (test.annotations.some(x => x.type === 'verify')) { this.parts.delete(test.id); this.open.set(test.id, { test: test.title, status: result.status }); }
  }

  onEnd(result: FullResult): { status: FullResult['status'] } | void {
    const parts = [...this.parts.values()], unfinished = [...this.open.values()];
    if (!parts.length && !unfinished.length) return;
    if (!this.ran && result.status === 'passed') return;   // playwright test --list
    const meta: Part['meta'] = parts[0]?.meta ?? { pages: [], widths: [], themes: [], rules: [], allowEmpty: [] }, examined: Record<string, number> = Object.fromEntries(meta.rules.map(r => [r, 0]));
    for (const p of parts) for (const [k, v] of Object.entries(p.examined)) examined[k] += v;
    const failures: (Omit<Found, 'theme' | 'via' | 'width'> & Partial<Found>)[] = parts.flatMap(p => p.findings);
    const empty = meta.rules.filter(r => !examined[r] && !meta.allowEmpty.includes(r));
    for (const rule of empty) failures.push({ page: '*', rule: rule as Found['rule'],
      detail: 'examined nothing in the whole run: the rule cannot pass on nothing; allowEmpty names a rule with nothing to examine' });
    // what was not measured: each element once per page, with its cases (one per width, theme, switch path and fold)
    const seen = new Map<string, Note & { cases: number }>();
    for (const n of parts.flatMap(p => p.notes)) {
      const k = `${n.page} ${n.detail}`;
      seen.set(k, { ...n, cases: (seen.get(k)?.cases ?? 0) + 1 });
    }
    const notes = [...seen.values()].sort((a, b) => a.page.localeCompare(b.page) || a.detail.localeCompare(b.detail));
    const cases = notes.reduce((s, n) => s + n.cases, 0);
    const ok = !failures.length && !unfinished.length, pages = [...new Set(notes.map(n => n.page))];
    writeFileSync(this.file, JSON.stringify({ ok, pages: meta.pages, widths: meta.widths, themes: meta.themes,
      failures, unfinished, not_measured: notes, examined }, null, 2));
    console.log(`verify: examined ${Object.entries(examined).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    console.log(`verify: ${ok ? 'ok' : 'FAILED'} ${meta.pages.length} page(s) x ${meta.widths.length} widths x ` +
      `${meta.themes.length} themes: ${failures.length} finding(s), ${unfinished.length} page test(s) did not finish, ` +
      `${cases ? `NOT MEASURED: ${cases} case(s) on ${pages.length} page(s) (${pages.join(', ')})` : '0 case(s) not measured'}; ${this.file}`);
    for (const u of unfinished) console.log(`verify: did not finish (${u.status}), page not checked: ${u.test}`);
    for (const page of pages) {
      const why = new Map<string, number>(), of = notes.filter(n => n.page === page);
      for (const n of of) { const w = n.detail.split(' not measured: ').pop()!; why.set(w, (why.get(w) ?? 0) + n.cases); }
      console.log(`verify: not measured on ${page}: ${of.length} element(s), ${of.reduce((s, n) => s + n.cases, 0)} case(s): ` +
        [...why].map(([w, c]) => `${w} ${c}`).join('; '));
    }
    if (result.status === 'passed' && !ok) return { status: 'failed' };
  }
}
