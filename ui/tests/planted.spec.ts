// front-check.mjs with planted faults: one fault for each rule, those that a component has in its own file (ui/each/<name>.json, "planted"), and the second half of those in the parts of a desktop app (front-check/desk.ts). The rest of the check: front-check.spec.ts, in the job `ui`.
// They run in six parts, by planted.config.ts, a test_planted*.py in ui/, gate/ and template/ and verify/tests/looks.spec.ts, for no job has room for all (docs/plans/tk-64/README.md). A pull request runs those of the components that it reaches (touched.mjs), and main all.
import { expect } from '@playwright/test';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { check, lineFor } from '../front-check.mjs';
import { EACH } from './each';
import { plantDesk } from './front-check/desk';
import { PLANTED, copy, desk, short } from './front-check/planted';
import { sideBySide } from './front-check/side-by-side';

sideBySide(PLANTED, name => `planted: ${name}`, async ([name, parts, changes, faults, , scenes], browser, out) => {
  const dir = copy(out, changes);
  if (name === 'a part with no markup') rmSync(join(dir, 'markup/row.html'));
  // both modes only where a mode is what is broken: the rest is the same code
  return check([dir], { parts: parts.split(','), jobs: 1, browser, scenes, ...!faults.some(f => f.startsWith('mode')) && { modes: ['light'] } });
}, ([, , , faults, line], found) => {
  const lines = found.faults.map(lineFor).join('\n');
  expect([...new Set(found.faults.map(short))].sort(), lines).toEqual([...new Set(faults)].sort());
  expect(lines).toMatch(line);
});
sideBySide(Object.values(EACH).flatMap(own => own.planted ?? []), name => `planted in one component: ${name}`, ([, parts, changes], browser, out) => desk(browser, join(out, 'rcl'), changes, parts), ([, , , want], found) => {
  expect([...new Set(found.filter((f: any) => !/right to left|long words/.test(f.rule)).map(short))].sort()).toEqual([...want].sort());
});
plantDesk(1);
