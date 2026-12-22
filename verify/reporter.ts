// Writes verify-report.json from the tests' attachments, prints what each rule examined, and fails the run when a
// rule examined nothing in the whole run (no rule passes on nothing) unless the config's allowEmpty names it.
import { writeFileSync } from 'node:fs';
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import type { Found, Note } from './run.ts';

type Part = { findings: Found[]; examined: Record<string, number>; notes: Note[];
  meta: { pages: string[]; widths: number[]; themes: string[]; rules: string[]; allowEmpty: string[] } };

export default class VerifyReporter implements Reporter {
  private parts = new Map<string, Part>();
  private file: string;
  constructor(o: { outputFile?: string } = {}) { this.file = o.outputFile ?? 'verify-report.json'; }

  onTestEnd(test: TestCase, result: TestResult): void {
    const a = result.attachments.find(x => x.name === 'verify' && x.body);
    if (a) this.parts.set(test.id, JSON.parse(a.body!.toString()));
  }

  onEnd(_result: FullResult): { status: FullResult['status'] } | void {
    const parts = [...this.parts.values()];
    if (!parts.length) return;
    const meta = parts[0].meta, examined: Record<string, number> = Object.fromEntries(meta.rules.map(r => [r, 0]));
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
    writeFileSync(this.file, JSON.stringify({ ok: !failures.length, pages: meta.pages, widths: meta.widths, themes: meta.themes,
      failures, not_measured: notes, examined }, null, 2));
    console.log(`verify: examined ${Object.entries(examined).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    console.log(`verify: ${failures.length ? 'FAIL' : 'ok'} ${meta.pages.length} page(s) x ${meta.widths.length} widths x ` +
      `${meta.themes.length} themes: ${failures.length} finding(s), ${cases} case(s) not measured; ${this.file}`);
    for (const page of new Set(notes.map(n => n.page))) {
      const why = new Map<string, number>(), of = notes.filter(n => n.page === page);
      for (const n of of) { const w = n.detail.split(' not measured: ').pop()!; why.set(w, (why.get(w) ?? 0) + n.cases); }
      console.log(`verify: not measured on ${page}: ${of.length} element(s), ${of.reduce((s, n) => s + n.cases, 0)} case(s): ` +
        [...why].map(([w, c]) => `${w} ${c}`).join('; '));
    }
    if (empty.length) return { status: 'failed' };
  }
}
