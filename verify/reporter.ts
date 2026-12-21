// Writes verify-report.json from the tests' attachments, prints what each rule examined, and fails the run when a
// rule examined nothing in the whole run (no rule passes on nothing) unless the config's allowEmpty names it.
import { writeFileSync } from 'node:fs';
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import type { Found } from './run.ts';

type Part = { findings: Found[]; examined: Record<string, number>; notes: string[];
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
    const notes = [...new Set(parts.flatMap(p => p.notes))].sort();
    writeFileSync(this.file, JSON.stringify({ ok: !failures.length, pages: meta.pages, widths: meta.widths, themes: meta.themes,
      failures, not_measured: notes, examined }, null, 2));
    console.log(`verify: examined ${Object.entries(examined).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    console.log(`verify: ${failures.length ? 'FAIL' : 'ok'} ${meta.pages.length} page(s) x ${meta.widths.length} widths x ` +
      `${meta.themes.length} themes: ${failures.length} finding(s), ${notes.length} not measured; ${this.file}`);
    if (empty.length) return { status: 'failed' };
  }
}
