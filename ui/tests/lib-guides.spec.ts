// Rule 5 of the guides (ui/guide-check.mjs): each example mounts, good or bad, and has each element that the contract does not call optional.
// An example is opened as a person copies it: the file alone on a page, with lib/ beside it as `ui/take.py --into lib` writes it. The first example of an instrument must sound.
import { expect, test, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { guides, LIB, needed } from '../guide-check.mjs';
import { guideRuns } from '../touched.mjs';

const TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
const ALL = guides().filter((g: any) => g.guide && g.contract);
const file = (g: any, markup: string) => readFileSync(join(g.folder, markup), 'utf8');

/** What is wrong with an example, each with its repair. `markup` is the text of its file. */
async function wrong(page: Page, { part, contract }: any, markup: string) {
  const faults: string[] = [], lost: string[] = [];
  page.on('pageerror', e => faults.push(`the script stops: ${e.message}. Repair: the script of the example`));
  await page.route('http://copy.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path === 'page.html') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>${part}</title>\n${markup}</html>` });
    const at = path.startsWith('lib/') && join(LIB, path.slice(4));
    if (at && existsSync(at)) return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: readFileSync(at, 'utf8') });
    if (path !== 'favicon.ico') lost.push(path);
    return r.fulfill({ status: 404 });
  });
  await page.goto('http://copy.test/page.html', { waitUntil: 'load' });
  for (const path of lost) faults.push(`${path} is not there. Repair: ./lib/ holds what take.py brings`);
  const code = [`${part}.js`, `instruments/${part}.js`].find(f => existsSync(join(LIB, f))); // a card and a row have none
  // mount() says which roots it holds (core.js): no root, no library
  const seen = await page.evaluate(([part, names]) => ({
    part: !!document.querySelector(`[data-part="${part}"]`), missing: names.filter(n => !document.querySelector(`[data-el="${n}"]`)),
    mounted: ((globalThis as any)[Symbol.for('toolkit.lib.roots')]?.size ?? 0) > 0,
    lost: [...document.querySelectorAll('[aria-controls]')].map(e => e.getAttribute('aria-controls')!).filter(id => !document.getElementById(id)),
  }), [part, needed(contract)] as const);
  if (!seen.part) faults.push(`there is no data-part="${part}". Repair: write it on the part`);
  for (const name of seen.missing) faults.push(`the element ${name} is not there. Repair: write data-el="${name}", or say "optional" in ${part}.json when it is`);
  for (const id of seen.lost) faults.push(`aria-controls="${id}" names nothing. Repair: give the panel this id`);
  if (code && !seen.mounted) faults.push(`it does not mount. Repair: import './lib/${code}' and call mount(document)`);
  return faults;
}
const named = (g: any, i: number, faults: string[]) => faults.map(f => `${g.part}.guide.json  examples[${i}].markup, ${g.guide.examples[i].markup}  rule 5: ${f}`);

for (const g of ALL.filter(g => guideRuns(g.part))) g.guide.examples.forEach((example: any, i: number) => test(`the guide of ${g.part}: "${example.name}" mounts, with each element of the contract`, async ({ page }) => {
  expect(named(g, i, await wrong(page, g, file(g, example.markup)))).toEqual([]);
}));

const of = (part: string) => ALL.find((g: any) => g.part === part)!;
for (const [name, from, to, want] of [
  ['an element is not there', /<div data-el="panel".*<\/div>\n/g, '', 'the element panel is not there. Repair: write data-el="panel"'],
  ['the part has another name', 'data-part="tabs"', 'data-part="tab"', 'there is no data-part="tabs"'],
  ['nobody mounts it', 'mount(document);', '', 'it does not mount. Repair: import'],
  ['the script stops', 'mount(document);', 'mount(document); mount(document);', 'the script stops: '],
  ['a file that the library does not have', "'./lib/tabs.js'", "'./lib/tab.js'", 'lib/tab.js is not there'],
  ['a tab with no panel', 'id="plan-week"', 'id="plan-weak"', 'aria-controls="plan-week" names nothing'],
] as const) test(`found: ${name}`, async ({ page }) => {
  const g = of('tabs'), text = file(g, g.guide.examples[0].markup), bad = text.replace(from as any, to);
  expect(bad, 'the planted fault changes the file').not.toBe(text);
  const found = named(g, 0, await wrong(page, g, bad));
  expect(found.join('\n')).toContain(want);
  for (const f of found) expect(f).toMatch(/^tabs\.guide\.json {2}examples\[0\]\.markup, tabs\.views\.html {2}rule 5: .+Repair: /);
});

/** The loudest sample that reaches the speaker, and the pitches of the tones that started. */
const listen = (page: Page) => page.addInitScript(() => {
  const w = window as any, connect = AudioNode.prototype.connect as any, start = OscillatorNode.prototype.start;
  w.pitches = []; w.ears = [];
  AudioNode.prototype.connect = function (this: AudioNode, to: any, ...rest: any[]) {
    if (to instanceof AudioDestinationNode) { const ear = new AnalyserNode(this.context as AudioContext); connect.call(this, ear); w.ears.push(ear); }
    return connect.call(this, to, ...rest);
  } as any;
  OscillatorNode.prototype.start = function (...a) { w.pitches.push(Math.round(this.frequency.value)); return start.apply(this, a); };
  w.loud = () => Math.max(0, ...w.ears.map((ear: AnalyserNode) => { const data = new Float32Array(ear.fftSize); ear.getFloatTimeDomainData(data); return Math.max(...data.map(Math.abs)); }));
});
test('the first example of the handpan sounds when it is copied: one hit, the tone of its note, and it can be seen on a phone', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await listen(page);
  const g = of('handpan');
  expect(await wrong(page, g, file(g, g.guide.examples[0].markup))).toEqual([]);
  const field = page.locator('[data-el="field"][value="69"]'), box = (await field.boundingBox())!;
  expect(Math.min(box.width, box.height), 'a field is 48 px or more').toBeGreaterThanOrEqual(48);
  expect(await page.evaluate(() => (window as any).pitches), 'silent until a hand comes').toEqual([]);
  await field.click();
  expect(await page.evaluate(() => (window as any).pitches), 'A4 and the two tones over it').toEqual([440, 880, 1320]);
  // a WebKit with no sound card does not run its clock: there the tones are counted, not heard
  if (browserName === 'chromium') await expect.poll(() => page.evaluate(() => (window as any).loud()), { message: 'a sample that is not zero' }).toBeGreaterThan(0.01);
});

test('the page of the two guides: no request, nothing wider than a phone, both parts live in both looks', async ({ page }) => {
  const asked: string[] = [], errors: string[] = [];
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) asked.push(r.url()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(new URL('../../docs/plans/ds-1/guides.html', import.meta.url).href);
  for (const look of ['esc', 'ram']) {
    const live = (part: string) => page.locator(`[data-part-of="${part}"][data-look="${look}"]`);
    await live('tabs').getByRole('tab', { name: 'Week' }).click();
    await expect(live('tabs').getByRole('tabpanel', { name: 'Week' })).toBeVisible();
    const field = live('handpan').locator('[data-el="field"][value="69"]');
    await field.click();
    await expect(field).toHaveAttribute('data-hit', 'hand');
  }
  for (const code of await page.locator('summary').all()) await code.click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll').toBe(360);
  expect({ asked, errors }).toEqual({ asked: [], errors: [] });
});
