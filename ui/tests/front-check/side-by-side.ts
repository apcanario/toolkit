// Many tests that each make one run of the check. A run waits most of its time for the next frame of a screen, so a worker with one run at a time leaves the machine half idle.
// Here the tests of a group stay in one worker, and the runs of the next ones go on while this one waits. Each test keeps its name, a folder and a run of its own, and its own answer.
import { test, type Browser } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const GROUP = 16; // small enough that no worker ends long after the others
const LIB = fileURLToPath(new URL('../../lib', import.meta.url));
type Case = readonly [name: string, parts: string | readonly string[], ...rest: any[]];

/** How long the run of a case is beside the others, by the controls in its parts: each is looked at in each of its states. A wrong guess costs time and no answer. */
const controls = new Map<string, number>();
function long([, parts]: Case) {
  const of = (part: string) => { const file = ['parts', 'instruments'].map(f => join(LIB, f, `${part}.html`)).find(existsSync); return file ? readFileSync(file, 'utf8').match(/<(?:a|button|input|select|summary|textarea)\b/g)?.length ?? 0 : 0; };
  let sum = 0;
  for (const part of typeof parts === 'string' ? parts.split(',') : parts) { if (!controls.has(part)) controls.set(part, of(part)); sum += controls.get(part)!; }
  return sum;
}

/** The test runner writes a step and reads the stack for each call to the browser, and a run makes hundreds: half of its work in Node. In here they are one call for the runner, as those that Playwright makes inside of its own.
    The browser gets the same calls. A Playwright without this name runs them as before, only slower. */
export const asOneStep = <R>(browser: Browser, run: () => Promise<R>): Promise<R> => { const one = browser as any; return one._wrapApiCall ? one._wrapApiCall(run, { internal: true }) : run(); };

/** `begin` makes the folder and the run of one case, `judge` says in its test if the answer is right. What `begin` throws is thrown in the test of that case. */
export function sideBySide<C extends Case, R>(cases: readonly C[], title: (name: string) => string, begin: (one: C, browser: Browser, dir: string) => Promise<R>, judge: (one: C, answer: R) => void) {
  const groups = Math.ceil(cases.length / GROUP);
  for (let g = 0; g < groups; g++) test.describe(() => {
    test.describe.configure({ mode: 'default' }); // one worker, in this order; after a test that fails the rest goes on in a new one
    // the cases of one part stand together in the list and are dealt out here, and the long ones of a group are judged last
    const group = cases.filter((_, i) => i % groups === g).sort((a, b) => long(a) - long(b)), runs = new Map<number, Promise<R>>();
    for (const [at, one] of group.entries()) test(title(one[0]), async ({ browser }, info) => {
      if (!runs.size) {
        // as many tabs in all workers as the check itself opens: three for each processor, 12 at the most
        const tabs = Math.max(1, Math.floor(Math.min(12, 3 * cpus().length) / info.config.workers)), dir = info.outputDir;
        let first = at, last = group.length - 1;
        const go = async (next: () => number) => { while (first <= last) { const i = next(), run = asOneStep(browser, async () => begin(group[i], browser, join(dir, String(i)))); runs.set(i, run); await run.catch(() => {}); } };
        // one tab goes on in the order of the tests, so the test that waits has its run; the others come from the end, so a long run has begun well before its test, whose time is that of each test
        for (let i = 0; i < tabs; i++) void go(i ? () => last-- : () => first++);
      }
      judge(one, await runs.get(at)!);
    });
  });
}
