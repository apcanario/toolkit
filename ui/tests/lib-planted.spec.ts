// front-check.mjs: one planted fault for each rule, and those that a component has in its own file (ui/each/<name>.json, "planted"), and the second half of those in the parts of a desktop app (front-check/desk.ts). The rest of the check: front-check.spec.ts, in the job `ui`, which is one machine.
// Here for the time: the jobs `board` take the files that begin with lib, and are cut by their time. So the faults of a new component make `ui` no longer.
import { expect, test } from '@playwright/test';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { check, lineFor } from '../front-check.mjs';
import { EACH } from './each';
import { plantDesk } from './front-check/desk';
import { PLANTED, copy, desk, short } from './front-check/planted';
import { sideBySide } from './front-check/side-by-side';

test.skip(({ browserName }) => browserName !== 'chromium', 'the check opens Chromium');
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
