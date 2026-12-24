// front-check.mjs in WebKit: the job of the library has that browser (UI_WEBKIT=1). The starter passes, and a fault that only WebKit shows is found.
import { expect, test } from '@playwright/test';
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, lineFor } from '../front-check.mjs';

const STARTER = fileURLToPath(new URL('../concepts/starter', import.meta.url));
test.skip(({ browserName }) => browserName !== 'webkit', 'Chromium: front-check-outside.spec.ts');
for (const [name, parts] of [['parts', 'button,choice,switch,slider,tabs,sheet,disclosure,pager,field,card,row,toast'], ['instruments', 'handpan,touch-pad,harmony-pad,dial,number-drag,fader,step-grid,queued-switch']]) test(`the starter in WebKit: ${name}`, async ({ browser }) => {
  test.setTimeout(120_000);
  const { faults } = await check([STARTER], { parts: parts.split(','), all: true, chrome: false, webkit: browser });
  expect(faults.map(lineFor)).toEqual([]);
});
test('a fault that only WebKit shows', async ({ browser }, info) => {
  const dir = join(info.outputDir, 'planted');
  cpSync(STARTER, dir, { recursive: true });
  // only WebKit knows this property
  writeFileSync(join(dir, 'components.css'), `${readFileSync(join(dir, 'components.css'), 'utf8')}\n@supports (hanging-punctuation: first) { .icon { min-width: 30px; min-height: 30px; } }`);
  const { faults } = await check([dir], { parts: ['pager'], all: true, chrome: false, webkit: browser, page: true });
  expect(faults.map(f => [f.rule, f.part])).toEqual([['hit size', 'pager']]);
  expect(faults[0].reason).toMatch(/in WebKit: 30 by 30 px, not 44 by 44/);
  expect(faults[0].picture.png.length).toBeGreaterThan(500);
});
