// front-check.mjs of ui/ with planted faults: one fault for each rule, those that a component has in its own file (ui/each/<name>.json, "planted"), and the second half of those in the parts of a desktop app (ui/tests/front-check/desk.ts). The rest of the check: ui/tests/front-check.spec.ts, in the job `ui`.
// Here for the time: `ui` and the jobs `board` were over theirs, and the job of verify/ ended after three minutes (docs/plans/tk-53/README.md). A pull request runs those of the components that it reaches (ui/touched.mjs), and main all.
import { expect } from '@playwright/test';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { check, lineFor } from '../../ui/front-check.mjs';
import { EACH } from '../../ui/tests/each';
import { plantDesk } from '../../ui/tests/front-check/desk';
import { PLANTED, copy, desk, short } from '../../ui/tests/front-check/planted';
import { sideBySide } from '../../ui/tests/front-check/side-by-side';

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
