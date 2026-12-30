// front-check.mjs: a clean look passes, and one planted fault per rule fails, with no other fault beside it. `cd ui && npx playwright test front-check`.
// The clean look is tests/front-check/tidy/. A case breaks one thing in a copy and looks at the parts that it touches. One fault for each rule, and those that a component has in its own file (ui/each/), run in the job `design`: verify/tests/front-check.spec.ts. So does each second fault of the parts of a desktop app (front-check/desk.ts).
import { expect, test, type Browser } from '@playwright/test';
import { execFile } from 'node:child_process';
import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alike, check, contract, lineFor, sift } from '../front-check.mjs';
import { cut, decode } from '../front-check-pixels.mjs';
import { DESK, plantDesk } from './front-check/desk';
import { sideBySide } from './front-check/side-by-side';
import { FORMED, FOUR, PIC, RCL, TIDY, copy, css, desk, hang, script, short, tiles, type Change } from './front-check/planted';

const TOOL = fileURLToPath(new URL('../front-check.mjs', import.meta.url));


// the parts beside the switchboard: not in the clean look, so a look that has them is copied
const RAM = fileURLToPath(new URL('../fronts/ram', import.meta.url));
type InRam = [name: string, part: string, file: string, from: string | RegExp, to: string, want: string[]];
const inRam = ([, part, file, from, to]: InRam, browser: Browser, out: string) => {
  const dir = join(out, 'planted'), path = join(dir, file);
  cpSync(RAM, dir, { recursive: true });
  const was = readFileSync(path, 'utf8'), now = was.replace(from, to);
  expect(now, 'the change finds its place').not.toBe(was);
  writeFileSync(path, now);
  return check([dir], { parts: [part], jobs: 1, browser, modes: ['light'] });
};
sideBySide<InRam, any>([
  ['a tick that is done looks as at rest', 'tick-row', 'extra.css', /\.x-tick\[aria-pressed="true"\][^{]*\{[^}]*\}/g, '', ['state / tick-row / done']],
  ['a slider that is held looks as at rest', 'slider-ticks', 'extra.css', /\.x-slide\[data-held\][^{]*\{[^}]*\}/g, '', ['state / slider-ticks / held']],
  ['a hit that nobody sees', 'bands', 'instruments/bands.css', '.x-band[data-hit]::after { opacity: 1;', '.x-band[data-hit]::after { opacity: 0;', ['state / bands / hit']],
  ['controls that do not go away', 'hidden-controls', 'extra.css', 'opacity: 0; visibility: hidden;', '', ['state / hidden-controls / hidden']],
  ['a tile that is open looks as at rest', 'tiles', 'extra.css', /\.x-tile\[aria-expanded="true"\](?:::after)? \{[^}]*\}/g, '', ['state / tiles / open']],
  ['a small picture that is chosen looks as at rest', 'gallery', 'extra.css', '.x-thumb[aria-checked="true"]::after { box-shadow: inset 0 0 0 5px var(--shomen), inset 0 0 0 7px var(--line); }', '', ['state / gallery / chosen']],
  ['the line of a hold grows with less motion', 'long-press', 'extra.css', /@media \(prefers-reduced-motion[^\n]*\n/, '', ['motion / long-press / pressed']],
], name => `planted beside the board: ${name}`, async (one, browser, out) => inRam(one, browser, out), ([, , , , , want], found) => {
  expect([...new Set(found.faults.map(short))], found.faults.map(lineFor).join('\n')).toEqual([...want]);
});
// the reading parts: what the check asks of them alone, and of what opens over the page
sideBySide<InRam, any>([
  ['the place where one is looks as the others', 'contents', 'reader.css', /\.r-links a\[aria-current\][^{}]*\{[^}]*\}/g, '', ['state / contents / current']],
  ['an edge that says nothing at the left', 'wide', 'reader.css', /\.r-wide\[data-more\*="l"\] \{[^}]*\}/, '', ['state / wide / more at the left', 'state / wide / more on both sides']],
  ['sun and moon at the same time', 'theme', 'reader.css', '.r-sun { display: none; } :host([data-mode="dark"]) .r-sun', ':host([data-mode="dark"]) .r-sun', ['state / theme / light']],
  ['"copied" is a word alone, and it is not to be read', 'copy', 'reader.css', '.r-put[data-state="copied"] { background: var(--work); color: var(--press); }', '.r-put[data-state="copied"] { background: var(--work); color: var(--stock); }', ['contrast / copy / copied']],
  ['a drawer with no scrim', 'drawer', 'reader.css', /\.r-scrim \{ background: [^}]*\}/, '', ['state / drawer / backdrop']],
  ['a drawer that is not there at the side', 'drawer', 'reader.css', '.r-top { border-bottom: var(--rule); }', '.r-top { border-bottom: var(--rule); } .r-drawer:not([data-open]) { visibility: hidden; }', ['state / drawer / side']],
  ['the bar of the reader has an arrow that is 30 px high', 'reader', 'reader.css', '.r-bar .r-sum { min-height: 58px; }', '.r-bar .r-sum { min-height: 0; height: 30px; }', ['hit size / reader']],
], name => `planted in the reading parts: ${name}`, async (one, browser, out) => inRam(one, browser, out), ([, , , , , want], found) => {
  const names = [...new Set<string>(found.faults.map(short))];
  for (const one of want) expect(names.some(n => n.startsWith(one)), `${one} in:\n${found.faults.map(lineFor).join('\n')}`).toBe(true);
});
test('a look can leave out a part beside the board; one that has it has all its elements', async ({ browser }, info) => {
  expect((await check([TIDY], { parts: ['tick-row', 'bands'], jobs: 1, browser, modes: ['light'] })).faults).toEqual([]);
  const dir = join(info.outputDir, 'planted'), path = join(dir, 'markup/tick-row.html');
  cpSync(RAM, dir, { recursive: true });
  writeFileSync(path, readFileSync(path, 'utf8').replace('<i data-el="box" class="x-box"></i>', ''));
  expect((await check([dir], { parts: ['tick-row'], jobs: 1, browser, modes: ['light'] })).faults.map(short)).toEqual(['missing / tick-row']);
});
test('an instrument that the base draws is looked at in a look with a theme, and a switch that waits must look so', async ({ browser }, info) => {
  const at = (look: string) => check([look], { parts: ['queued-switch', 'step-grid'], jobs: 1, browser, siblings: false, modes: ['light'] });
  const clean = await at(RCL); expect(clean.parts).toEqual(['step-grid', 'queued-switch']); expect(clean.faults.map(lineFor)).toEqual([]);
  const dir = join(info.outputDir, 'planted'), path = join(dir, 'theme.css'); cpSync(RCL, dir, { recursive: true });
  writeFileSync(path, `${readFileSync(path, 'utf8')}\n[data-part="queued-switch"] [data-waiting] [data-lamp]::after { opacity: 0; } [data-part="queued-switch"] [data-waiting] > [data-el="switch"] { border-color: transparent; }\n`);
  expect((await at(dir)).faults.map(f => `${f.part} ${f.rule}`)).toContain('queued-switch state');
});

// the parts of a desktop app: the first half of the list. The second one: verify/tests/front-check.spec.ts
plantDesk(0);
test('desk: a part with no fault that is cut into scenes has all of them, in two lines', () => {
  const cut = DESK.filter(([, , changes, want, , scenes]) => scenes && !changes.length && !want.length), key = ([, parts, , , , scenes]: (typeof DESK)[number], half: boolean) => `${parts}: ${(half ? scenes!.slice(1) : scenes!).join('|')}`;
  const [rest, some] = [true, false].map(half => cut.filter(one => (one[5]![0] === 'not') === half).map(one => key(one, half)).sort());
  expect(some.length).toBeGreaterThan(0);
  expect(rest).toEqual(some);
});
test('a scene that a part does not have is told, and does not leave out a walk in silence', async ({ browser }) => {
  const { faults } = await check([RCL], { parts: ['tag'], jobs: 1, browser, modes: ['light'], siblings: false, scenes: ['rest', 'over there'] });
  expect(faults.map((f: any) => f.reason)).toEqual(['the part has no scene "over there": rest, dense']);
});

test('the scenes of an upload are known by day and by night, though its buttons are walked through by day alone', async ({ browser }) => {
  const { faults } = await check([RCL], { parts: ['upload'], jobs: 2, browser, siblings: false, scenes: ['saves', 'fills'] });
  expect(faults.filter(f => f.rule === 'script')).toEqual([]);
});
test('desk: a name of a table in levels that does not turn with the page is found', async ({ browser }, info) => {
  const found = await desk(browser, join(info.outputDir, 'rcl'), [['theme.css', null, '[data-part="table-in-levels"] caption { width: 100cqi; text-align: left; }']], ['table-in-levels'], undefined, { all: true, webkit: false, siblings: false });
  expect(found.find((f: any) => f.rule === 'right to left')?.reason).toContain('"Costs of this year" stays at the left');
});
/** A browser whose pages have a script before all others, and that does something before one kind of picture. A page asks for the next picture only when `before` is done. */
const watched = (browser: any, init: () => void, before?: (page: any, cdp: any) => Promise<void>): any => ({ browserType: () => browser.browserType(), newContext: async (options: any) => {
  const context = await browser.newContext(options), open = context.newCDPSession.bind(context);
  await context.addInitScript(init);
  if (before) context.newCDPSession = async (page: any) => { const cdp = await open(page), send = cdp.send.bind(cdp); cdp.send = async (method: string, more: any) => { if (method === 'Page.captureScreenshot') await before(page, cdp); return send(method, more); }; return cdp; };
  return context;
} });
// a panel that stands on the other side beside the page than over it, as rcl had it until step AR-21.3, and a slow page: at 1920 px each frame that a script asks for comes 0.1 s late. The panel hears of the new width with the first of them, and at once when the page is turned before that: so it moves between two readings that do not wait
const OTHER_SIDE: Change = ['theme.css', null, '[data-el="frame"]:has(> [data-part="side-panel"]) { flex-direction: row-reverse; }'];
const LATE = () => {
  const frame = requestAnimationFrame.bind(window);
  window.requestAnimationFrame = f => innerWidth === 1920 ? setTimeout(() => frame(f), 100) as any : frame(f);
  const add = MediaQueryList.prototype.addEventListener;
  MediaQueryList.prototype.addEventListener = function (this: MediaQueryList, type: string, hear: any, ...more: any[]) {
    return add.call(this, type, (e: any) => {
      let told = false; const tell = () => { if (!told) { told = true; turned.disconnect(); hear.call(this, e); } }, turned = new MutationObserver(tell);
      turned.observe(document.getElementById('host')!, { attributeFilter: ['dir'] });
      requestAnimationFrame(tell);
    }, ...more);
  } as any;
};
// Chromium does it by itself once in some thousand pictures of a piece of the window. Here the window is 1 px wider for a frame before each picture with an open branch, and nobody hears of that: what the page hears is the same size again
const AGAIN = () => { (window as any).again = 0; addEventListener('resize', e => { if (!e.isTrusted) return; if (innerWidth === 391) e.stopImmediatePropagation(); else (window as any).again++; }); };
const again = (count: { times: number }) => async (page: any, cdp: any) => {
  if (!await page.evaluate(() => (window as any).check?.root.querySelector('[data-part="pick-in-levels"] [data-el="option"][aria-expanded="true"]') && innerWidth === 390 && innerHeight === 600)) return;
  const size = { width: 390, height: 600, deviceScaleFactor: 1, mobile: false, screenWidth: 390, screenHeight: 600 }, was = await page.evaluate(() => (window as any).again);
  await Promise.all([cdp.send('Emulation.setDeviceMetricsOverride', { ...size, width: 391 }), cdp.send('Emulation.setDeviceMetricsOverride', size)]);
  await page.waitForFunction((n: number) => (window as any).again > n, was, { timeout: 400 }).then(() => count.times++, () => {}); // both in one frame: the page hears nothing
};
const turned = async (browser: any, dir: string, change: Change) => (await desk(watched(browser, LATE), join(dir, 'rcl'), [change], ['side-panel'], undefined, { all: true, webkit: false, siblings: false })).filter((f: any) => f.rule === 'right to left').map((f: any) => f.reason);
type Moves = [name: string, parts: string[], begin: (browser: any, dir: string) => Promise<any>, judge: (answer: any) => void];
const STANDS: Moves[] = [
  ['a panel that hears late of a new width is read in one place, before the turn and after it', ['side-panel'], (browser, dir) => turned(browser, dir, OTHER_SIDE), found => expect(found).toEqual([])],
  ['a panel that hears late of a new width, and does not turn with the page, is found', ['side-panel'], (browser, dir) => turned(browser, dir, ['theme.css', null, '[data-el="frame"]:has(> [data-part="side-panel"]):dir(rtl) { flex-direction: row-reverse; }']), found => expect(found.join()).toContain('side-panel stays at the right')],
  ['the browser says while it takes a picture that the window has a new size, and it has none: an open branch stays open, and its weak words are found', ['pick-in-levels'], async (browser, dir) => { const count = { times: 0 }; return { found: await desk(watched(browser, AGAIN, again(count)), join(dir, 'rcl'), [['theme.css', null, '[data-part="pick-in-levels"] [data-el="option"][aria-expanded="true"]:not(:active) { color: #777; }']], ['pick-in-levels']), ...count }; }, ({ found, times }) => { expect([...new Set(found.map(short))].sort()).toEqual(['contrast / pick-in-levels / branch open', 'contrast / pick-in-levels / side by side']); expect(times, 'how often the page heard it').toBeGreaterThan(20); }],
];
sideBySide(STANDS, name => `desk: ${name}`, ([, , begin], browser, dir) => begin(browser, dir), ([, , , judge], answer) => judge(answer));
test('desk: a look of this repo that lacks a part is named, and is a fault when the list does not have it', async ({ browser }, info) => {
  const dir = join(info.outputDir, 'rcl');
  cpSync(RCL, dir, { recursive: true }); rmSync(join(dir, 'theme.css')); // with no theme.css the base draws neither of the two
  const look = (undrawn?: string[]) => check([dir], { parts: ['menu', 'tiles'], jobs: 1, browser, modes: ['light'], undrawn });
  expect((await look([])).faults.map(short)).toEqual(['missing / menu', 'missing / tiles']);
  const said = await look(['menu', 'tiles']); expect([said.faults, said.notes]).toEqual([[], ['rcl does not draw yet: menu; tiles']]);
  expect((await look()).faults, 'a look from outside').toEqual([]);
});

const FINE: [string, string, Change[]][] = [
  ['the group "Form" in all four tiles', FORMED, tiles()],
  ['three pictures that say nothing', 'card,row,sheet,toast', FOUR.slice(0, 4)],
  ['a picture that says the value, beside three that say nothing', 'slider,card,row,sheet', [...FOUR.slice(0, 4), css(null, '.sl .pic { width: calc(var(--at) * 120px); }'), hang('slider', '<label')]],
  ['a picture that says the state, beside three that say nothing', 'disclosure,card,row,sheet', [...FOUR.slice(0, 4), css(null, '.d[open] ~ .pic { background: var(--mark); }'), ['markup/disclosure.html', /<\/div>\s*$/, `${PIC}</div>`]]],
  ['a choice that goes on in the next line', 'choice', [css('.line { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }', '.line { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0; } .pick { min-height: 44px; padding: 0; }')]],
  ['a mark of 40 px in a button', 'button', [css(null, '.mark-of { display: inline-block; width: 40px; height: 20px; background: currentColor; }'), ['markup/button.html', 'class="b strong">', 'class="b strong"><i class="mark-of"></i>']]],
  ['a disc in each row of a list', 'row', [css(null, '.disc { width: 30px; height: 30px; border-radius: 50%; background: var(--ink); }'), ['markup/row.html', /(<li[^>]*>)/g, '$1<i class="disc"></i>']]],
  ['tabs under their panel', 'tabs', [css(null, '.line { order: 9; }')]],
  ['a small button with a large place to tap', 'pager', [css('.sign { display: grid;', '.pg .sign { position: relative; min-width: 30px; width: 30px; } .pg .sign::after { content: ""; position: absolute; inset: -9px; } .sign { display: grid;')]],
  ['a field with one line at its foot', 'field', [css('background: var(--ground); border: 1px solid var(--edge); border-radius: 8px; }\n.in:hover', 'background: var(--ground); border: solid var(--edge); border-width: 0 0 2px; border-radius: 0; }\n.in:hover')]],
  ['a colour that fades with less motion', 'button', [css('.b, .dlg { transition: none; }', '.b { transition: background-color .15s, box-shadow .1s, opacity .1s; } .dlg { transition: none; }')]],
  ['names that look like the forbidden ones', 'row', [css(null, '.body, .r.html-row, [data-x="body"] .r { gap: 2px; } /* :root body @import --k-x https://a.example */')]],
  ['a focus that puts a ground behind the words, and no line', 'button', [css(null, '.b:focus-visible { background: linear-gradient(90deg, #ffe08a, #ffc23d); color: #111; }')]],
  ['a press that moves its own button only', 'button', [css(null, '.b:active { translate: 0 6px; } @media (prefers-reduced-motion: reduce) { .b:active { translate: none; } }')]],
  ['front.js that reads and draws', 'row', [script('// row.hidden = true, and https://a.example, are words here\nfor (const r of root.querySelectorAll("li")) if (r.getAttribute("aria-current") === "true" && r.hidden === false) r.style.setProperty("--w", r.clientWidth);')]],
  ['a current row that changes the rows before it', 'row', [css(null, '.r:has(~ [aria-current="true"]) { color: var(--ground); background: var(--edge); }')]],
  ['words cut out of a background that carries them', 'card', [css('.c { display: grid;', '.c h3 { color: transparent; background: linear-gradient(90deg, var(--ink), var(--mark)); -webkit-background-clip: text; background-clip: text; } .c { display: grid;')]],
  ['a drawer as high as the screen: its backdrop is at its side', 'sheet', [css('max-height: calc(100% - 24px); margin: auto;', 'height: 100%; max-height: none; margin: 0;')]],
  ['large words at 3:1', 'card', [css('.c { display: grid;', '.c h3 { font-size: 24px; color: #7a7f87; } .c { display: grid;')]],
];
sideBySide(FINE, name => `no false alarm: ${name}`, async ([, parts, changes], browser, out) => check([copy(out, changes)], { parts: parts.split(','), jobs: 1, browser, modes: ['light'] }), (_, { faults }) => {
  expect(faults.map(lineFor)).toEqual([]);
});

test('the parts of a form: a direction can be without all of them, and not without one', async ({ browser }, info) => {
  const dir = copy(info.outputDir, []), group = ['alert', 'checkbox', 'danger', 'link', 'radio', 'search', 'select', 'table'];
  rmSync(join(dir, 'markup/table.html'));
  const look = async () => (await check([dir], { parts: ['card', ...group], jobs: 2, browser, modes: ['light'] })).faults.map(short);
  expect(await look()).toEqual(['missing / table']);
  for (const part of group.slice(0, -1)) rmSync(join(dir, `markup/${part}.html`));
  rmSync(join(dir, 'plain.css'));
  expect(await look()).toEqual([]);
});

test('planted: a picture in a button by night only', async ({ browser }, info) => {
  const dir = copy(info.outputDir, [css(null, '.b .pic { display: none; width: 90px; height: 24px; background: currentColor; } :host([data-mode="dark"]) .b .pic { display: block; }'), ['markup/button.html', 'class="b strong">', 'class="b strong"><i class="pic"></i>']]);
  const { faults } = await check([dir], { parts: ['button'], jobs: 1, browser });
  expect(faults.map(f => `${f.mode} ${short(f)}`)).toEqual(['dark picture / button / at 390 px']);
});

test('two looks: other colours, other class names and a rounder corner are one look', async ({ browser }, info) => {
  const same = copy(info.outputDir, [css('.b { min-height: 44px;', '.b { min-height: 46px;'), ['design/tokens.json', /"components":\s*\[[^\]]*\]/, '"components": [1, 0.95, 0.9]'], ['design/tokens.json', '"hex": "#f7f5ef"', '"hex": "#fff2e6"'], css(/\.r\b/g, '.entry'), ['markup/row.html', /class="r"/g, 'class="entry"']], 'twin');
  const other = copy(info.outputDir, [css('.c { display: grid; gap: 4px; padding: 8px;', '.c h3 { font: 700 26px/1 monospace; } .c p { font: 13px/1.6 monospace; } .c { display: flex; flex-direction: column; gap: 2px; padding: 3px; border-left: 6px solid;')], 'other');
  const { faults, alike: shares } = await check([TIDY, same, other], { parts: ['button', 'card', 'row'], jobs: 2, browser, modes: ['light'] });
  expect(faults.filter(f => f.look === 'tidy' && f.reason.includes('twin')).map(short)).toEqual(['alike / button', 'alike / card', 'alike / row']);
  expect(shares.find(s => s.looks[0] === 'tidy' && s.looks[1] === 'other' && s.part === 'card')!.share).toBeLessThan(.8);
  expect(alike({ styles: { a: ['1', '2', '3'] }, base: { a: ['1', '0', '0'] } }, { styles: { a: ['1', '2', '4'] }, base: { a: ['1', '0', '0'] } })).toBe(.5);
});

test('the library: a state that the check does not know, and a look in lib.css', async ({}, info) => {
  expect(contract().faults).toEqual([]);
  const lib = join(info.outputDir, 'lib'), row = join(lib, 'parts/row.json');
  cpSync(fileURLToPath(new URL('../lib', import.meta.url)), lib, { recursive: true });
  writeFileSync(row, readFileSync(row, 'utf8').replace('"rest": ""', '"rest": "", "folded": "[data-folded]"'));
  writeFileSync(join(lib, 'lib.css'), 'button { color: red; }');
  expect(contract(lib).faults.map(short)).toEqual(['contract / row / folded', 'library style']);
  const pager = join(lib, 'parts/pager.json');
  writeFileSync(pager, readFileSync(pager, 'utf8').replace('"step": "left to right:', '"steps": "somewhere:'));
  expect(contract(lib).faults.filter(f => f.part === 'pager').map(f => f.reason)).toEqual([expect.stringContaining('begins with none of these'), expect.stringContaining('no element of the part')]);
});

test('parts that stand together in an app have one sheet in a look: none of them is missing, and a style of the markup is no word', async ({ browser }) => {
  const { faults } = await check([fileURLToPath(new URL('../fronts/rstr', import.meta.url))], { parts: ['ladder', 'language', 'work-steps', 'picked-card'], all: true, jobs: 2, browser, webkit: false, siblings: false, modes: ['light'] });
  expect(faults.map(short)).toEqual([]);
});

test('a piece of a picture is the picture that the browser takes of that place alone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.setContent('<style>body { margin: 0; background: linear-gradient(150deg, #123, #fda); font: 15px serif } p { margin: 13px; padding: 9px; border-radius: 11px; background: #fff9; box-shadow: 0 3px 9px #0007 }</style>' + '<p>Slow water, and a <b>handpan</b> in the rain</p>'.repeat(9));
  const take = async (clip: any) => decode(await page.screenshot({ clip })), all = await take({ x: 0, y: 0, width: 390, height: 600 });
  for (const [x, y, w, h] of [[0, 0, 390, 60], [21, 37, 140, 90], [203, 311, 187, 289], [7, 599, 9, 1]]) {
    const alone = await take({ x, y, width: w, height: h }), piece = cut(all, x, y, w, h);
    expect([piece.w, piece.h, piece.n]).toEqual([alone.w, alone.h, alone.n]);
    expect(Buffer.compare(piece.px, alone.px), `${x}, ${y}, ${w} by ${h}`).toBe(0);
  }
  // as the check takes them: the whole window with no clip, and with a clip of its size
  const cdp = await page.context().newCDPSession(page), shoot = async (more: any) => decode(Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, ...more })).data, 'base64'));
  const [none, clip] = [await shoot({}), await shoot({ clip: { x: 0, y: 0, width: 390, height: 600, scale: 1 } })];
  expect([none.w, none.h, none.n, Buffer.compare(none.px, clip.px)]).toEqual([390, 600, clip.n, 0]);
});

test('the list of known faults: a new fault fails, a repaired one must leave the list', () => {
  const fault = { look: 'esc', part: 'button', element: 'button', state: 'hover', rule: 'state', reason: 'x' }, line = (state: string) => ({ look: 'esc', fault: `esc | button | button | ${state} | state`, reason: 'y' });
  expect(sift([fault], [line('hover')], ['esc'])).toEqual({ fresh: [], known: 1 });
  expect(sift([fault], [], ['esc']).fresh).toEqual([fault]);
  expect(sift([], [line('hover')], ['esc']).fresh[0].reason).toContain('repaired');
  expect(sift([], [line('hover')], ['ram']).fresh).toEqual([]);
});

test('the command: a clean look, all parts and both modes: exit 0; a fault: exit 1 and one line; a wrong folder: exit 2', async ({}, info) => {
  test.setTimeout(60_000);
  const broken = copy(info.outputDir, [css(null, ':root { --x: 1px; }')]);
  const run = (...args: string[]) => new Promise<{ code: number; out: string }>(done => { const p = execFile(process.execPath, [TOOL, ...args], (_, out, err) => done({ code: p.exitCode!, out: out + err })); });
  const [clean, bad, none] = await Promise.all([run(TIDY, '--json'), run(broken, '--part', 'row'), run('no/such/look')]);
  expect(clean.code, clean.out).toBe(0);
  const said = JSON.parse(clean.out);
  // counted by the files and not by the check: each contract, and the four of parts/ that have none
  const lib = (of: string) => readdirSync(new URL(`../lib/${of}`, import.meta.url)).filter(f => /^[\w-]+\.json$/.test(f)).length;
  expect([said.faults, said.parts.length]).toEqual([[], lib('parts') + 4]);
  expect(bad.code).toBe(1);
  expect(bad.out.trim().split('\n').filter(Boolean)).toHaveLength(2);
  expect(none.code).toBe(2);
});
