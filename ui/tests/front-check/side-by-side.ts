// Many tests that each make one run of the check. A run waits most of its time for the next frame of a screen, so a worker with one run at a time leaves the machine half idle.
// Here the tests of a group stay in one worker, and the runs of the next ones go on while this one waits. Each test keeps its name, a folder and a run of its own, and its own answer.
import { expect, test, type Browser } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INSTRUMENTS } from '../../front-check-instruments.mjs';
import { runs } from '../../touched.mjs';

// tabs: of all workers together. A long run mostly waits, and a short one opens a page and works: beside short ones the longest runs passed the time of a test on GitHub, so the long ones stand in groups of their own, with one tab for each of 4 workers
const SHORT = { group: 16, tabs: 12 }, LONG = { group: 8, tabs: 4 }, MANY = 9, SLOW = ['chart', 'plan']; // controls, from which on a run is a long one (an upload has 9, and is looked at in three forms); and the parts with few of them that are long all the same: each is opened again for each of its states
// the check looks at a hit on an instrument by the clock, 40 ms after it and later, and on a full machine a short flash is gone by then. So they have one tab for each of 4 workers, and stand first in their file, with tests of one run after them:
// before the tests of a tint and of the starter, which open more tabs, and before the groups of front-check.spec.ts
const CLOCK = { group: 8, tabs: 4 };
const LIB = fileURLToPath(new URL('../../lib', import.meta.url));
type Case = readonly [name: string, parts: string | readonly string[], ...rest: any[]];

/** How long the run of a case is beside the others, by the controls in its parts: each is looked at in each of its states. A wrong guess costs time and no answer. */
const controls = new Map<string, number>();
function long([, parts]: Case) {
  const of = (part: string) => { const file = ['parts', 'instruments'].map(f => join(LIB, f, `${part}.html`)).find(f => existsSync(f)); return file ? readFileSync(file, 'utf8').match(/<(?:a|button|input|select|summary|textarea)\b/g)?.length ?? 0 : 0; };
  let sum = 0;
  for (const part of typeof parts === 'string' ? parts.split(',') : parts) { if (!controls.has(part)) controls.set(part, SLOW.includes(part) ? MANY : of(part)); sum += controls.get(part)!; }
  return sum;
}

/** The test runner writes a step and reads the stack for each call to the browser, and a run makes hundreds: half of its work in Node. In here they are one call for the runner, as those that Playwright makes inside of its own.
    The browser gets the same calls. A Playwright without this name runs them as before, only slower. */
export const asOneStep = <R>(browser: Browser, run: () => Promise<R>): Promise<R> => { const one = browser as any; return one._wrapApiCall ? one._wrapApiCall(run, { internal: true }) : run(); };

/** A pull request that changes the check or its tests runs each case; one that does neither runs those of the components that it reaches.
    `begin` makes the folder and the run of one case, `judge` says in its test if the answer is right. What `begin` throws is thrown in the test of that case. */
export function sideBySide<C extends Case, R>(every: readonly C[], title: (name: string) => string, begin: (one: C, browser: Browser, dir: string) => Promise<R>, judge: (one: C, answer: R) => void, clock = false) {
  const cases = every.filter(([, parts]) => runs(parts));
  const clocked = cases.find(([, parts]) => (typeof parts === 'string' ? parts.split(',') : parts).some(p => INSTRUMENTS.includes(p)));
  if (clocked && !clock) throw new Error(`"${clocked[0]}" has an instrument in it: its test stands with those of the clock, in front-check-outside.spec.ts`);
  const isLong = (one: C) => !clock && long(one) >= MANY, sets = [{ ...LONG, of: cases.filter(isLong) }, { ...clock ? CLOCK : SHORT, of: cases.filter(one => !isLong(one)) }];
  for (const { group: size, tabs: most, of } of sets) for (let g = 0, groups = Math.ceil(of.length / size); g < groups; g++) test.describe(() => {
    test.describe.configure({ mode: 'default' }); // one worker, in this order; after a test that fails the rest goes on in a new one
    // the cases of one part stand together in the list and are dealt out here, and the longest of a group are judged last
    const group = of.filter((_, i) => i % groups === g).sort((a, b) => long(a) - long(b)), runs = new Map<number, Promise<{ answer: R; ms: number }>>();
    let going = false;
    for (const [at, one] of group.entries()) test(title(one[0]), async ({ browser }, info) => {
      const start = (i: number) => {
        if (!runs.has(i)) {
          const began = Date.now(), run = asOneStep(browser, async () => begin(group[i], browser, join(info.outputDir, String(i)))).then(answer => ({ answer, ms: Date.now() - began }));
          run.catch(() => {}); // it is told in the test of the case
          runs.set(i, run);
        }
        return runs.get(i)!;
      };
      const mine = start(at); // with -g the tests before it can be left out, and then nobody has begun it
      if (!going) {
        going = true;
        const all = Math.min(most, Math.ceil(most / 4 * cpus().length)), hands = Math.max(4, info.config.workers), tabs = Math.max(1, Math.floor(all / hands) + (info.parallelIndex < all % hands ? 1 : 0)); // with three workers, as in the jobs `board`, each has its fourth of the tabs, and the last fourth stays free: the others can have tests that measure a time
        let first = at, last = group.length - 1;
        const go = async (next: () => number) => { while (first <= last) await start(next()).catch(() => {}); };
        // one tab goes on in the order of the tests, so the test that waits has its run; the others come from the end, so a long run has begun well before its test
        for (let i = 0; i < tabs; i++) void go(i ? () => last-- : () => first++);
      }
      const { answer, ms } = await mine;
      info.annotations.push({ type: 'run', description: `${ms} ms` });
      // the test waits only for the end of its run, so the time of a test is asked of the whole run here
      if (ms > info.timeout * 2 / 3) console.log(`near the time of a test: ${title(one[0])}: ${ms} ms`);
      expect(ms, `the run of the check, in ms: it has the time of a test`).toBeLessThan(info.timeout);
      judge(one, answer);
    });
  });
}
