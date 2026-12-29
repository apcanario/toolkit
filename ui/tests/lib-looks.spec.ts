// The front check of each look that the base does not draw, one test for each: every part, state, mode and rule, as `node ui/front-check.mjs ui/fronts/* ui/concepts/*` has it on one machine.
// On GitHub the job `front` checks the other looks, and compares all with those; here these are compared with each other. So each look is checked one time, and each pair is compared one time.
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { APART, lineFor, reached, sift } from '../front-check.mjs';
import { asOneStep } from './front-check/side-by-side';

const LOOKS = APART.looks() as string[], KNOWN = JSON.parse(readFileSync(new URL('../front-known.json', import.meta.url), 'utf8')).faults;
for (const [i, look] of LOOKS.entries()) test(`the front check of ${basename(look)}: no fault`, async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'the check of a look of this repo is one in Chromium');
  test.setTimeout(300_000);
  const { faults, looks, parts } = await asOneStep(browser, () => reached([look], { jobs: 4, browser, beside: LOOKS.slice(i + 1) }));
  expect(sift(faults, KNOWN, looks, parts).fresh.map(lineFor)).toEqual([]);
});
