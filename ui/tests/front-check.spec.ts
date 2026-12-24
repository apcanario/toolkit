// front-check.mjs: a clean look passes, and one planted fault per rule fails, with no other fault beside it. `cd ui && npx playwright test front-check`.
// The clean look is tests/front-check/tidy/. A case breaks one thing in a copy and looks at the parts that it touches.
import { expect, test } from '@playwright/test';
import { execFile } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alike, check, contract, lineFor, sift } from '../front-check.mjs';

const TIDY = fileURLToPath(new URL('front-check/tidy', import.meta.url)), TOOL = fileURLToPath(new URL('../front-check.mjs', import.meta.url));
type Change = [file: string, from: string | RegExp | null, to: string]; // from null: a line more, or a new file
const css = (from: string | RegExp | null, to: string): Change => ['components.css', from, to];
const plain = (from: string | RegExp | null, to: string): Change => ['plain.css', from, to];
const script = (body: string, stop = ''): Change => ['front.js', null, `export function start(root) {\n${body}\nreturn () => { ${stop} };\n}\n`];

function copy(dir: string, changes: Change[], name = 'planted') {
  const to = join(dir, name);
  cpSync(TIDY, to, { recursive: true });
  for (const [file, from, text] of changes) {
    const path = join(to, file);
    let was = '';
    try { was = readFileSync(path, 'utf8'); } catch { /* a new file */ }
    const now = from === null ? `${was}\n${text}\n` : was.replace(from, text);
    expect(now, `the change of ${file} finds its place`).not.toBe(was);
    writeFileSync(path, now);
  }
  return to;
}
const short = (f: any) => [f.rule, f.part, f.state].filter(Boolean).join(' / ');

// [what is broken, the parts to look at, the changes, the faults that must come: rule / part / state, one text that a line must have]
const PLANTED: [string, string, Change[], string[], RegExp][] = [
  // a state that is not drawn
  ['no hover', 'button', [css('.b:hover { background: var(--soft); }', ''), css('.strong:hover, .strong:active', '.strong:active')], ['state / button / hover'], /same as at rest/],
  ['no pressed state', 'switch', [css('.sw:active { background: var(--soft); text-decoration: underline; }', '')], ['state / switch / pressed'], /same as at rest/],
  ['chosen is not drawn', 'tabs', [css('.b[aria-selected="true"]', '.b[aria-none]')], ['state / tabs / chosen'], /tab\.b\.tab/],
  ['a current row like the others', 'row', [css(/\.r\[aria-current.*\n/, '')], ['state / row / current'], /row\.r/],
  ['an open mark like a closed one', 'disclosure', [css('.d[open] .arrow { rotate: 225deg; }', '')], ['state / disclosure / open'], /summary/],
  ['a placeholder like typed words', 'field', [css(/\.in::placeholder.*\n/, '.in::placeholder { color: var(--ink); }\n')], ['state / field / empty'], /placeholder/],
  ['a hidden error that shows', 'field', [css('.wrong { font-weight: 600; }', '.wrong { font-weight: 600; } .f .wrong[hidden] { display: block !important; }')], ['state / field / hidden', 'fit / field / not valid, at 320, 360, 390, 1000, 1920 px'], /hidden/],
  ['a sheet with no backdrop', 'sheet', [css('.dlg::backdrop { background: rgb(0 0 0 / .5); }', '.dlg::backdrop { background: none; }')], ['state / sheet / backdrop'], /no backdrop/],
  ['a note that does not show', 'toast', [css('.n:popover-open { display: flex;', '.n:popover-open { opacity: 0; display: flex;')], ['state / toast / open'], /nothing is seen/],
  // same_on_purpose
  ['a state that is the same, with no reason', 'field', [['app.toml', /= "a field that is read only.*/, '= ""']], ['same_on_purpose / field / read only', 'state / field / read only'], /reason is missing/],
  ['a line for a state that is drawn', 'button', [['app.toml', null, '"button.hover" = "it was the same in spring"']], ['same_on_purpose / button / hover'], /take the line out/],
  ['a line for a focus mark', 'button', [['app.toml', null, '"button.focus" = "the app has no focus mark"'], css('.b:focus-visible, ', '.b:focus-visible { outline: 0; } ')], ['same_on_purpose / button / focus', 'focus / button / focus', 'focus / button / on, focus'], /cannot be left out/],
  ['a line for a state that no part has', 'button', [['app.toml', null, '"button.sleepy" = "there is no such state"']], ['same_on_purpose / button / sleepy'], /button\.sleepy/],
  // contrast
  ['weak words', 'card', [css('.c { display: grid;', '.c { color: #7d8796; display: grid;')], ['contrast / card / as it opens'], /Rain and a handpan.*not 4\.5:1/],
  ['words over a gradient', 'card', [css('.c { display: grid; gap: 4px; padding: 8px; background: var(--soft);', '.c { display: grid; gap: 4px; padding: 8px; background: linear-gradient(90deg, #7f7f7f, var(--soft));')], ['contrast / card / as it opens'], /not 4\.5:1/],
  ['words over a picture', 'card', [['ground.svg', null, '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#808080"/></svg>'], css('.c { display: grid; gap: 4px; padding: 8px; background: var(--soft);', '.c { display: grid; gap: 4px; padding: 8px; background: url(ground.svg);')], ['contrast / card / as it opens'], /not 4\.5:1/],
  ['words cut out of a background', 'card', [css('.c { display: grid;', '.c h3 { font-size: 24px; color: transparent; background: linear-gradient(90deg, var(--ink) 60%, var(--soft) 60%); -webkit-background-clip: text; background-clip: text; } .c { display: grid;')], ['contrast / card / as it opens'], /"Slow water" has 1\.\d:1, not 3:1/],
  ['words that fade with their box', 'card', [css('.c { display: grid;', '.c { opacity: .5; display: grid;')], ['contrast / card / as it opens'], /not 4\.5:1/],
  ['words that are weak in one state only', 'button', [css('.b[aria-busy="true"] { border-style', '.b[aria-busy="true"] { opacity: .4; border-style')], ['contrast / button / busy'], /"Start" has/],
  ['a field with a weak edge', 'field', [css('background: var(--ground); border: 1px solid var(--edge); border-radius: 8px; }\n.in:hover', 'background: var(--ground); border: 1px solid var(--soft); border-radius: 8px; }\n.in:hover')], ['contrast / field / rest'], /edge of the field/],
  ['a weak drawing in a button', 'pager', [css('.tri { border-left: 12px solid currentColor;', '.tri { border-left: 12px solid color-mix(in srgb, currentColor 20%, var(--ground));')], ['contrast / pager / rest'], /drawing in the button/],
  ['a weak switch', 'switch', [css('.rail { width: 44px;', '.rail { color: var(--soft); width: 44px;')], ['contrast / switch / rest'], /the mark/],
  // hit size, focus, mode
  ['a small button', 'pager', [css('.sign { display: grid;', '.pg .sign { min-width: 30px; width: 30px; } .sign { display: grid;')], ['hit size / pager'], /30 by 44 px/],
  ['no focus mark', 'choice', [css('.b:focus-visible, ', '.b:focus-visible { outline: 0; } ')], ['focus / choice / focus', 'focus / choice / chosen, focus'], /no focus mark/],
  ['a weak focus mark', 'slider', [css('.range:focus-visible, ', ''), css(null, '.range:focus-visible { outline: 3px solid var(--soft); }')], ['focus / slider / focus'], /1\.\d:1, not 3:1/],
  ['a focus frame through the name of the field', 'field', [css(null, '.in:focus-visible { outline-offset: 7px; }')], ['focus / field / focus'], /cuts through "Day"/],
  ['a press that pushes the next buttons down', 'button', [css(null, '.b:active ~ .b { translate: 0 6px; }')], ['press / button / pressed', 'press / button / on, pressed'], /moves button\.b "Repeat" by 6 px/],
  ['a press that makes its own button higher and so moves the others', 'button', [css(null, '.b:active { min-height: 60px; }')], ['press / button / pressed', 'press / button / on, pressed'], /a press moves no other target/],
  ['a press that hides the next button', 'button', [css(null, '.b:active + .line + .b, .b:active + .b { visibility: hidden; }')], ['press / button / pressed', 'press / button / on, pressed'], /it hides button\.b/],
  ['a press on the chosen one that moves its neighbours', 'tabs', [css(null, '.b[aria-selected="true"]:active ~ .b { translate: 9px 0; }')], ['press / tabs / chosen, pressed'], /by 9 px/],
  ['a focus frame far from its control, through a word', 'slider', [css(null, '.sheet-of:has(.range:focus-visible) label { box-shadow: 0 0 0 0; background: linear-gradient(var(--mark), var(--mark)) 0 50% / 100% 3px no-repeat; }')], ['focus / slider / focus'], /cuts through "Background"/],
  ['one mode for all', 'card,row', [['design/tokens.json', '"set": "dark"', '"set": "light"']], ['mode'], /one mode is missing/],
  ['one part with fixed colours', 'card,row', [css('.c { display: grid;', '.sheet-of:has(.c) { background: #fff; } .c { --soft: #eee; color: #111; display: grid;')], ['mode / card / mode'], /one mode is not drawn/],
  // motion
  ['a button that moves', 'button', [css('.b, .dlg { transition: none; } .b:active { transform: none; box-shadow', '.dlg { transition: none; } .b:active { box-shadow')], ['motion / button / pressed'], /transform moves for 150 ms/],
  ['a sheet that slides', 'sheet', [css('.b, .dlg { transition: none; }', '.b { transition: none; }')], ['motion / sheet / open'], /transform moves for 200 ms/],
  ['a thing that never rests', 'row', [css(null, '@keyframes sway { to { translate: 4px 0; } } .r::before { content: ""; animation: sway 1s infinite alternate; }')], ['motion / row / rest'], /translate moves/],
  ['a drawing by code that does not stop', 'row', [script('const c = root.querySelector(".sheet-of"); let n = 0, id; const step = () => { c.style.paddingLeft = `${n++ % 30}px`; id = requestAnimationFrame(step); }; step();', 'cancelAnimationFrame(id); c.style.paddingLeft = "";')], ['motion / row / rest'], /front\.js moves/],
  // content that does not fit
  ['words that are cut', 'choice', [css('.pick, .tab { padding: 0 2px; }', '.pick, .tab { padding: 0 2px; overflow: hidden; font-size: 34px; }')], ['fit / choice / at 360, 390, 1000 px'], /is cut or goes/],
  ['a tile that is too full', 'switch', [css('min-height: 48px; padding: 0 6px; font: inherit;', 'min-height: 70px; padding: 0 6px; font: inherit;')], ['fit / switch / at 320, 360, 390 px'], /out of its tile/],
  ['a name on its time', 'row', [css('.r { display: flex; justify-content: space-between;', '.r { display: grid; grid-template-columns: 20px auto; white-space: nowrap;')], ['fit / row / at 320, 360, 390, 1000, 1920 px'], /lie on each other/],
  ['a field that jumps', 'field', [css('.under { min-height: 24px; }', '.wrong { height: 44px; }')], ['fit / field / not valid, at 320, 360, 390, 1000, 1920 px'], /moves \d+ px when the error shows/],
  ['a long sheet that does not scroll', 'sheet', [css('overflow-y: auto; transition: transform .2s;', 'overflow: visible; transition: transform .2s;')], ['fit / sheet / open'], /cannot be reached/],
  ['a note over the foot of the page', 'toast', [css('calc(var(--foot, 0px) + 12px)', '12px')], ['fit / toast / open'], /--foot/],
  // what a look must not do
  [':root', 'row', [css(null, ':root { --x: 1px; }')], ['root selector'], /:root/],
  ['body', 'row', [css(null, '.x, body > .r { gap: 1px; }')], ['root selector'], /components\.css:\d+ .*body/],
  ['@import', 'row', [css(/^/, '@import "row.css";\n')], ['import'], /@import/],
  ['a file of another look', 'row', [css(null, '.none { background: url("../esc/x.svg"); }')], ['import'], /outside the folder/],
  ['a class of the old kit', 'row', [['markup/row.html', 'class="ls"', 'class="ls k-list"']], ['k- name'], /k-list/],
  ['a token of the old kit', 'row', [css(null, '.r { gap: var(--ks-gap, 1px); }')], ['k- name'], /--ks-gap/],
  ['a state write in front.js', 'row', [script('if (root.nothing) { root.querySelector("li").setAttribute("aria-current", "true"); }')], ['state write'], /front\.js:3 .*aria-current/],
  ['a property of state in front.js', 'row', [script('if (root.nothing) { root.nothing.ariaPressed = "true"; root.nothing.focus(); }')], ['state write', 'state write'], /ariaPressed/],
  ['a state write that the words of the code hide', 'row', [script('root.querySelector("li")["set" + "Attribute"]("aria-" + "current", "true");')], ['state write / row'], /wrote aria-current on row/],
  ['an address in the style', 'row', [css(null, '.none { background: url("https://fonts.example/x.png"); }')], ['network'], /fonts\.example/],
  ['a request that only the browser sees', 'row', [script('new Image().src = ["https:", "", "pics.example", "x.png"].join("/");')], ['network / row'], /pics\.example/],
  ['a file that is not there', 'row', [css(null, '.r { background-image: url(lost.png); }')], ['network / row'], /lost\.png/],
  // what is missing
  ['a part with no markup', 'row,card', [], ['missing / row'], /markup\/row\.html is not there/],
  ['an element of a part that is missing', 'row', [['markup/row.html', '<span data-el="meta"></span>', '']], ['missing / row'], /2 of data-el="meta", the part has 3/],
  // the parts of a form
  ['some of them like all of them', 'checkbox', [plain(/\.box\[type="checkbox"\]:indeterminate \{.*\n/, '.box[type="checkbox"]:indeterminate { background: var(--mark); } .box[type="checkbox"]:indeterminate::before { background: currentColor; clip-path: polygon(6% 54%, 20% 40%, 40% 60%, 80% 16%, 94% 30%, 40% 88%); }\n')], ['state / checkbox / no colour'], /on and some of them are one picture/],
  ['some of them that nobody draws', 'checkbox', [plain(/\.box\[type="checkbox"\]:indeterminate \{.*\n/, '')], ['state / checkbox / some of them', 'state / checkbox / no colour'], /off and some of them are one picture/],
  ['a mark of 16 px', 'radio', [plain('width: 24px; height: 24px; margin: 0; color: var(--on)', 'width: 16px; height: 16px; margin: 0; color: var(--on)')], ['mark size / radio / rest'], /16 by 16 px, not 24 to 28/],
  ['a mark with a weak edge', 'radio', [plain('background: var(--ground); border: 2px solid var(--edge); border-radius: 6px;', 'background: var(--ground); border: 2px solid var(--soft); border-radius: 6px;')], ['contrast / radio / rest'], /edge of the field/],
  ['words that are no place to tap', 'radio', [plain('min-height: 44px; }\n.box {', 'min-height: 30px; }\n.box {')], ['hit size / radio'], /30 px, not 44 by 44/],
  ['chosen is not drawn on a radio', 'radio', [plain('.box:checked { background: var(--mark); } .box:checked::before {', '.box:none::before {')], ['state / radio / chosen'], /same as at rest/],
  ['a link in a text with no line', 'link', [plain('text-decoration: underline 1px; }', 'text-decoration: none; }')], ['state / link / hover', 'state / link / rest'], /no line under it/],
  ['a visited link like a new one', 'link', [plain('.link:is(:visited, [data-visited]) { color: var(--ink); }', '')], ['state / link / rest', 'state / link / visited'], /no rule for :visited/],
  ['a focus frame through the word beside a link', 'link', [plain('.link:not(.alone):focus-visible { outline-offset: 0', '.link:not(.alone):focus-visible { outline-offset: 9px')], ['focus / link / focus'], /cuts through "/],
  ['a select that is wrong, with nothing chosen: grey words on a dark ground', 'select', [plain('.list:has([value=""]:checked) {', '.list[aria-invalid="true"] { background: #111; color: #fff; } .list[aria-invalid="true"]:has([value=""]:checked) { color: #444; } .list:has([value=""]:checked) {')], ['contrast / select / nothing chosen, not valid'], /has \d/],
  ['a link that leaves the site like the others', 'link', [plain(/ \.link\[rel~="external"\]::after \{.*\n/, '\n')], ['state / link / rest'], /leaves the site has no sign/],
  ['a danger like the way back', 'danger', [plain('.act { border: 4px double var(--ink); border-radius: 0; }', '.act { color: var(--mark); }')], ['state / danger / rest'], /form of the way back/],
  ['a danger beside the way back', 'danger', [plain('justify-content: space-between; gap: 14px; }', 'gap: 14px 6px; }')], ['fit / danger / rest'], /stands 6 px from the way back/],
  ['a fault with the sign of a warning', 'alert', [['markup/alert.html', /(<path d="M12 1\.5[^"]*"\/>)([\s\S]*)<path d="M7\.4[^"]*"\/>/, '$1$2$1']], ['state / alert / fault'], /the form of warning/],
  ['an alert with no sign', 'alert', [['markup/alert.html', /<svg[\s\S]*?<\/svg>/, '']], ['missing / alert / info'], /has no sign/],
  ['a head with no ground', 'table', [plain('.grid thead th { padding: 0; background: var(--soft); }', '.grid thead th { padding: 0; background: rgb(0 0 0 / .08); }')], ['fit / table / scrolled'], /show through the head/],
  ['a head that goes with the rows', 'table', [plain(null, '.grid thead th { position: static; }')], ['fit / table / scrolled'], /the head (goes away|is not there)/],
  ['names with no ground', 'table', [plain(null, '.grid tbody th { background: none; }')], ['fit / table / scrolled'], /show through the first column/],
  ['a focus mark of the table that lies under its head', 'table', [plain(/\.scroll:focus-visible \{ outline: 0; \}\n.*\n/, '.scroll:focus-visible { outline-offset: -4px; }\n')], ['focus / table / focus of the box'], /its (top|left) side is under/],
  ['numbers at the left', 'table', [plain(null, '.grid td[data-number] { text-align: left; }')], ['fit / table / rest'], /does not stand at the right/],
  ['a column that is sorted like the others', 'table', [plain(/\.grid \[aria-sort\] button::after.*\n/, '')], ['state / table / sorted up', 'state / table / sorted down'], /same as at rest/],
  ['a sign that lies on the words of a search', 'search', [plain('.list { -webkit-appearance: none; appearance: none; padding-right: 44px; }', '.list { -webkit-appearance: none; appearance: none; }')], ['fit / search / at 320, 360, 390, 1000, 1920 px'], /a sign lies on the place of "rain"/],
  ['a clear button that is too small', 'search', [plain('width: 44px; height: 44px; padding: 0; color', 'width: 28px; height: 28px; padding: 0; color')], ['hit size / search'], /28 by 28 px/],
  ['words in the markup', 'row', [['markup/row.html', '<ul', 'Today<ul']], ['markup words / row'], /Today/],
];

// the tiles of the group "Form", which the tidy look does not have
const FORM: Record<string, string> = {
  'text-field': 'FFE', 'typed-fields': 'FFA', 'fixed-fields': 'FF', 'form-buttons': 'B',
}, line = (more = '', error = '') => `<div data-el="field" class="f-of"><label data-el="label"></label><input data-el="input" class="in${more}">${error}</div>`;
const tiles = (names = Object.keys(FORM)): Change[] => [...names.map((n): Change => [`markup/${n}.html`, null, `<div class="sheet-of tight">${[...FORM[n]].map(k => k === 'B' ? '<div class="keys-of"><button data-el="button" class="b"></button><button data-el="button" class="b low"></button><button data-el="button" class="b strong"></button><button data-el="button" class="b strong"></button></div>' : k === 'E' ? line('', '<p data-el="error" class="wrong"></p>') : line(k === 'A' ? ' high' : '')).join('')}</div>`]),
  css(null, '.sheet-of.tight { gap: 8px; } .f-of { display: grid; gap: 6px; } .high { height: 92px; padding-block: 10px; } .in:read-only { border-width: 3px; } .keys-of { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } .low { border-color: transparent; text-decoration: underline; } .low[aria-busy="true"] { border-color: var(--ink); }')];
const FORMED = [...Object.keys(FORM)].join(',');
PLANTED.push(
  ['the group "Form" with a tile that is missing', FORMED, tiles(Object.keys(FORM).slice(0, 3)), ['missing / form-buttons'], /form-buttons\.html is not there/],
  ['a normal field with a weak edge', FORMED, [...tiles(), css(null, '.f-of .in { border-color: var(--soft); } .f-of .in[aria-invalid="true"] { border-color: var(--ink); }')], ['contrast / text-field / rest', 'contrast / typed-fields / rest', 'contrast / fixed-fields / rest'], /edge of the field/],
  ['weak words in a date and a password', 'typed-fields', [...tiles(), css(null, '.f-of .in { color: #9aa0a8; }')], ['contrast / typed-fields / as it opens'], /"2026-12-24" has 2\.\d:1/],
  ['a frame through the name of a normal field', 'text-field', [...tiles(), css(null, '.f-of .in:focus-visible { outline-offset: 9px; }')], ['focus / text-field / focus'], /cuts through "Name"/],
  ['a quiet button that does not say it is busy', 'form-buttons', [...tiles(), css('.low[aria-busy="true"] { border-color: var(--ink); }', '')], ['state / form-buttons / busy'], /b\.low/],
);
for (const [name, parts, changes, faults, line] of PLANTED) {
  test(`planted: ${name}`, async ({ browser }, info) => {
    const dir = copy(info.outputDir, changes);
    if (name === 'a part with no markup') rmSync(join(dir, 'markup/row.html'));
    // both modes only where a mode is what is broken: the rest is the same code
    const found = await check([dir], { parts: parts.split(','), jobs: 1, browser, ...!faults.some(f => f.startsWith('mode')) && { modes: ['light'] } });
    const lines = found.faults.map(lineFor).join('\n');
    expect([...new Set(found.faults.map(short))].sort(), lines).toEqual([...new Set(faults)].sort());
    expect(lines).toMatch(line);
  });
}

// the parts beside the switchboard: not in the clean look, so a look that has them is copied
const RAM = fileURLToPath(new URL('../fronts/ram', import.meta.url));
for (const [name, part, file, from, to, want] of [
  ['a tick that is done looks as at rest', 'tick-row', 'extra.css', /\.x-tick\[aria-pressed="true"\][^{]*\{[^}]*\}/g, '', ['state / tick-row / done']],
  ['a slider that is held looks as at rest', 'slider-ticks', 'extra.css', /\.x-slide\[data-held\][^{]*\{[^}]*\}/g, '', ['state / slider-ticks / held']],
  ['a hit that nobody sees', 'bands', 'instruments/bands.css', '.x-band[data-hit]::after { opacity: 1;', '.x-band[data-hit]::after { opacity: 0;', ['state / bands / hit']],
  ['controls that do not go away', 'hidden-controls', 'extra.css', 'opacity: 0; visibility: hidden;', '', ['state / hidden-controls / hidden']],
  ['the line of a hold grows with less motion', 'long-press', 'extra.css', /@media \(prefers-reduced-motion[^\n]*\n/, '', ['motion / long-press / pressed']],
] as const) test(`planted beside the board: ${name}`, async ({ browser }, info) => {
  const dir = join(info.outputDir, 'planted'), path = join(dir, file);
  cpSync(RAM, dir, { recursive: true });
  const was = readFileSync(path, 'utf8'), now = was.replace(from as any, to);
  expect(now, 'the change finds its place').not.toBe(was);
  writeFileSync(path, now);
  const found = await check([dir], { parts: [part], jobs: 1, browser, modes: ['light'] });
  expect([...new Set(found.faults.map(short))], found.faults.map(lineFor).join('\n')).toEqual([...want]);
});
test('a look can leave out a part beside the board; one that has it has all its elements', async ({ browser }, info) => {
  expect((await check([TIDY], { parts: ['tick-row', 'bands'], jobs: 1, browser, modes: ['light'] })).faults).toEqual([]);
  const dir = join(info.outputDir, 'planted'), path = join(dir, 'markup/tick-row.html');
  cpSync(RAM, dir, { recursive: true });
  writeFileSync(path, readFileSync(path, 'utf8').replace('<i data-el="box" class="x-box"></i>', ''));
  expect((await check([dir], { parts: ['tick-row'], jobs: 1, browser, modes: ['light'] })).faults.map(short)).toEqual(['missing / tick-row']);
});

const FINE: [string, string, Change[]][] = [
  ['the group "Form" in all four tiles', FORMED, tiles()],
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
for (const [name, parts, changes] of FINE) test(`no false alarm: ${name}`, async ({ browser }, info) => {
  const { faults } = await check([copy(info.outputDir, changes)], { parts: parts.split(','), jobs: 1, browser, modes: ['light'] });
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
});

test('the list of known faults: a new fault fails, a repaired one must leave the list', () => {
  const fault = { look: 'esc', part: 'button', element: 'button', state: 'hover', rule: 'state', reason: 'x' }, line = (state: string) => ({ look: 'esc', fault: `esc | button | button | ${state} | state`, reason: 'y' });
  expect(sift([fault], [line('hover')], ['esc'])).toEqual({ fresh: [], known: 1 });
  expect(sift([fault], [], ['esc']).fresh).toEqual([fault]);
  expect(sift([], [line('hover')], ['esc']).fresh[0].reason).toContain('repaired');
  expect(sift([], [line('hover')], ['ram']).fresh).toEqual([]);
});

test('the command: a clean look, all 30 parts and both modes: exit 0; a fault: exit 1 and one line; a wrong folder: exit 2', async ({}, info) => {
  test.setTimeout(60_000);
  const broken = copy(info.outputDir, [css(null, ':root { --x: 1px; }')]);
  const run = (...args: string[]) => new Promise<{ code: number; out: string }>(done => { const p = execFile(process.execPath, [TOOL, ...args], (_, out, err) => done({ code: p.exitCode!, out: out + err })); });
  const [clean, bad, none] = await Promise.all([run(TIDY, '--json'), run(broken, '--part', 'row'), run('no/such/look')]);
  expect(clean.code, clean.out).toBe(0);
  const said = JSON.parse(clean.out);
  expect([said.faults, said.parts.length]).toEqual([[], 30]);
  expect(bad.code).toBe(1);
  expect(bad.out.trim().split('\n').filter(Boolean)).toHaveLength(2);
  expect(none.code).toBe(2);
});
