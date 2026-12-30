// front-check.mjs --all: a look from outside this repo. The starter passes; then one planted fault per rule, each with a picture and a repair in words, and no other fault beside it.
// `cd ui && npx playwright test front-check-outside`. WebKit: lib-outside.spec.ts, for the job that has that browser.
import { chromium, expect, test, type Browser } from '@playwright/test';
import { execFile } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INSTRUMENTS } from '../front-check-instruments.mjs';
import { runs } from '../touched.mjs';
import { undrawn } from '../each.mjs';
import { asOneStep, check, contract, lineFor, sift } from '../front-check.mjs';
import { WORDS, report } from '../front-check-report.mjs';
import { sideBySide } from './front-check/side-by-side';

const STARTER = fileURLToPath(new URL('../concepts/starter', import.meta.url)), TOOL = fileURLToPath(new URL('../front-check.mjs', import.meta.url)), LIVE = fileURLToPath(new URL('../front-check-live.py', import.meta.url)), FONTS = fileURLToPath(new URL('front-check/reserved', import.meta.url));
type Change = [file: string, from: string | RegExp | null, to: string]; // from null: a line more, or a new file
const css = (from: string | RegExp | null, to: string): Change => ['components.css', from, to];
const drawn = (name: string, from: string | RegExp | null, to: string): Change => [`instruments/${name}`, from, to];

function copy(dir: string, changes: Change[], name = 'outside') {
  const to = join(dir, name);
  cpSync(STARTER, to, { recursive: true });
  for (const [file, from, text] of changes) {
    const path = join(to, file), was = existsSync(path) ? readFileSync(path, 'utf8') : '', now = from === null ? `${was}\n${text}\n` : was.replace(from, text);
    expect(now, `the change of ${file} finds its place`).not.toBe(was);
    writeFileSync(path, now);
  }
  return to;
}
const short = (f: any) => [f.rule, f.part, f.state].filter(Boolean).join(' / ');
const NOT = (words: string, more = ''): Change => css(null, `${words} { ${more} }`);

// [what is broken, the parts to look at, the changes, the faults that must come, one text that a line must have]
const PLANTED: [string, string, Change[], string[], RegExp][] = [
  // the instruments: the places and the gestures belong to the part
  ['a field with a size of the look', 'handpan', [drawn('handpan.css', null, '.spot { width: 62px !important; height: 62px !important; }')], ['place / handpan / at 320 px', 'place / handpan / at 1000 px'], /is 62 px wide, not \d+/],
  ['a surface in another place', 'touch-pad', [drawn('touch-pad.css', null, '.plate { margin: 24px 0 0 !important; }')], ['place / touch-pad / at 320, 1000 px'], /under its place/],
  ['a field that moves under a finger', 'handpan', [drawn('handpan.css', null, '.spot[data-down] { margin-left: 5px !important; }')], ['place / handpan / down'], /under a finger .*px away/],
  ['a drawing that takes the finger', 'queued-switch', [drawn('queued-switch.css', null, '.channel::after { content: ""; position: absolute; inset: 0 50% 0 0; z-index: 3; }')], ['hit size / queued-switch / at 320, 1000 px'], /lies over it and takes the finger/],
  ['a loud hit', 'handpan', [drawn('handpan.css', null, '.spot[data-down]::after { content: ""; position: absolute; inset: -90px; border-radius: 50%; background: color-mix(in srgb, var(--accent) 60%, transparent); }')], ['quiet / handpan / down', 'quiet / handpan / five fingers', 'contrast / handpan / down'], /far from its field/],
  ['a hit that nobody sees', 'step-grid', [drawn('step-grid.css', /\.step\[data-down\].*\n/, '')], ['state / step-grid / down'], /does not see the finger/],
  ['a value that nobody sees', 'dial', [drawn('dial.css', null, '.arc, .hand { display: none; }')], ['state / dial / value', 'state / dial / down'], /does not see the value/],
  ['on is a colour alone', 'step-grid', [drawn('step-grid.css', /\.step\[aria-pressed="true"\]::before \{[^}]*\}/, '.step[aria-pressed="true"]::before { border-color: rgb(170 116 116); }'), drawn('step-grid.css', '.step[aria-pressed="true"] { color: var(--ground); font-weight: var(--strong); }', ''), drawn('step-grid.css', '.step[aria-pressed="true"][data-now]::after { background: var(--ground); }', '')], ['state / step-grid / off and on', 'colour / step-grid'], /with no colour the two are the same/],
  ['what waits looks like what is on', 'queued-switch', [drawn('queued-switch.css', /\[data-waiting\] \.lamp::before.*\n/, '')], ['state / queued-switch / off and waits for on', 'state / queued-switch / on and waits for off'], /off, and off but waiting/],
  ['an instrument that is off and does not say it', 'queued-switch', [drawn('queued-switch.css', /\.channel:has\(:disabled\).*\n/, '')], ['state / queued-switch / off'], /same as at rest/],
  ['no focus mark on an instrument', 'touch-pad', [drawn('touch-pad.css', /\[data-focus\] > \.plate.*\n/, ''), drawn('touch-pad.css', /\[data-focus="x"\].*\n/, '')], ['focus / touch-pad / focus'], /no focus mark/],
  ['a weak name on an instrument', 'handpan', [drawn('handpan.css', 'font-weight: 400; color: var(--soft);', 'font-weight: 400; color: var(--thin);')], ['contrast / handpan / rest'], /octave.*not 4\.5:1/],
  ['a drawing that never rests', 'handpan', [drawn('handpan.js', /if \(.*?\)\) field/, 'field'), drawn('handpan.js', 'duration: 400', 'iterations: Infinity, duration: 400')], ['motion / handpan / after a touch'], /does not come to rest/],
  ['a hit that jumps, with less motion too', 'handpan', [drawn('handpan.js', /if \(.*?\)\) field/, 'field'), drawn('handpan.js', '{ opacity: 1 }, { opacity: 0 }', "{ opacity: 1, transform: 'scale(.6)' }, { opacity: 0, transform: 'none' }")], ['motion / handpan / down'], /transform moves for 400 ms/],
  ['a name of the library', 'dial', [drawn('dial.css', null, '.dial { --angle: 20deg; }')], ['library name / dial'], /--angle/],
  ['a token with a name of the library', 'handpan', [['design/tokens.json', '"corner": {', '"size": { "$type": "string", "$value": "9px" }, "corner": {']], ['library name / handpan'], /token "size"/],
  ['a colour that is no token', 'dial', [drawn('dial.css', '.name {', '.name { text-decoration-color: #ff0000;')], ['colour / dial'], /dial\.css:\d+ #ff0000/],
  ['a place of the part that is missing', 'touch-pad', [drawn('touch-pad.html', '<span data-el="x-label" class="words"></span>', '')], ['missing / touch-pad'], /data-el="x-label"/],
  ['an instrument that is the same by day and by night', 'fader,card', [drawn('dial.css', null, ':host([data-mode="dark"]) .one { --ground: white; --text: rgb(36 36 36); --accent: rgb(29 87 196); --line: rgb(128 128 128); --soft: rgb(93 93 93); --wash: rgb(235 235 235); --thin: rgb(198 198 198); background: white; color: rgb(36 36 36); }')], ['mode / fader / mode', 'colour / fader'], /one mode is not drawn/],
  ['an instrument that does not start', 'handpan', [drawn('handpan.js', null, 'nothing.at.all();')], ['script / handpan'], /nothing is not defined/],
  // what a fresh reader planted, and the first form of the check let pass
  ['a loud hit that is gone when the finger is still down', 'handpan', [drawn('handpan.css', null, '.spot[data-down]::after { content: ""; position: absolute; inset: -160px; pointer-events: none; background: var(--accent); opacity: 0; animation: flash .4s; } @keyframes flash { from { opacity: 1; } }')], ['quiet / handpan / down', 'quiet / handpan / five fingers'], /far from its field/],
  ['a field that jumps in an animation', 'handpan', [drawn('handpan.css', null, '.spot[data-down] { animation: jump .4s; } @keyframes jump { 50% { margin: 12px; } }')], ['place / handpan / down'], /under a finger/],
  ['a shell that never rests, in CSS', 'handpan', [drawn('handpan.css', null, '.shell { animation: round 3s linear infinite; } @keyframes round { to { rotate: 360deg; } }')], ['motion / handpan / after a touch'], /does not come to rest/],
  ['a box of the look round the surface', 'dial', [drawn('dial.html', '<div data-el="surface" class="dial">', '<div style="height: 60px"><div data-el="surface" class="dial">'), drawn('dial.html', /<\/div>\s*<\/div>\s*$/, '</div></div></div>')], ['place / dial / at 320, 1000 px', 'focus / dial / focus'], /surface\.dial is/],
  ['words that go weak under a finger', 'handpan', [drawn('handpan.css', null, '.spot[data-down], .spot[data-down] * { color: var(--wash) !important; }')], ['contrast / handpan / down'], /not 4\.5:1/],
  ['a script of an instrument that writes the state', 'handpan', [drawn('handpan.js', 'hit(field) {', "hit(field) { if (field.never) field.setAttribute('aria-disabled', 'true');")], ['state write / handpan'], /handpan\.js:\d+ .*aria-disabled/],
  [':root in the file of an instrument', 'dial', [drawn('dial.css', null, ':root { --x-of: 1px; }')], ['root selector / dial'], /dial\.css:\d+/],
  ['the second colour of a gradient', 'dial', [drawn('dial.css', '.name {', '.name { border-image: linear-gradient(#000, rgb(200 30 30));')], ['colour / dial'], /rgb\(200 30 30\)/],
  ['words that one can see through', 'card', [css(null, '.card > h3 { color: color-mix(in srgb, var(--text) 30%, transparent); }')], ['contrast / card / as it opens'], /"Slow water" has [12]\.\d:1/],
  ['words that are gone', 'card', [css(null, '.card > h3 { opacity: 0; }')], ['missing / card / rest'], /nobody sees the words "Slow water"/],
  // the other way of reading, and other languages
  ['a word that stays at the left', 'field', [css('.field { display: grid;', '.field { text-align: left; display: grid;')], ['right to left / field'], /"Day" stays at the left/],
  ['an arrow that does not turn', 'pager', [css(/\.arrow:dir\(rtl\).*\n/, '')], ['right to left / pager'], /the way forward here/],
  ['a slider that fills from the wrong side', 'slider', [css('.range:dir(rtl) { --way: to left; }', '')], ['right to left / slider'], /the finger drags it from the right/],
  ['a mark in a control that stays at the right', 'switch', [css('.turn { display: flex;', '.turn { position: relative; } .rail { position: absolute; right: 0; } .turn { display: flex;')], ['right to left / switch'], /rail stays at the right/],
  ['a sheet that stays at its side', 'sheet', [css('.sheet { position: fixed; inset: auto 0 0; width: min(100%, 480px);', '.sheet { position: fixed; left: 0; right: auto; bottom: 0; width: 320px;'), css('margin: 0 auto; padding: calc(4', 'margin: 0; padding: calc(4')], ['right to left / sheet'], /sheet\.sheet stays at the left/],
  ['a row that has no room for long words', 'choice', [css('.wrap { display: flex; flex-wrap: wrap;', '.wrap { display: flex;')], ['long words / choice'], /is cut or goes/],
  // the folder
  ['a typeface with no licence', 'card', [], ['licence'], /"Inter" .*no licence beside it/],
  ['a reserved name with no note', 'card', [css('font-family: "starter/Inter"; font-weight: 600; src: url(fonts/inter-latin-600-normal.woff2)', 'font-family: "starter/Marcellus"; font-weight: 600; src: url(fonts/marcellus-latin-400-normal.woff2)')], ['licence'], /keeps the name "Marcellus"/],
  ['a role with no token', 'card', [['roles.json', '"accent": "accent"', '"accent": "glow"']], ['token'], /"accent" is "glow"/],
  ['roles.json with a comma too many', 'card', [['roles.json', ' }', ', }']], ['json'], /roles\.json cannot be read/],
  ['a rule that the browser drops', 'card', [css(null, '.card:is(:hover, ::after) { color: red; }')], ['dropped'], /does not know the selector "\.card:is/],
  ['a token file with a comma too many', 'card', [['design/tokens.json', '"dark": {', '"dark": {,']], ['json'], /cannot be read: .*line \d+/],
  ['a colour whose spelling was changed and not its numbers', 'card', [['design/tokens.json', '"hex": "#1d57c4"', '"hex": "#aa3300"']], ['token'], /accent says "#aa3300".*#1d57c4/],
];

type Planted = typeof PLANTED[number];
const plant = async ([name, parts, changes, faults]: Planted, browser: Browser, out: string) => {
  const dir = copy(out, changes);
  if (name === 'a typeface with no licence') rmSync(join(dir, 'fonts/OFL-Inter.txt'));
  if (name.startsWith('a reserved name')) { rmSync(join(dir, 'fonts/inter-latin-600-normal.woff2')); for (const f of ['marcellus-latin-400-normal.woff2', 'OFL-Marcellus.txt']) cpSync(join(FONTS, f), join(dir, 'fonts', f)); }
  return check([dir], { parts: parts.split(','), jobs: 1, browser, all: true, webkit: false, page: true, ...!faults.some(f => f.startsWith('mode')) && { modes: ['light'] } });
};
const found = ([, , , faults, line]: Planted, found: any) => {
  const lines = found.faults.map(lineFor).join('\n');
  expect([...new Set(found.faults.map(short))].sort(), lines).toEqual([...new Set(faults)].sort());
  expect(lines).toMatch(line);
  // as a person sees it: a picture, what is wrong, and how to repair it
  const page = report(found), cards = page.split('<article>').slice(1).map(c => c.split('</article>')[0]);
  expect(cards).toHaveLength(found.faults.length);
  for (const [i, f] of found.faults.entries()) {
    if (f.rule !== 'script') expect(cards[i], `${lineFor(f)}: a picture, the lines of the file, or the face`).toMatch(/<img alt|<pre>|class="face"/);
    expect(cards[i]).toContain(WORDS[f.rule][0]);
    expect(WORDS[f.rule][1].length).toBeGreaterThan(20);
  }
  expect(page.replace(/data:[^"')]+/g, '')).not.toMatch(/(?:src|href)=["']?(?:https?:)?\/\//);
};
// first the instruments, which are looked at by the clock; then the others one at a time, so that the last of the instruments has no full machine beside it
const played = ([, parts]: Planted) => parts.split(',').some(p => INSTRUMENTS.includes(p));
sideBySide(PLANTED.filter(played), name => `planted: ${name}`, plant, found, true);
for (const one of PLANTED.filter(p => !played(p) && runs(p[1]))) test(`planted: ${one[0]}`, async ({ browser }, info) => found(one, await asOneStep(browser, () => plant(one, browser, info.outputDir))));

const FINE: [string, string, Change[]][] = [
  ['a picture beside the words stays where it is', 'card', [['markup/card.html', '<article', '<i class="sun"></i><article'], NOT('.sun', 'position: absolute; right: 12px; top: 12px; width: 20px; height: 20px; border-radius: 50%; background: var(--accent);')]],
  ['a sign that is the same in each direction', 'button', [css('.play { translate: 1px 0;', '.play { flex: none; translate: 1px 0;')]],
  ['a custom property of its own in a part, with a name of the library', 'button', [css('.key { position: relative;', '.key { --at: 1; position: relative;')]],
  ['a colour in its short form', 'card', [['design/tokens.json', /"\$value": \{[^}]*"hex": "#1d57c4" \}/, '"$value": "#1d57c4"']]],
  ['black and white that one sees through, in an instrument', 'dial', [drawn('dial.css', null, '.box { box-shadow: inset 0 1px 0 #00000014, inset 0 -1px 0 rgb(255 255 255 / .1); }')]],
  ['words in words, both strong', 'card', [css(null, '.card > p { color: var(--text); }')]],
  ['a face in a comment', 'card', [css(null, '/* @font-face { font-family: "gone"; src: url(fonts/gone.woff2); } */')]],
  ['a line round the tile moves the places by its width', 'handpan', [NOT('.tile', 'border: 3px solid var(--line);')]],
  ['a reserved name with its note', 'card', [css('font-family: "starter/Inter"; font-weight: 600; src: url(fonts/inter-latin-600-normal.woff2)', 'font-family: "starter/Marcellus"; font-weight: 600; src: url(fonts/marcellus-latin-400-normal.woff2)'), ['fonts/SOURCE.txt', null, 'Marcellus\nFrom https://fonts.example/marcellus, not changed.']]],
];
for (const [name, parts, changes] of FINE) test(`no false alarm: ${name}`, async ({ browser }, info) => {
  const dir = copy(info.outputDir, changes);
  if (name.startsWith('a reserved name')) { rmSync(join(dir, 'fonts/inter-latin-600-normal.woff2')); for (const f of ['marcellus-latin-400-normal.woff2', 'OFL-Marcellus.txt']) cpSync(join(FONTS, f), join(dir, 'fonts', f)); }
  const { faults } = await asOneStep(browser, () => check([dir], { parts: parts.split(','), jobs: 1, browser, all: true, webkit: false, modes: ['light'] }));
  expect(faults.map(lineFor)).toEqual([]);
});

const OF_FORM = ['select', 'checkbox', 'radio', 'link', 'danger', 'search', 'alert', 'table', 'text-field', 'typed-fields', 'fixed-fields', 'form-buttons'], OF_READING = ['drawer', 'reader', 'contents', 'continue', 'wide', 'copy', 'theme', 'questions'];
/** The instruments have their own rules, and a look can be without the parts of a form and the reading parts too: without them a run over all parts is short. */
const slim = (dir: string) => { for (const f of ['instruments', 'plain.css', 'reader.css', ...[...OF_FORM, ...OF_READING].map(n => `markup/${n}.html`)]) rmSync(join(dir, f), { recursive: true }); return dir; };
const TINT: Change[] = [['design/tokens.json', /"\$value": \{[^}]*"hex": "#ffffff" \}/, '"$value": "#fdf3e3"'], ['design/tokens.json', /"\$value": \{[^}]*"hex": "#1d57c4" \}/, '"$value": "#8a3b12"'], ['design/tokens.json', '\\"starter/Inter\\", system-ui, sans-serif', 'Georgia, serif'], css(/@font-face.*\n@font-face.*\n/, '')];
// one run of the check in each test: two or three of them came near the limit on a slow machine
const autumn = (dir: string) => slim(copy(dir, TINT, 'autumn')), beside = (folder: string, browser: Browser) => asOneStep(browser, () => check([folder], { browser, jobs: 4, modes: ['light'], all: true, webkit: false, siblings: ['starter', 'minimal', 'esc'] }));
// a tint that says so: "two tints" below
test('a tint is named a tint, in words, against the looks of this repo', async ({ browser }, info) => {
  test.setTimeout(120_000);
  const dir = autumn(info.outputDir);
  rmSync(join(dir, 'fonts'), { recursive: true });
  const found = await beside(dir, browser), lines = found.faults.map(lineFor).join('\n');
  expect(found.faults.map(short), lines).toEqual(['tint']);
  expect(lines).toMatch(/this is a tint of starter, not a look of its own: (?:19|2[01]) of 21 parts/);
  expect(found.notes.join()).toMatch(/does not draw handpan/);
});

const alone = (folders: string[], browser: Browser, more = {}) => check(folders, { browser, jobs: 4, modes: ['light'], all: true, webkit: false, siblings: ['starter'], ...more });
test('an empty look is no look, and a folder that is not there is told', async ({ browser }, info) => {
  test.setTimeout(120_000);
  const empty = copy(info.outputDir, [css(/[\s\S]+/, '\n')], 'empty');
  expect((await alone([empty], browser)).faults.map(lineFor).join()).toMatch(/components\.css is empty/);
  await expect(alone([empty, STARTER.replace(/starter$/, 'nothing')], browser)).rejects.toThrow(/no such folder/);
});
// What is asked here is said of looks and not of parts, so four parts are enough, and a part that the starter draws later makes this test no longer. Each part of the starter is looked at in "the starter: each ..." below.
// `plain` is the starter with the same four, beside the two: the starter of this repo would bring all its parts.
const WAITS = undrawn().starter as string[]; // what the starter does not draw yet
const FEW = ['card', 'disclosure', 'pager', 'row'], REST = [...contract().parts.filter(p => !FEW.includes(p)), ...WAITS.filter(n => n.includes('.'))];
const few = (dir: string) => { for (const f of readdirSync(join(slim(dir), 'markup'))) if (!FEW.includes(f.replace(/\.html$/, ''))) rmSync(join(dir, 'markup', f)); return dir; };
// it holds too that a tint that says so is no fault: that had a test of its own, with a second run over all parts
test('two tints of one look stand beside each other, and part of a look is no tint', async ({ browser }, info) => {
  test.setTimeout(60_000);
  const says: Change = ['app.toml', /^/, 'tint_of = "plain"\n'], more = { siblings: ['plain'], undrawn: REST };
  few(copy(info.outputDir, [], 'plain'));
  const two = [few(copy(info.outputDir, [says], 'autumn')), few(copy(info.outputDir, [says, ['design/tokens.json', '"value": 13,', '"value": 12,']], 'winter'))];
  const { faults, notes, alike } = await alone(two, browser, more);
  expect(faults.map(lineFor)).toEqual([]);
  for (const name of ['autumn', 'winter']) expect(notes.join('\n')).toContain(`${name} is a tint of plain: 4 of 4 parts have its drawing`);
  // each pair of the three was compared, and in these parts alone
  expect(alike.map((a: any) => [...a.looks, a.part].join(' ')).sort()).toEqual(['autumn plain', 'autumn winter', 'winter plain'].flatMap(pair => FEW.map(part => `${pair} ${part}`)));
  expect((await alone([two[0]], browser, { ...more, parts: ['card'] })).faults.map(lineFor)).toEqual([]);
});

test('through a link to the toolkit the command does the same, and a wrong number of workers is told', async ({}, info) => {
  const dir = copy(info.outputDir, []), link = join(info.outputDir, 'link');
  symlinkSync(fileURLToPath(new URL('..', import.meta.url)), link);
  const run = (...args: string[]) => new Promise<{ code: number; out: string }>(done => { const p = execFile(process.execPath, [join(link, 'front-check.mjs'), dir, '--part', 'card', ...args], { cwd: info.outputDir }, (_, out, err) => done({ code: p.exitCode!, out: out + err })); });
  expect((await run()).out).toMatch(/1 looks, 1 parts/);
  expect((await run('--jobs', '0')).code).toBe(2);
});

test('one browser of some that does not start ends the run, and it does not hang', async ({}, info) => {
  const dir = copy(info.outputDir, []), first = join(info.outputDir, 'first'), exe = join(info.outputDir, 'browser'), calls = join(info.outputDir, 'calls');
  // the first one starts, and each one after it does not: a folder can be made one time. Each one writes down which it was
  writeFileSync(exe, `#!/bin/sh\nif mkdir '${first}' 2>/dev/null; then echo started >> '${calls}'; else echo refused >> '${calls}'; exit 1; fi\nexec '${process.env.VERIFY_CHROMIUM ?? chromium.executablePath()}' "$@"\n`, { mode: 0o755 });
  const { code, out } = await new Promise<{ code: number | null; out: string }>(done => { const p = execFile(process.execPath, [TOOL, dir, '--part', 'card,button', '--jobs', '2'], { timeout: 20_000, killSignal: 'SIGKILL', env: { ...process.env, VERIFY_CHROMIUM: exe } }, (_, out, err) => done({ code: p.exitCode, out: out + err })); });
  // two were asked for and one did not start. Without this the code says nothing: with one browser asked for, or with two that start, the run is whole and right. The command waits for each browser before the work, so no speed changes this
  const asked = existsSync(calls) ? readFileSync(calls, 'utf8').trim().split('\n').sort() : [];
  expect({ asked, code }, `${cpus().length} processors\n${out}`).toEqual({ asked: ['refused', 'started'], code: 2 });
});

test('the starter has a drawing for each standard part', () => {
  // a standard part that came later has its drawing here too, also when it is not on the board: a new look begins from this folder
  const bare = readdirSync(new URL('../lib/parts', import.meta.url)).filter(f => /^[\w-]+\.html$/.test(f));
  // or it waits for it, and the one list says so. ui/test_undrawn.py holds that the list only gets shorter
  // by the name of the part: as files, tag-field.html stands before tag.html
  expect(bare.filter(f => !existsSync(join(STARTER, 'markup', f))).map(f => f.replace(/\.html$/, '')).sort()).toEqual(WAITS.filter(n => !n.includes('.')).sort());
});
// four tests, for all of it in one was near its time, and the standard parts in one were too: 1.7 of 2 minutes on GitHub
const PLAYED = JSON.parse(readFileSync(new URL('../gallery/board.json', import.meta.url), 'utf8')).instruments as string[], DRAWN = readdirSync(join(STARTER, 'markup')).map(f => f.replace(/\.html$/, ''));
const PARTS = DRAWN.filter(p => !OF_FORM.includes(p)), HALF = Math.ceil(PARTS.length / 2);
const EACH = [['part, the first half', PARTS.slice(0, HALF)], ['part, the second half', PARTS.slice(HALF)], ['part of a form', OF_FORM], ['instrument that the board has', PLAYED]] as const;
test('each drawing of the starter is in one of the tests under this one, one time', () => {
  // the other tests take a few parts, so what is left out here is looked at by nobody
  const drawings = ['markup', 'instruments'].flatMap(f => readdirSync(join(STARTER, f)).filter(n => n.endsWith('.html')).map(n => n.replace(/\.html$/, ''))), asked = EACH.flatMap(([, parts]) => [...parts]);
  expect(asked.filter(p => drawings.includes(p)).sort()).toEqual(drawings.sort());
});
for (const [what, every] of EACH) test(`the starter: each ${what}, with no fault`, async ({ browser }) => {
  test.setTimeout(120_000);
  const parts = every.filter(p => runs(p)); // in a pull request those that it reaches
  const { faults, notes } = await asOneStep(browser, () => check([STARTER], { all: true, parts: [...parts], webkit: false }));
  expect(faults.map(lineFor)).toEqual([]);
  // a part that came after the starter is told, and is no fault
  expect(notes.filter(n => !/does not draw/.test(n))).toEqual([]);
});

test('the command on a folder far from this repo: a page beside the person, exit 1, the repairs in words; and the look live in one file', async ({}, info) => {
  test.setTimeout(120_000);
  const dir = copy(info.outputDir, [css(/\.arrow:dir\(rtl\).*\n/, '')], 'far');
  const run = (file: string, ...args: string[]) => new Promise<{ code: number; out: string }>(done => { const p = execFile(file, args, { cwd: info.outputDir }, (_, out, err) => done({ code: p.exitCode!, out: out + err })); });
  const [bad, live] = await Promise.all([run(process.execPath, TOOL, dir, '--all', '--part', 'pager,dial'), run('python3', LIVE, dir)]);
  expect(bad.code, bad.out).toBe(1);
  expect(bad.out).toMatch(/How to repair\n {2}right to left: Say start and end/);
  const page = readFileSync(join(info.outputDir, 'far-check-part.html'), 'utf8');
  expect(page).toMatch(/<h1>far: 1 fault to repair<\/h1>/);
  // each control in each state, for the eye
  expect(page).toMatch(/<h2>Each control in each state<\/h2>[\s\S]*alt="[^"]*, pressed"/);
  expect(live.code, live.out).toBe(0);
  expect(readFileSync(join(info.outputDir, 'far-live.html'), 'utf8')).toMatch(/data-of="far"/);
});

test('a typeface that this machine does not have is a note, for the words were measured in another one', async ({ browser }, info) => {
  const dir = copy(info.outputDir, [['design/tokens.json', '\\"starter/Inter\\", system-ui', '\\"Nowhere Sans\\", system-ui'], css(/@font-face.*\n@font-face.*\n/, '')]);
  rmSync(join(dir, 'fonts'), { recursive: true });
  const { faults, notes } = await check([dir], { parts: ['card'], jobs: 1, browser, all: true, webkit: false, modes: ['light'] });
  expect(faults.map(lineFor)).toEqual([]);
  expect(notes.join()).toMatch(/"Nowhere Sans" is not on this machine/);
});

test('the list of known faults says nothing about a part that the run did not look at', () => {
  const line = { look: 'esc', fault: 'esc | handpan |  | off | state', reason: 'x' };
  expect(sift([], [line], ['esc'], ['button']).fresh).toEqual([]);
  expect(sift([], [line], ['esc'], ['button', 'handpan']).fresh).toHaveLength(1);
});
