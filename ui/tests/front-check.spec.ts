// front-check.mjs: a clean look passes, and one planted fault per rule fails, with no other fault beside it. `cd ui && npx playwright test front-check`.
// The clean look is tests/front-check/tidy/. A case breaks one thing in a copy and looks at the parts that it touches.
import { expect, test, type Browser } from '@playwright/test';
import { execFile } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alike, check, contract, lineFor, sift } from '../front-check.mjs';
import { cut, decode } from '../front-check-pixels.mjs';
import { sideBySide } from './front-check/side-by-side';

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
const PLANTED: [string, string, Change[], string[], RegExp, string[]?][] = [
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
  ['an @import with a semicolon in its address: the rule after it still counts', 'row', [css(/^/, '@import url("https://fonts.example/css2?family=Inter:wght@400;700&display=swap");\n.r[aria-current="true"] { background: none !important; font-weight: inherit !important; }\n')], ['import', 'network', 'state / row / current'], /@import/],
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
// pictures: a drawing of 90 by 24 px is larger than a mark
const PIC = '<i class="pic"></i>', pic = css(null, '.pic { display: block; width: 90px; height: 24px; background: #7a4b9c; }'), hang = (part: string, before: string | RegExp, what = PIC): Change => [`markup/${part}.html`, before, `${what}${typeof before === 'string' ? before : '$&'}`];
const at = (...px: number[]) => `at ${px.join(', ')} px`;
const FOUR: Change[] = [pic, hang('card', '<h3'), hang('row', '<ul'), hang('sheet', '<button data-el="opener"'), hang('toast', '<button data-el="opener"')], EACH = 'at 320, 360, 390, 1000, 1920 px';
PLANTED.push(
  ['four pictures that say nothing', 'card,row,sheet,toast', FOUR, ['picture / at 390, 1920 px'], /4 pictures say nothing about a value or a state, not 3 at the most: card pic, row pic, sheet pic, toast pic/, []],
  ['a picture in a button', 'button', [pic, css(null, '.strong .pic { background: currentColor; }'), ['markup/button.html', 'class="b strong">', `class="b strong">${PIC}`]], [`picture / button / ${at(390, 1920)}`], /a picture of 90 by 24 px is in a control/],
  ['a picture in a switch that is the same when it is on', 'switch', [pic, ['markup/switch.html', '<i class="rail">', `${PIC}<i class="rail">`]], [`picture / switch / ${at(390, 1920)}`], /says nothing about it/],
  ['a knob over the slider that no finger can turn', 'slider', [css('.sl { display: grid;', '.knob { width: 56px; height: 56px; } .knob path { stroke: #fff; stroke-width: 4; transform-origin: 28px 28px; transform: rotate(calc(var(--at) * 270deg)); } .sl { display: grid;'), hang('slider', '<label', '<svg class="knob" viewBox="0 0 56 56"><circle cx="28" cy="28" r="26"/><path d="M28 28V6"/></svg>')], [`picture / slider / ${EACH}`], /a knob beside the slider/],
  ['a drawn box that looks like a key', 'card', [css(null, '.key { width: 40px; height: 30px; background: var(--ground); border: 1px solid var(--edge); border-radius: 8px; }'), hang('card', '<h3', '<i class="key"></i>')], [`picture / card / ${EACH}`], /as a key has/],
  ['drawn discs that look like fields', 'card', [hang('card', '<h3', '<svg class="dots" width="120" height="30">' + [15, 60, 105].map(x => `<circle cx="${x}" cy="15" r="13"/>`).join('') + '</svg>')], [`picture / card / ${EACH}`], /3 equal discs/],
  ['a picture that only a wide tile shows', 'button', [pic, css(null, '.b .pic { display: none; background: currentColor; } .sheet-of { container-type: size; } @container (min-width: 340px) { .b .pic { display: block; } }'), ['markup/button.html', 'class="b strong">', `class="b strong">${PIC}`]], [`picture / button / ${at(1920)}`], /in a control/],
  ['a picture of a colour that is as light as its ground', 'button', [css(null, '.pic { display: block; width: 90px; height: 24px; background: #8a4fd0; } .strong { background: #2a6fb8; color: #fff; } .strong:hover, .strong:active { background: #1f5a99; color: #fff; }'), ['markup/button.html', 'class="b strong">', `class="b strong">${PIC}`]], [`picture / button / ${at(390, 1920)}`], /in a control/],
  ['a second picture with the name of the key itself', 'button', [css(null, '.b .pic { display: block; width: 90px; height: 24px; background: currentColor; } .strong { position: relative; isolation: isolate; color: #123a9c; } .strong .pic { position: absolute; inset: 0; z-index: -1; width: auto; height: auto; background: #cfe0ff; }'), ['markup/button.html', 'class="b strong">', `class="b strong">${PIC}`], ['markup/button.html', 'class="b"></button>\n  <button data-el="button" class="b"></button>', `class="b">${PIC}</button>\n  <button data-el="button" class="b"></button>`]], [`picture / button / ${at(390, 1920)}`], /button\.b pic/],
  ['a picture in the ground of the open sheet is one of four', 'card,row,sheet', [...FOUR.slice(0, 4), ['ground.svg', null, '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="60"><path d="M0 0h90v24H0z" fill="#345"/></svg>'], css(null, '.dlg { background-image: url(ground.svg); background-repeat: no-repeat; background-position: 50% 100%; }')], ['picture / at 390, 1920 px'], /sheet \(open\) dlg/],
  ['a key drawn as an SVG', 'card', [hang('card', '<h3', '<svg width="60" height="40"><rect x="4" y="4" width="50" height="30" rx="6" fill="#dde3ea" stroke="#334" stroke-width="2"/></svg>')], [`picture / card / ${EACH}`], /as a key has/],
  ['a key with an edge and no ground', 'card', [css(null, '.key { width: 50px; height: 30px; border: 2px solid var(--ink); border-radius: 6px; }'), hang('card', '<h3', '<i class="key"></i>')], [`picture / card / ${EACH}`], /as a key has/],
  ['a ring as a knob beside the slider', 'slider', [css(null, '.sl .key { width: 56px; height: 56px; border: 3px solid var(--ink); border-radius: 50%; }'), hang('slider', '<label', '<i class="key"></i>')], [`picture / slider / ${EACH}`], /a knob beside the slider/],
  ['three discs, each a drawing of its own', 'card', [css(null, '.c { position: relative; } .disc { position: absolute; right: 6px; bottom: 6px; } .disc + .disc { right: 38px; } .disc + .disc + .disc { right: 70px; } .disc { width: 26px; height: 26px; border-radius: 50%; background: var(--ink); }'), hang('card', '<h3', '<i class="disc"></i><i class="disc"></i><i class="disc"></i>')], [`picture / card / ${EACH}`], /3 equal discs/],
  // the order of the contract
  ['high before low', 'choice', [css(null, '.line { direction: rtl; }')], [`order / choice / ${EACH}`], /"Mid" stands left of "Low": the contract says left to right/],
  ['low over mid over high', 'choice', [css('.line { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }', '.line { display: grid; gap: 1px; } .b { min-width: 100%; min-height: 26px !important; } .b::after { content: ""; position: absolute; }')], [`order / choice / ${EACH}`, 'hit size / choice'], /"Mid" stands under "Low"/],
  ['back at the right', 'pager', [css('.pg { display: flex;', '.pg { flex-direction: row-reverse; display: flex;')], [`order / pager / ${EACH}`], /"Page after" stands left of "Page before"/],
  ['next under back and more to the left', 'pager', [css('.pg { display: flex;', '.pg [data-el="step"]:first-child { margin-left: auto; } .pg output { display: none; } .pg { flex-direction: column; display: flex;'), css(null, '.pg [data-el="step"]:last-child { margin-right: auto; }')], [`order / pager / ${EACH}`], /"Page after" stands under "Page before"/],
  ['next over back, a little to the right', 'pager', [css('.pg { display: flex;', '.pg [data-el="step"]:last-child { order: -1; translate: 20px 0; } .pg output { display: none; } .pg { flex-direction: column; display: flex;')], [`order / pager / ${EACH}`], /"Page after" stands over "Page before"/],
  ['the main button at the end', 'button', [css(null, '.strong { order: 9; }')], [`order / button / ${EACH}`], /stands over "Start"/],
  ['a slider that rises to the left', 'slider', [css(null, '.range { direction: rtl; background: linear-gradient(270deg, var(--mark) calc(var(--at) * 100%), var(--edge) 0) center / 100% 6px no-repeat; }')], [`order / slider / ${EACH}`], /no higher value/],
  ['the name of a field under it', 'field', [css(null, '.f { display: flex; flex-direction: column; } .f label { order: 3; }')], [`order / field / ${EACH}`], /as one reads/],
  ['a note that closes before it acts', 'toast', [css(null, '.n .sign { order: -1; }')], ['order / toast / open, at 320, 390 px'], /"Close" stands left of "Undo"/],
);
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

// the dense size, the boxes of a desktop app, and the list of what a look does not draw yet: on a copy of rcl, which draws them. `undrawn` makes the copy a look of this repo
const RCL = fileURLToPath(new URL('../fronts/rcl', import.meta.url)), DENSE = ':host([data-size="dense"]) ';
const desk = async (browser: any, dir: string, changes: Change[], parts: string[], undrawn?: string[], more = {}) => {
  cpSync(RCL, dir, { recursive: true });
  for (const [file, from, to] of changes) { const path = join(dir, file), was = readFileSync(path, 'utf8'), now = from === null ? `${was}\n${to}\n` : was.replace(from, to); expect(now, file).not.toBe(was); writeFileSync(path, now); }
  return (await check([dir], { parts, jobs: 1, browser, modes: ['light'], undrawn, ...more })).faults;
};
// the last of a line, where a run is long: the scenes whose controls are walked through (`scenes` in ../front-check.mjs), those that its fault needs. All else is looked at in each scene.
// With no fault the two lines of a part have all of its scenes together: 'not' takes those that the others leave, so a new scene is in one of them
const DESK: [string, string[], Change[], string[], string[]?, string[]?][] = [
  ['a page for a finger and a dense one', ['button', 'menu', 'popover'], [], []],
  ['a tooltip and a table for a finger, and dense', ['tooltip', 'table'], [], []],
  ['a toolbar and a long form for a finger, and dense', ['toolbar', 'form'], [], []],
  ['a tool that is too small', ['toolbar'], [['theme.css', null, '[data-part="toolbar"] > [data-part="button"] { min-height: 30px; }']], ['hit size / toolbar', 'state / toolbar / dense']],
  ['no sign that a tool is on', ['toolbar'], [['theme.css', null, '[data-part="toolbar"] > [aria-pressed="true"]:not(:hover, :active) { --fill: transparent; } [data-part="toolbar"] > [aria-pressed="true"]::after { content: none; }']], ['state / toolbar / on']],
  ['a press on a tool that moves the next one', ['toolbar'], [['theme.css', null, '[data-part="toolbar"] > [data-part="button"]:active { padding: 0 16px; }']], ['press / toolbar / on, pressed', 'press / toolbar / pressed']],
  ['a line in the list of errors that is too small', ['form'], [['theme.css', null, '[data-part="form"] [data-el="to"] { min-height: 30px; }']], ['hit size / form / sent wrong']],
  ['no sign that a line is repaired', ['form'], [['theme.css', null, '[data-part="form"] [data-mended] > [data-el="to"] { color: inherit; text-decoration: underline var(--hair); }']], ['state / form / repaired']],
  ['weak words in the list of errors', ['form'], [['theme.css', null, '[data-part="form"] [data-el="errors"] > [data-el="heading"] { color: #aaa; }']], ['contrast / form / rest', 'contrast / form / sent wrong']],
  ['a tag and a field to pick in for a finger, and dense', ['tag', 'combobox'], [], []],
  ['a cross that is too small', ['tag'], [['theme.css', null, '[data-part="tag"] [data-el="remove"] { width: 30px; height: 30px; }']], ['hit size / tag', 'state / tag / dense']],
  ['an answer that is too small', ['combobox'], [['theme.css', null, '[data-part="combobox"] [data-el="option"] { min-height: 30px; }']], ['hit size / combobox / open', 'state / combobox / dense, open']],
  ['no sign where the arrows are', ['combobox'], [['theme.css', null, '[data-part="combobox"] [data-el="option"][data-now]:not(:hover, :active) { background: none; outline: none; }']], ['state / combobox / marked']],
  ['no sign which answer is picked', ['combobox'], [['theme.css', null, '[data-part="combobox"] [data-el="option"][aria-selected="true"]::after { content: none; }']], ['state / combobox / chosen']],
  ['weak words for none found', ['combobox'], [['theme.css', null, '[data-part="combobox"] [data-el="said"] > * { color: #999; }']], ['contrast / combobox / none found', 'contrast / combobox / waits']],
  ['the line for none found is not drawn', ['combobox'], [['theme.css', null, '[data-part="combobox"] [data-el="none"] { display: none; }']], ['state / combobox / none found']],
  ['a field to pick many in and a bar at the top for a finger, and dense', ['multiselect', 'top-bar'], [], []],
  ['no box with a tick at an answer', ['multiselect'], [['theme.css', null, '[data-part="multiselect"] [data-el="option"][aria-selected="true"]::before { background: none; } [data-part="multiselect"] [data-el="option"][aria-selected="true"]::after { content: none; }']], ['state / multiselect / chosen']],
  ['a button under the list that is too small', ['multiselect'], [['theme.css', null, '[data-part="multiselect"] [data-el="acts"] > button { min-height: 30px; }']], ['hit size / multiselect / open']],
  ['no sign that there is nothing to take away', ['multiselect'], [['theme.css', null, '[data-part="multiselect"] [data-el="acts"] > button[aria-disabled="true"] { color: inherit; text-decoration: underline var(--hair); }']], ['state / multiselect / off']],
  ['a weak number in the field', ['multiselect'], [['theme.css', null, '[data-part="multiselect"] > [data-el="count"] { color: #777; }']], ['contrast / multiselect / as it opens']],
  ['no sign which page is the current one, in the row and in the box', ['top-bar'], [['theme.css', null, '[data-part="top-bar"] [data-el="link"][aria-current]:not(:active) { background: none; } [data-part="top-bar"] [data-el="link"][aria-current]::after { content: none; }']], ['state / top-bar / current'], undefined, ['all fits', 'open']],
  ['the current page has no words while it is pressed', ['top-bar'], [['theme.css', null, '[data-part="top-bar"] [data-el="link"][aria-current] { background: var(--soft); }']], ['contrast / top-bar / current, pressed'], undefined, ['all fits', 'open']],
  ['a page in the row that is too small', ['top-bar'], [['theme.css', null, '[data-part="top-bar"] > [data-el="fold"]:not([popover]) > [data-el="link"] { min-height: 28px; }']], ['contrast / top-bar / current', 'contrast / top-bar / current, hover', 'contrast / top-bar / current, pressed', 'hit size / top-bar / all fits'], undefined, ['all fits']],
  ['weak words in the row alone', ['top-bar'], [['theme.css', null, '[data-part="top-bar"] > [data-el="fold"]:not([popover]) > [data-el="link"] { color: #aaa; }']], ['contrast / top-bar / all fits', 'contrast / top-bar / dense', 'contrast / top-bar / dense, all fits', 'contrast / top-bar / rest'], undefined, ['rest', 'all fits', 'dense', 'dense, all fits']],
  ['a bar with no room for its pages', ['top-bar'], [['theme.css', null, '[data-part="top-bar"] > [data-el="fold"]:not([popover]) > [data-el="link"] { padding: 0 90px; }']], ['fit / top-bar / all fits'], undefined, ['rest']],
  ['the link to the content has no mark of the focus and weak words', ['top-bar'], [['theme.css', null, '[data-part="top-bar"] > [data-el="skip"]:focus { outline: none; color: #bbb; }']], ['contrast / top-bar / focus'], undefined, ['rest']],
  ['a menu at the side for a finger, and dense', ['side-nav'], [], [], undefined, ['rest', 'dense', 'rail', 'dense, rail']],
  ['a menu at the side for a finger, and dense: the other scenes', ['side-nav'], [], [], undefined, ['not', 'rest', 'dense', 'rail', 'dense, rail']],
  ['the way back up for a finger, and dense', ['breadcrumbs'], [], []],
  ['no sign which page is the current one in the menu', ['side-nav'], [['theme.css', null, '[data-part="side-nav"] :is([data-el="rail"], [data-el="close"], [data-el="head"], [data-el="link"])[aria-current]:not(:active) { background: none; padding-inline-end: var(--pad); } [data-part="side-nav"] :is([data-el="rail"], [data-el="close"], [data-el="head"], [data-el="link"])[aria-current]::before { content: none; }']], ['state / side-nav / current'], undefined, ['rest']],
  ['a row of the menu that is too small', ['side-nav'], [['theme.css', null, '[data-part="side-nav"] :is([data-el="rail"], [data-el="close"], [data-el="head"], [data-el="link"]) { min-height: 30px; }']], ['hit size / side-nav', 'hit size / side-nav / open', 'hit size / side-nav / over the page', 'hit size / side-nav / rail', 'state / side-nav / dense', 'state / side-nav / dense, open', 'state / side-nav / dense, over the page', 'state / side-nav / dense, rail'], undefined, ['dense', 'dense, open', 'dense, over the page', 'dense, rail']],
  ['a rail that is too narrow for a finger', ['side-nav'], [['theme.css', null, '[data-part="side-nav"][data-rail]:not([popover]) { width: 34px; }']], ['hit size / side-nav / rail'], undefined, ['rail']],
  ['weak pictures', ['side-nav'], [['theme.css', null, '[data-part="side-nav"][data-rail] [data-el="sign"] { opacity: .3; }']], ['contrast / side-nav / rest'], undefined, ['rail']],
  ['no sign that a group is open', ['side-nav'], [['theme.css', null, '[data-part="side-nav"] [data-el="head"]::after { content: none; } [data-part="side-nav"] [data-el="head"][aria-expanded="true"]:not(:active) { background: none !important; color: inherit !important; }']], ['state / side-nav / group open'], undefined, ['rest']],
  ['nothing behind the menu over the page', ['side-nav'], [['theme.css', null, '[data-part="side-nav"]::backdrop { background: none; }']], ['state / side-nav / over the page'], undefined, ['over the page']],
  ['steps with no room for all in a wide page', ['breadcrumbs'], [['theme.css', null, '[data-part="breadcrumbs"] [data-el="fold"]:not([popover]) [data-el="link"] { padding: 0 150px; }']], ['fit / breadcrumbs / all fits']],
  ['a step that is too small', ['breadcrumbs'], [['theme.css', null, '[data-part="breadcrumbs"] [data-el="link"] { line-height: 30px; }']], ['hit size / breadcrumbs', 'hit size / breadcrumbs / all fits', 'hit size / breadcrumbs / open', 'state / breadcrumbs / dense, all fits', 'state / breadcrumbs / dense, open']],
  ['weak words at the page where one is', ['breadcrumbs'], [['theme.css', null, '[data-part="breadcrumbs"] [data-el="here"] { color: #999; }']], ['contrast / breadcrumbs / as it opens']],
  ['no mark of the focus on the button of the steps', ['breadcrumbs'], [['theme.css', null, '[data-part="breadcrumbs"] [data-el="open"]:focus-visible { outline: none; }']], ['focus / breadcrumbs / dense, focus', 'focus / breadcrumbs / focus']],
  ['many tabs and the pages of a list for a finger, and dense', ['many-tabs', 'pagination'], [], []],
  ['no sign which tab is chosen', ['many-tabs'], [['theme.css', null, '[data-part="many-tabs"] [data-el="tab"][aria-selected="true"]:not(:active) { color: var(--mut); } [data-part="many-tabs"] [data-el="tab"][aria-selected="true"]::after { content: none; }']], ['contrast / many-tabs / chosen, hover', 'state / many-tabs / chosen']],
  ['a tab that is too small', ['many-tabs'], [['theme.css', null, '[data-part="many-tabs"] [data-el="tab"] { height: 30px; line-height: 30px; }']], ['hit size / many-tabs', 'hit size / many-tabs / all fits', 'state / many-tabs / dense, all fits']],
  ['a wide page with no room for all tabs', ['many-tabs'], [['theme.css', null, '@media (min-width: 700px) { [data-part="many-tabs"] [data-el="tab"] { padding: 0 60px; } }']], ['fit / many-tabs / all fits']],
  ['weak words of the tabs', ['many-tabs'], [['theme.css', null, '[data-part="many-tabs"] [data-el="tab"]:not([aria-selected="true"]) { color: #aaa; }']], ['contrast / many-tabs / all fits', 'contrast / many-tabs / as it opens', 'contrast / many-tabs / dense', 'contrast / many-tabs / dense, all fits', 'contrast / many-tabs / dense, open', 'contrast / many-tabs / rest', 'state / many-tabs / disabled']],
  ['the words of the button go when its menu is open', ['many-tabs'], [['theme.css', null, '[data-part="many-tabs"] > [data-el="more"][aria-expanded="true"] { background: var(--bg); }']], ['contrast / many-tabs / menu open']],
  ['no sign which page is open', ['pagination'], [['theme.css', null, '[data-part="pagination"] [data-el="page"][aria-current]:not(:active) { background: none; } [data-part="pagination"] [data-el="page"][aria-current]::after { content: none; }']], ['state / pagination / current']],
  ['a number that is too small', ['pagination'], [['theme.css', null, '[data-part="pagination"] [data-el="page"] { min-width: 30px; }']], ['hit size / pagination', 'hit size / pagination / all fits']],
  ['numbers with no room for seven in a wide page', ['pagination'], [['theme.css', null, '@media (min-width: 700px) { [data-part="pagination"] [data-el="page"] { min-width: 125px; } }']], ['fit / pagination / all fits', 'fit / pagination / at 1000 px']],
  ['no mark of the focus on a step', ['pagination'], [['theme.css', null, '[data-part="pagination"] [data-el="step"]:focus-visible { outline: none; }']], ['focus / pagination / dense, all fits, focus', 'focus / pagination / dense, focus', 'focus / pagination / focus']],
  ['a step at an end looks as before', ['pagination'], [['theme.css', null, '[data-part="pagination"] [data-el="step"][aria-disabled="true"] { color: var(--fg); }']], ['state / pagination / at an end']],
  ['the work table for a finger, and dense', ['work-table'], [], [], undefined, ['rest', 'dense', 'all fits', 'dense, all fits']],
  ['the work table for a finger, and dense: the other scenes', ['work-table'], [], [], undefined, ['not', 'rest', 'dense', 'all fits', 'dense, all fits']],
  ['nothing here for a finger, and dense', ['nothing-here'], [], []],
  ['the help button for a finger, and dense', ['help-button'], [], []],
  ['the split button for a finger, and dense', ['split-button'], [], []],
  ['no sign which help is open', ['help-button'], [['theme.css', null, '[data-part="help-button"] > [aria-expanded="true"] { color: var(--fg); } [data-part="help-button"] > [aria-expanded="true"]::before { border-color: currentColor; background: none; }']], ['state / help-button / open']],
  ['a help button that is too small', ['help-button'], [['theme.css', null, '[data-part="help-button"] > [data-el="opener"] { --a-hit: 30px; }']], ['hit size / help-button']],
  ['weak words of the help', ['help-button'], [['theme.css', null, '[data-part="help-button"] > [data-el="box"] { color: #999; }']], ['contrast / help-button / open']],
  ['no mark of the focus on the arrow', ['split-button'], [['theme.css', null, '[data-part="split-button"] > [data-el="more"]:focus-visible { outline: none; }']], ['focus / split-button / dense, focus', 'focus / split-button / focus']],
  ['no sign that the menu of the arrow is open', ['split-button'], [['theme.css', null, '[data-part="split-button"] > [data-kind="main"][data-el="more"][aria-expanded="true"] { --fill: var(--fg); --on-fill: var(--bg); } [data-part="split-button"] > [data-el="more"]::after { rotate: 0deg !important; }']], ['state / split-button / menu open']],
  ['rows with no ground at their name: the others show through', ['work-table'], [['theme.css', null, '[data-el="grid"] :is(th, td) { background: none; }']], ['fit / work-table / scrolled'], undefined, ['rest']],
  ['a wait that nobody sees in an empty table', ['work-table'], [['theme.css', null, '[data-part="work-table"][data-bare] [data-el="waiting"] { display: none; }']], ['state / work-table / failed, no rows', 'state / work-table / on its way, no rows'], undefined, ['on its way, no rows', 'failed, no rows']],
  ['a button of a row that is too small', ['work-table'], [['theme.css', null, '[data-el="grid"] td > button { width: 30px; height: 30px; }']], ['hit size / work-table', 'hit size / work-table / all fits', 'hit size / work-table / failed', 'hit size / work-table / on its way', 'hit size / work-table / whole words'], undefined, ['rest']],
  ['no sign which row has the open menu', ['work-table'], [['theme.css', null, '[data-el="grid"] td > button[aria-expanded="true"] { background: none; color: inherit; } [data-el="grid"] tbody tr > * { background: var(--bg) !important; }']], ['state / work-table / menu open'], undefined, ['rest']],
  ['no mark of the focus on a button of a row', ['work-table'], [['theme.css', null, '[data-el="grid"] button:focus-visible { outline: none; }']], ['focus / work-table / dense, all fits, focus', 'focus / work-table / dense, focus', 'focus / work-table / focus'], undefined, ['rest', 'dense', 'dense, all fits']],
  ['a second column that never stays', ['work-table'], [['theme.css', null, '[data-el="grid"] tbody th { min-width: 60cqi; max-width: none; }']], ['fit / work-table / all fits'], undefined, ['rest']],
  ['the ticks, for a finger, and dense', ['pick-rows'], [], [], undefined, ['rest', 'dense', 'none ticked', 'dense, none ticked']],
  ['the ticks, for a finger, and dense: the other scenes', ['pick-rows'], [], [], undefined, ['not', 'rest', 'dense', 'none ticked', 'dense, none ticked']],
  ['the line for many, for a finger, and dense', ['act-on-many'], [], [], undefined, ['rest', 'dense', 'none ticked', 'dense, none ticked']],
  ['the line for many, for a finger, and dense: the other scenes', ['act-on-many'], [], [], undefined, ['not', 'rest', 'dense', 'none ticked', 'dense, none ticked']],
  ['a tick that looks as one that is off', ['pick-rows'], [['theme.css', null, '[data-el="grid"] [data-tick] > input:checked::before { background: none; } [data-el="grid"] [data-tick] > input:checked::after { display: none; } [data-el="grid"] tbody tr > * { background: var(--bg) !important; }']], ['state / pick-rows / on'], undefined, ['rest']],
  ['a tick that is too small', ['pick-rows'], [['theme.css', null, '[data-el="grid"] [data-tick] > input { width: 30px; height: 30px; }']], ['hit size / pick-rows', 'hit size / pick-rows / all fits', 'hit size / pick-rows / all of the list', 'hit size / pick-rows / none ticked'], undefined, ['rest']],
  ['the names go under the ticks with no ground', ['pick-rows'], [['theme.css', null, '[data-el="grid"] tbody th { background: none; }']], ['fit / pick-rows / scrolled'], undefined, ['rest']],
  ['a line for many that is higher with some ticked', ['act-on-many'], [['theme.css', null, '[data-part="act-on-many"]:not([data-bare]) { min-height: 60px; }']], ['fit / act-on-many / none ticked'], undefined, ['rest']],
  ['how many in weak letters', ['act-on-many'], [['theme.css', null, '[data-part="act-on-many"]:not([data-bare]) > [data-el="said"] { color: #777; }']], ['contrast / act-on-many / all of the list', 'contrast / act-on-many / as it opens', 'contrast / act-on-many / dense, all of the list'], undefined, ['rest', 'dense, all of the list']],
  ['no mark of the focus in the line for many', ['act-on-many'], [['theme.css', null, '[data-part="act-on-many"] button:focus-visible { outline: none; }']], ['focus / act-on-many / dense, all fits, focus', 'focus / act-on-many / dense, all of the list, focus', 'focus / act-on-many / dense, focus', 'focus / act-on-many / focus'], undefined, ['rest', 'dense', 'dense, all fits', 'dense, all of the list']],
  ['weak words of nothing here', ['nothing-here'], [['theme.css', null, '[data-part="nothing-here"] [data-el="text"] { color: #aaa; }']], ['contrast / nothing-here / as it opens']],
  ['the six kinds of a state', ['state'], [], []],
  ['two kinds of a state that only a colour tells apart', ['state'], [['theme.css', null, '[data-part="state"][data-kind="warning"]::before { background: var(--red); clip-path: circle(8px); } [data-part="state"][data-kind="info"]::before { background: var(--fg); clip-path: circle(8px); }']], ['state / state / warning']],
  ['a kind of a state with no sign', ['state'], [['theme.css', null, '[data-part="state"][data-kind="fault"]::before { display: none; }']], ['missing / state / fault']],
  ['a sign of a state that is too weak', ['state'], [['theme.css', null, '[data-part="state"]:not([data-kind])::before { background: var(--line); }']], ['contrast / state / neutral']],
  ['a state whose words break into letters in a narrow column', ['state'], [['theme.css', null, '[data-part="state"] { overflow-wrap: anywhere; }']], ['fit / state / narrow']],
  ['words of a state that are cut', ['state'], [['theme.css', null, '[data-part="state"] { width: 60px; overflow: hidden; white-space: nowrap; }']], ['fit / state / at 320, 360, 390, 1000, 1920 px', 'fit / state / dense']],
  ['the bar over a table and the facts of a record for a finger, and dense', ['table-bar', 'record-facts'], [], []],
  ['no mark of the focus on how many there are', ['table-bar'], [['theme.css', null, '[data-part="table-bar"] [data-el="count"]:focus-visible { outline: none; }']], ['focus / table-bar / dense, all fits, focus', 'focus / table-bar / dense, focus', 'focus / table-bar / focus']],
  ['a button for all filters that is too low', ['table-bar'], [['theme.css', null, '[data-part="table-bar"] [data-el="all-off"] { min-height: 30px; }']], ['hit size / table-bar', 'hit size / table-bar / all fits']],
  ['weak names of the facts', ['record-facts'], [['theme.css', null, '[data-part="record-facts"] [data-el="name"] { color: #aaa; }']], ['contrast / record-facts / as it opens']],
  ['a fact that is not there, and too weak', ['record-facts'], [['theme.css', null, '[data-part="record-facts"] [data-el="value"][data-none] { opacity: .4; }']], ['contrast / record-facts / as it opens']],
  ['a dialog and a panel for a finger, and dense', ['dialog', 'side-panel'], [], []],
  ['nothing behind a dialog', ['dialog'], [['theme.css', null, '[data-part="dialog"]::backdrop { background: none; }']], ['state / dialog / backdrop']],
  ['a cross of a dialog that is too small', ['dialog'], [['theme.css', null, '[data-part="dialog"] [data-el="head"] > [data-el="close"] { width: 30px; }']], ['hit size / dialog / open']],
  ['weak words in a question alone', ['dialog'], [['theme.css', null, '[data-part="dialog"][role="alertdialog"] > [data-el="body"] { color: #999; }']], ['contrast / dialog / dense, question', 'contrast / dialog / question'], undefined, ['question', 'dense, question']],
  ['no mark of the focus on the filled button', ['dialog'], [['theme.css', null, '[data-part="dialog"] > [data-el="foot"] > [data-kind="main"]:focus-visible { outline: none; }']], ['focus / dialog / dense, open, focus', 'focus / dialog / focus'], undefined, ['open', 'dense, open']],
  ['no sign for which row the panel is open', ['side-panel'], [['theme.css', null, '[data-el="page"] > [data-el="opener"][aria-expanded="true"]:not(:active) { background: none; } [data-el="page"] > [data-el="opener"][aria-expanded="true"]::after { content: none; }']], ['state / side-panel / open']],
  ['a row that is too small', ['side-panel'], [['theme.css', null, '[data-el="page"] > [data-el="opener"] { min-height: 30px; }']], ['hit size / side-panel'], undefined, ['rest']],
  ['weak words beside the page alone', ['side-panel'], [['theme.css', null, '[data-part="side-panel"]:not(:modal) > [data-el="body"] { color: #999; }']], ['contrast / side-panel / beside the page', 'contrast / side-panel / dense, beside the page']],
  ['a list with a menu for each line, and a field with extras', ['right-click', 'field-extras'], [], []],
  ['no sign which line the menu is for', ['right-click'], [['theme.css', null, '[data-part="right-click"] [data-el="opener"][aria-expanded="true"] { background: none; color: var(--fg); } [data-part="right-click"] [data-el="thing"] { background: none; }']], ['state / right-click / menu open']],
  ['a button of a line that is too small', ['right-click'], [['theme.css', null, '[data-part="right-click"] [data-el="opener"] { width: 20px; height: 20px; }']], ['hit size / right-click', 'hit size / right-click / dense', 'state / right-click / dense']],
  ['a unit that is too weak', ['field-extras'], [['theme.css', null, '[data-part="field-extras"] > :is([data-el="before"], [data-el="after"]) { color: #aaa; }']], ['contrast / field-extras / as it opens']],
  ['an eye that looks the same when it is on', ['field-extras'], [['theme.css', null, '[data-part="field-extras"] > [data-el="show"][aria-pressed="true"]:not(:hover, :active) { background: none; } [data-part="field-extras"] > [data-el="show"]::after { display: none; }']], ['state / field-extras / shown']],
  ['a unit that lies on the value', ['field-extras'], [['theme.css', null, '[data-part="field-extras"] > :is([data-el="before"], [data-el="after"]) { width: 0; margin-inline-end: -30px; overflow: visible; }']], ['fit / field-extras / at 320, 360, 390, 1000, 1920 px', 'fit / field-extras / dense']],
  ['a first and a last day, and a slider with two ends', ['date-range', 'range-slider'], [], []],
  ['the days between the two look as all others', ['date-range'], [['theme.css', null, '[data-part="date-range"] [data-el="day"][data-is="in"] { background: none; }']], ['state / date-range / in between']],
  ['a day that is picked looks as all others', ['date-range'], [['theme.css', null, '[data-part="date-range"] [data-el="day"][data-is] { background: none; color: var(--fg); }']], ['first day', 'in between', 'last day', 'one day'].map(state => `state / date-range / ${state}`)],
  ['days that are too small', ['date-range'], [['theme.css', null, '[data-part="date-range"] > [data-el="box"] { --day: calc(22px + 8px * var(--a-dense)); }']], ['hit size / date-range / open']],
  ['a thumb that has the focus and does not show it', ['range-slider'], [['theme.css', null, '[data-part="range-slider"] input:focus-visible::-webkit-slider-thumb { outline: none; }']], ['focus / range-slider / dense, focus', 'focus / range-slider / focus']],
  ['a track that is too low for a finger', ['range-slider'], [['theme.css', null, '[data-part="range-slider"] > [data-el="track"], [data-part="range-slider"] > [data-el="track"] > input { height: 22px; }']], ['hit size / range-slider', 'hit size / range-slider / dense', 'state / range-slider / dense']],
  ['a value to edit, and an upload', ['edit-in-place', 'upload'], [], []],
  ['a save button whose tick is not seen', ['edit-in-place'], [['theme.css', null, '[data-part="edit-in-place"] [data-el="save"]::before { background: var(--fg); }']], ['contrast / edit-in-place / rest']],
  ['words to press that show no focus', ['edit-in-place'], [['theme.css', null, '[data-part="edit-in-place"] [data-el="show"]:focus-visible { outline: none; }']], ['focus / edit-in-place / dense, focus', 'focus / edit-in-place / focus']],
  ['a place for files that looks the same with a file over it', ['upload'], [['theme.css', null, '[data-part="upload"] [data-el="area"][data-over] { background: none; color: var(--fg); border-style: dashed; }']], ['state / upload / dragging over']],
  ['a place for files that shows no focus', ['upload'], [['theme.css', null, '[data-part="upload"] [data-el="area"]:has(> :focus-visible) { outline: none; }']], ['focus / upload / dense, focus', 'focus / upload / focus']],
  ['a button of a file that is too small', ['upload'], [['theme.css', null, '[data-part="upload"] [data-el="remove"] { width: 30px; height: 30px; }']], ['hit size / upload', 'hit size / upload / fills', 'hit size / upload / saves']],
  ['the head of a page', ['page-head'], [], [], undefined, ['rest', 'dense', 'dense, all fits']],
  ['the head of a page: the other scenes', ['page-head'], [], [], undefined, ['not', 'rest', 'dense', 'dense, all fits']],
  ['a form in steps', ['form-steps'], [], []],
  ['a name of a page that shows no focus', ['page-head'], [['theme.css', null, '[data-part="page-head"] [data-el="title"]:focus-visible { outline: none; }']], ['focus / page-head / dense, focus', 'focus / page-head / focus'], undefined, ['rest', 'dense']],
  ['a name of a page that shows no focus: dense, in the other scenes', ['page-head'], [['theme.css', null, '[data-part="page-head"] [data-el="title"]:focus-visible { outline: none; }']], ['focus / page-head / dense, all fits, focus', 'focus / page-head / dense, open, focus'], undefined, ['dense, all fits', 'dense, open']],
  ['an action in the box that is too low', ['page-head'], [['theme.css', null, '[data-part="page-head"] [data-el="fold"][popover] > [data-part="button"] { min-height: 20px; line-height: 1; padding-block: 0; }']], ['hit size / page-head / open', 'state / page-head / dense, open'], undefined, ['open', 'dense, open']],
  ['a step that is off and looks as one that is open', ['form-steps'], [['theme.css', null, '[data-part="form-steps"] [data-el="go"]:disabled { color: var(--fg); }']], ['state / form-steps / off']],
  ['steps that show no focus', ['form-steps'], [['theme.css', null, '[data-part="form-steps"] [data-el="go"]:focus-visible { outline: none; }']], ['focus / form-steps / dense, all fits, focus', 'focus / form-steps / dense, open, focus', 'focus / form-steps / focus']],
  ['a small question', ['small-question'], [], []],
  ['rows that open', ['open-rows'], [], [], undefined, ['rest', 'dense', 'all fits', 'dense, all fits']],
  ['rows that open: the other scenes', ['open-rows'], [], [], undefined, ['not', 'rest', 'dense', 'all fits', 'dense, all fits']],
  ['the act looks as the way back', ['small-question'], [['theme.css', null, '[data-part="small-question"] > [data-el="foot"] > [data-kind="danger"] { border-width: 0; border-inline-start: var(--hair) solid var(--line); } [data-part="small-question"] > [data-el="foot"] > [data-part="button"] { border-inline-start: var(--hair) solid var(--line); }']], ['state / small-question / open']],
  ['a line that moves the buttons when it comes', ['small-question'], [['theme.css', null, '[data-part="small-question"] > [data-el="said"] { min-height: 0; padding: 0 16px; }']], ['fit / small-question / on its way']],
  ['nobody sees that it was not done', ['small-question'], [['theme.css', null, '[data-part="small-question"] [data-el="failed"][data-el] { display: none; }']], ['state / small-question / failed']],
  ['buttons of a question that are too low', ['small-question'], [['theme.css', null, '[data-part="small-question"] > [data-el="foot"] > [data-part="button"] { min-height: 34px; height: 34px; }']], ['hit size / small-question / failed', 'hit size / small-question / on its way', 'hit size / small-question / open', 'state / small-question / dense, open']],
  ['an arrow of a row that is the same, open and closed', ['open-rows'], [['theme.css', null, '[data-el="grid"] [data-tick] > button::before { rotate: none !important; }']], ['state / open-rows / open'], undefined, ['rest']],
  ['an arrow of a row that shows no focus', ['open-rows'], [['theme.css', null, '[data-el="grid"] [data-tick] > button:focus-visible { outline: none; }']], ['focus / open-rows / dense, all fits, focus', 'focus / open-rows / dense, failed, focus', 'focus / open-rows / dense, focus', 'focus / open-rows / dense, on its way, focus', 'focus / open-rows / focus'], undefined, ['rest', 'dense', 'dense, all fits', 'dense, on its way', 'dense, failed']],
  ['an arrow of a row that is too small', ['open-rows'], [['theme.css', null, '[data-el="grid"] [data-tick] > button { width: 30px; height: 30px; }']], ['hit size / open-rows', 'hit size / open-rows / all fits', 'hit size / open-rows / failed', 'hit size / open-rows / on its way'], undefined, ['rest']],
  ['an arrow that is off looks as before', ['open-rows'], [['theme.css', null, '[data-el="grid"] [data-tick] > button:disabled { color: inherit; }']], ['state / open-rows / disabled'], undefined, ['rest']],
  ['nobody sees the wait below a row', ['open-rows'], [['theme.css', null, '[data-el="grid"] [data-more] [data-el="waiting"] { display: none; }']], ['state / open-rows / failed', 'state / open-rows / on its way'], undefined, ['on its way', 'failed']],
  ['own columns', ['own-columns'], [], []],
  ['cells to edit', ['cells-to-edit'], [], [], undefined, ['rest', 'dense']],
  ['cells to edit: the other scenes', ['cells-to-edit'], [], [], undefined, ['not', 'rest', 'dense']],
  ['a sign in the box of the columns that is too small', ['own-columns'], [['theme.css', null, '[data-part="own-columns"] [data-line] button { width: 36px; height: 36px; }']], ['hit size / own-columns / open']],
  ['a tick of a column that shows no focus', ['own-columns'], [['theme.css', null, '[data-part="own-columns"] [data-line] input:focus-visible { outline: none; }']], ['focus / own-columns / dense, open, focus', 'focus / own-columns / focus', 'focus / own-columns / on, focus']],
  ['a sign that can go no further looks as before', ['own-columns'], [['theme.css', null, '[data-part="own-columns"] [data-line] button[aria-disabled="true"] { color: inherit; }']], ['state / own-columns / off']],
  ['the names look as if they could go away', ['own-columns'], [['theme.css', null, '[data-part="own-columns"] [data-line] input:disabled { color: inherit; } [data-part="own-columns"] [data-line] input:disabled::before { border-style: solid; }']], ['state / own-columns / stays']],
  ['a bar of a head that is quiet under the mouse', ['own-columns'], [['theme.css', null, '[data-el="grid"] [data-bar]:hover:not(:active)::after { inset-block: calc(50% - 8px); width: var(--hair); }']], ['state / own-columns / hover']],
  ['a tick that nobody sees', ['own-columns'], [['theme.css', null, '[data-part="own-columns"] [data-line] input::before { border-color: var(--line); }']], ['contrast / own-columns / pressed', 'contrast / own-columns / rest']],
  ['a cell that shows no focus', ['cells-to-edit'], [['theme.css', null, '[data-part="cells-to-edit"] tbody :is(td, th):focus-visible { outline: none; }']], ['focus / cells-to-edit / dense, focus', 'focus / cells-to-edit / focus'], undefined, ['rest', 'dense']],
  ['a cell that shows no focus: dense, in the other scenes', ['cells-to-edit'], [['theme.css', null, '[data-part="cells-to-edit"] tbody :is(td, th):focus-visible { outline: none; }']], ['focus / cells-to-edit / dense, all fits, focus', 'focus / cells-to-edit / dense, editing, focus'], undefined, ['dense, all fits', 'dense, editing']],
  ['no sign in the head of a column in which one writes', ['cells-to-edit'], [['theme.css', null, '[data-el="grid"] thead [data-edits]::after, [data-el="grid"] thead [data-edits] > button::before { content: none; }']], ['state / cells-to-edit / rest'], undefined, []],
  ['the words show through the field', ['cells-to-edit'], [['theme.css', null, '[data-part="cells-to-edit"] tbody [data-field], [data-part="cells-to-edit"] tbody [data-field] > * { background: none; }']], ['state / cells-to-edit / editing'], undefined, []],
  ['nobody sees what is wrong in a cell', ['cells-to-edit'], [['theme.css', null, '[data-part="cells-to-edit"] > [data-el="error"] { display: none; }']], ['state / cells-to-edit / not valid'], undefined, []],
  ['a cell that is on its way looks as before', ['cells-to-edit'], [['theme.css', null, '[data-part="cells-to-edit"] tbody [aria-busy="true"] { color: inherit; background-image: none; }']], ['state / cells-to-edit / saving'], undefined, []],
  ['nobody sees that a cell was not saved', ['cells-to-edit'], [['theme.css', null, '[data-part="cells-to-edit"] > [data-el="outcome"] [data-el="failed"] { display: none; }']], ['state / cells-to-edit / failed'], undefined, []],
  ['a tree, and two panes', ['tree', 'two-panes'], [], []],
  ['a line of a tree that shows no focus', ['tree'], [['theme.css', null, '[data-part="tree"] [data-el="line"]:focus-visible { outline: none; }']], ['focus / tree / chosen, focus', 'focus / tree / dense, focus', 'focus / tree / focus']],
  ['the chosen one looks as all others', ['tree'], [['theme.css', null, '[data-part="tree"] [data-el="line"][aria-selected="true"] { background: none; } [data-part="tree"] [data-el="line"]::after { content: none; }']], ['state / tree / chosen', 'state / tree / holds the chosen']],
  ['an arrow that is the same, open and closed', ['tree'], [['theme.css', null, '[data-part="tree"] [data-el="line"] > [data-el="turn"]::before { rotate: none !important; }']], ['state / tree / open']],
  ['lines of a tree that are too low', ['tree'], [['theme.css', null, '[data-part="tree"] [data-el="line"], [data-part="tree"] [data-el="line"] > [data-el="turn"] { min-height: 22px; } [data-part="tree"] [data-el="line"] > [data-el="name"] { padding: 0 !important; line-height: 22px; }']], ['hit size / tree', 'hit size / tree / dense', 'state / tree / dense']],
  ['a bar that is too narrow for a finger', ['two-panes'], [['theme.css', null, '[data-part="two-panes"] > [data-el="bar"] { width: 24px; }']], ['hit size / two-panes', 'state / two-panes / dense']],
  ['a bar that shows no focus', ['two-panes'], [['theme.css', null, '[data-part="two-panes"] > [data-el="bar"]:focus-visible { outline: none; }']], ['focus / two-panes / dense, focus', 'focus / two-panes / focus']],
  ['a bar that does not move and looks as one that does', ['two-panes'], [['theme.css', null, '[data-part="two-panes"] > [data-el="bar"][aria-disabled="true"]::after { content: ""; }']], ['state / two-panes / off']],
  ['a huge table, and a list to select', ['huge-table', 'list-to-select'], [], []],
  ['a row that is on its way looks empty', ['huge-table'], [['theme.css', null, '[data-el="grid"] tbody [aria-busy="true"] > * { background-image: none !important; }']], ['state / huge-table / on its way']],
  ['a row that is on its way is higher than the others', ['huge-table'], [['theme.css', null, '[data-el="grid"] tbody [aria-busy="true"] > * { height: 60px !important; }']], ['fit / huge-table / on its way']],
  ['weak words for which rows one sees', ['huge-table'], [['theme.css', null, '[data-part="huge-table"] [data-el="place"] { color: #999; }']], ['contrast / huge-table / as it opens']],
  ['the chosen row looks as all others', ['list-to-select'], [['theme.css', null, '[data-part="list-to-select"] > [data-el="item"][aria-selected="true"] { background: none; } [data-part="list-to-select"] > [data-el="item"]::before { content: none; } [data-part="list-to-select"] > [data-el="item"] > [data-el="name"] { font-weight: 400; } [data-part="list-to-select"] > [data-el="item"][aria-selected="true"]:not(:hover, :active) > :is([data-el="end"], [data-el="about"]) { color: var(--mut); }']], ['state / list-to-select / chosen']],
  ['a row to select that shows no focus', ['list-to-select'], [['theme.css', null, '[data-part="list-to-select"] > [data-el="item"]:focus-visible { outline: none; }']], ['focus / list-to-select / chosen, focus', 'focus / list-to-select / dense, focus', 'focus / list-to-select / focus']],
  ['a row to select that is off and looks as the others', ['list-to-select'], [['theme.css', null, '[data-part="list-to-select"] > [data-el="item"][aria-disabled="true"] > [data-el="name"] { color: inherit; }']], ['state / list-to-select / off']],
  ['rows to select that are too low', ['list-to-select'], [['theme.css', null, '[data-part="list-to-select"] > [data-el="item"] { height: 40px; min-height: 0; padding-block: 0; line-height: 1; }']], ['hit size / list-to-select', 'state / list-to-select / dense']],
  ['a list to put in order, and a count', ['move-by-hand', 'count'], [], []],
  ['a row in the hand that looks as the others', ['move-by-hand'], [['theme.css', null, '[data-part="move-by-hand"] [data-el="row"][data-held] { background: var(--bg); color: var(--fg); }']], ['contrast / move-by-hand / hover', 'state / move-by-hand / held', 'state / move-by-hand / pressed']],
  ['a handle that is too narrow for a finger', ['move-by-hand'], [['theme.css', null, '[data-part="move-by-hand"] [data-el="handle"] { width: 30px; }']], ['hit size / move-by-hand', 'hit size / move-by-hand / held']],
  ['a handle that shows no focus', ['move-by-hand'], [['theme.css', null, '[data-part="move-by-hand"] [data-el="handle"]:focus-visible { outline: none; }']], ['focus / move-by-hand / dense, focus', 'focus / move-by-hand / dense, held, focus', 'focus / move-by-hand / focus']],
  ['a handle that is off and looks as the others', ['move-by-hand'], [['theme.css', null, '[data-part="move-by-hand"] [data-el="handle"][aria-disabled="true"] { color: inherit; }']], ['state / move-by-hand / off']],
  ['the button up at the top looks as one that works', ['move-by-hand'], [['theme.css', null, '[data-part="move-by-hand"] :is([data-el="up"], [data-el="down"])[aria-disabled="true"] { color: inherit; }']], ['state / move-by-hand / first', 'state / move-by-hand / last']],
  ['a quiet count that looks as a new one', ['count'], [['theme.css', null, '[data-part="count"][data-quiet] { background: var(--fg); color: var(--bg); border: 0; line-height: 20px; }']], ['state / count / quiet']],
  ['a point that is too weak', ['count'], [['theme.css', null, '[data-part="count"]:not(:has(> [data-el="number"])) { background: var(--line); }']], ['contrast / count / point']],
  ['a person, and words that are cut', ['person', 'cut-words'], [], []],
  ['letters that nobody can read', ['person'], [['theme.css', null, '[data-part="person"] [data-el="face"] { color: var(--mut); }']], ['contrast / person / as it opens']],
  ['large letters that nobody can read', ['person'], [['theme.css', null, '[data-part="person"][data-large] [data-el="letters"] { color: #555; }']], ['contrast / person / large']],
  ['nobody looks as somebody', ['person'], [['theme.css', null, '[data-part="person"][data-nobody] > [data-el="face"] { background: var(--fg); } [data-part="person"][data-nobody] > [data-el="face"]::before { content: none; }']], ['state / person / nobody']],
  ['a rest that shows no focus', ['person'], [['theme.css', null, '[data-el="group"]:has([data-part="person"]) [data-el="rest"]:focus-visible { outline: none; }']], ['focus / person / dense, focus', 'focus / person / focus']],
  ['a rest that is too small for a finger', ['person'], [['theme.css', null, '[data-el="group"]:has([data-part="person"]) [data-el="rest"] { height: 30px; }']], ['hit size / person', 'state / person / dense']],
  ['large letters that do not fit in the face', ['person'], [['theme.css', null, '[data-part="person"][data-large] [data-el="letters"] { font-size: 80px; }']], ['fit / person / large, at 320, 360, 390, 1000, 1920 px']],
  ['words that a look does not cut', ['cut-words'], [['theme.css', null, '[data-part="cut-words"] [data-el="words"] { display: block !important; }']], ['fit / cut-words / at 320 px', 'fit / cut-words / at 320, 360 px', 'state / cut-words / cut']],
  ['no button for the rest of the words', ['cut-words'], [['theme.css', null, '[data-part="cut-words"] [data-el="all"] { visibility: hidden; }']], ['contrast / cut-words / rest', 'focus / cut-words / dense, focus', 'focus / cut-words / focus', 'state / cut-words / cut', 'state / cut-words / hover', 'state / cut-words / pressed']],
  ['both words of the button', ['cut-words'], [['theme.css', null, '[data-part="cut-words"] [data-el="all"] [hidden] { display: inline !important; }']], ['fit / cut-words / open, at 320 px', 'state / cut-words / hidden', 'state / cut-words / open']],
  ['open, the words are still cut', ['cut-words'], [['theme.css', null, '[data-part="cut-words"] [data-el="words"] { max-height: 45px; overflow: hidden; }']], ['contrast / cut-words / open', 'fit / cut-words / open, at 320, 360 px', 'fit / cut-words / open, at 320, 360, 390, 1000 px', 'fit / cut-words / open, at 320, 360, 390, 1000, 1920 px']],
  ['several notes, and grey forms', ['several-notes', 'grey-forms'], [], []],
  ['the newest note looks as the others', ['several-notes'], [['theme.css', null, '[data-part="several-notes"] [data-el="note"]:first-child::before { content: none; }']], ['state / several-notes / newest']],
  ['weak words of a note', ['several-notes'], [['theme.css', null, '[data-part="several-notes"] [data-el="note"] > [data-el="text"] { color: var(--line); }']], ['contrast / several-notes / open']],
  ['notes over the foot of the page', ['several-notes'], [['theme.css', null, '[data-part="several-notes"] > [data-el="box"] { bottom: 0; }']], ['fit / several-notes / all open', 'fit / several-notes / open']],
  ['an Undo that is too small for a finger', ['several-notes'], [['theme.css', null, '[data-part="several-notes"] [data-el="action"] { align-self: center; height: 24px; min-height: 0; }']], ['hit size / several-notes / all open', 'hit size / several-notes / open']],
  ['an Undo that shows no focus', ['several-notes'], [['theme.css', null, '[data-part="several-notes"] [data-el="action"]:focus-visible { outline: none; }']], ['focus / several-notes / dense, open, focus', 'focus / several-notes / focus']],
  ['the cross stands before the Undo', ['several-notes'], [['theme.css', null, '[data-part="several-notes"] [data-el="note"] > [data-el="close"] { order: -1; }']], ['order / several-notes / open, at 320, 360, 390, 1000, 1920 px']],
  ['nobody sees the grey', ['grey-forms'], [['theme.css', null, '[data-part="grey-forms"] [data-el="line"], [data-part="grey-forms"] [data-el="block"] { background: none; }']], ['state / grey-forms / at work']],
  ['grey forms that move for a person who asked for less', ['grey-forms'], [['theme.css', null, '[data-part="grey-forms"] [data-el="forms"]::before { animation: a-along 2.4s steps(8, jump-none) infinite !important; }']], ['motion / grey-forms / rest']],
  ['nothing says that they did not come', ['grey-forms'], [['theme.css', null, ':is([data-part="progress"], [data-part="waiting"], [data-part="grey-forms"]) > [data-el="said"] > [data-el="failed"] { display: none; }']], ['state / grey-forms / failed']],
  ['a table in levels', ['table-in-levels'], [], []],
  ['filter rules', ['filter-rules'], [], []],
  ['a row that opens has no sign that it is open', ['table-in-levels'], [['theme.css', null, '[data-part="table-in-levels"] [aria-expanded] > :first-child:is(:dir(ltr), :dir(rtl))::after { rotate: 0deg; }']], ['state / table-in-levels / open']],
  ['a row that shows no focus', ['table-in-levels'], [['theme.css', null, '[data-part="table-in-levels"] tbody tr:focus-visible > *, [data-part="table-in-levels"] tbody tr:focus-visible > :first-child { box-shadow: none; }']], ['focus / table-in-levels / dense, focus', 'focus / table-in-levels / focus']],
  ['weak heads of a table in levels', ['table-in-levels'], [['theme.css', null, '[data-part="table-in-levels"] thead th { color: var(--line); }']], ['contrast / table-in-levels / as it opens']],
  ['nobody sees that the rows did not come', ['table-in-levels'], [['theme.css', null, '[data-part="table-in-levels"] [data-el="fault"] { display: none; }']], ['state / table-in-levels / failed']],
  ['a field of a rule that shows no focus', ['filter-rules'], [['theme.css', null, '[data-part="filter-rules"] :is([data-el="what"], [data-el="test"], [data-el="value"]):focus-visible { outline: none; border-color: transparent transparent var(--fg); }']], ['focus / filter-rules / dense, focus', 'focus / filter-rules / dense, no value, focus', 'focus / filter-rules / focus']],
  ['a cross of a rule that is too small', ['filter-rules'], [['theme.css', null, '[data-part="filter-rules"] [data-el="remove"] { width: 30px; min-width: 0; }']], ['hit size / filter-rules', 'hit size / filter-rules / no value']],
  ['weak words between the rules', ['filter-rules'], [['theme.css', null, '[data-part="filter-rules"] [data-el="and"] { color: var(--line); }']], ['contrast / filter-rules / as it opens']],
  ['the word that is hidden shows', ['filter-rules'], [['theme.css', null, '[data-part="filter-rules"] [data-el="rule"] > [hidden] { display: block !important; }']], ['fit / filter-rules / at 320, 360, 390, 1000, 1920 px', 'fit / filter-rules / dense', 'fit / filter-rules / dense, no value', 'fit / filter-rules / no value', 'state / filter-rules / hidden', 'state / filter-rules / no value']],
  ['comments', ['comments'], [], [], undefined, ['rest']],
  ['comments: the other scenes', ['comments'], [], [], undefined, ['not', 'rest']],
  ['a large picture', ['large-picture'], [], []],
  ['weak words of who can read a comment', ['comments'], [['theme.css', null, '[data-part="comments"] [data-el="only"] { color: var(--line); }']], ['contrast / comments / as it opens'], undefined, ['rest']],
  ['a field for an answer that shows no focus', ['comments'], [['theme.css', null, '[data-part="comments"] [data-el="field"]:focus-visible { outline: none; border-color: transparent transparent var(--fg); }']], ['focus / comments / dense, answering, focus', 'focus / comments / dense, focus', 'focus / comments / focus'], undefined, ['rest', 'dense', 'dense, answering']],
  ['nobody sees that it did not go out', ['comments'], [['theme.css', null, '[data-part="comments"] [data-el="write"] [data-el="failed"] { display: none; }']], ['state / comments / failed'], undefined, ['rest']],
  ['the new comment looks as the others', ['comments'], [['theme.css', null, '[data-part="comments"] [data-new] [data-el="when"]::before { display: none; }']], ['state / comments / new'], undefined, ['rest']],
  ['the piece in the map is too weak', ['large-picture'], [['theme.css', null, '[data-part="large-picture"] [data-el="seen"] { border-color: var(--line); }']], ['contrast / large-picture / near']],
  ['nobody sees that the large file did not come', ['large-picture'], [['theme.css', null, '[data-part="large-picture"] [data-el="failed"] { display: none; }']], ['state / large-picture / failed']],
  ['a button at the picture that is too small', ['large-picture'], [['theme.css', null, '[data-part="large-picture"] [data-el="turn"] { width: 30px; min-width: 0; }']], ['hit size / large-picture / failed', 'hit size / large-picture / on its way', 'hit size / large-picture / open', 'hit size / large-picture / turned']],
  ['a machine mark', ['machine-mark'], [], []],
  ['old notes', ['old-notes'], [], []],
  ['a machine mark that shows no focus', ['machine-mark'], [['theme.css', null, '[data-part="machine-mark"] > [data-el="opener"]:focus-visible { outline: none; }']], ['focus / machine-mark / dense, focus', 'focus / machine-mark / focus']],
  ['a machine mark that does not say that its box is open', ['machine-mark'], [['theme.css', null, '[data-part="machine-mark"] > [data-el="opener"][aria-expanded="true"]:not(:active) { background: none; color: var(--fg); text-decoration-color: currentColor; }']], ['state / machine-mark / open']],
  ['a new old note is told by its colour alone', ['old-notes'], [['theme.css', null, '[data-part="old-notes"] [data-el="fresh"] { display: none; } [data-part="old-notes"] [data-el="note"]:not([data-new]) { color: color-mix(in srgb, var(--fg) 99%, var(--red)); }']], ['state / old-notes / seen']],
  ['weak words of an old note', ['old-notes'], [['theme.css', null, '[data-part="old-notes"] [data-el="about"] { color: var(--line); }']], ['contrast / old-notes / open']],
  ['nobody reads that there are no old notes', ['old-notes'], [['theme.css', null, '[data-part="old-notes"] [data-el="none"] { display: none; }']], ['state / old-notes / nothing yet']],
  ['a text editor', ['text-editor'], [], []],
  ['text editor: a tool that is on looks as the others', ['text-editor'], [['theme.css', null, '[data-part="text-editor"] [data-el="tool"][aria-pressed="true"]:not(:active, :hover) { --fill: transparent !important; } [data-part="text-editor"] [data-el="tool"][aria-pressed="true"]::after { display: none; }']], ['state / text-editor / on']],
  ['text editor: nobody reads that a picture was left out', ['text-editor'], [['theme.css', null, '[data-part="text-editor"] > [data-el="lost"]:not([hidden]) { display: none; }']], ['state / text-editor / picture left out']],
  ['text editor: nobody reads that the address is none', ['text-editor'], [['theme.css', null, '[data-part="text-editor"] [data-el="refused"]:not([hidden]) { display: none; }']], ['state / text-editor / refused']],
  ['text editor: no focus mark round the text', ['text-editor'], [['theme.css', null, '[data-part="text-editor"] > [data-el="area"]:focus-visible { outline: none; }']], ['focus / text-editor / dense, focus', 'focus / text-editor / focus']],
  ['a QR code', ['qr-code'], [], []],
  ['QR code: light squares on a dark ground', ['qr-code'], [['theme.css', null, ':root { --a-code: var(--a-ground); --a-code-ground: var(--a-ink); }']], ['contrast / qr-code / rest']],
  ['QR code: nothing says that it is old', ['qr-code'], [['theme.css', null, '[data-part="qr-code"] [data-el="old"] { display: none; }']], ['state / qr-code / old']],
  ['QR code: the button for a new one is too small for a finger', ['qr-code'], [['theme.css', null, '[data-part="qr-code"] [data-el="again"] { min-height: 30px; }']], ['hit size / qr-code / old']],
  ['QR code: a hidden link shows', ['qr-code'], [['theme.css', null, '[data-part="qr-code"] [data-el="link"][hidden] { display: inline-flex !important; }']], ['state / qr-code / waits', 'state / qr-code / old', 'state / qr-code / read']],
  ['a plan with bars', ['plan'], [], []],
  ['plan: one that is late looks as one that waits', ['plan'], [['theme.css', null, '[data-part="plan"] [data-el="bar"][data-is="late"] [data-el="way"]::before { border-width: 1px; --ink: var(--a-ink); --fill: var(--a-ground); }']], ['state / plan / rest']],
  ['plan: bars as weak as the lines', ['plan'], [['theme.css', null, '[data-part="plan"] [data-el="way"]::before { --ink: var(--line); }']], ['contrast / plan / a point in time', 'contrast / plan / rest', 'state / plan / a point in time']],
  ['plan: the one in the hand looks as the others', ['plan'], [['theme.css', null, '[data-part="plan"] [data-el="bar"][data-held] { --row: transparent; background: none; color: inherit; --a-focus: var(--red); } [data-part="plan"] [data-el="bar"][data-held] [data-el="way"]::before { --ink: var(--fg); --fill: var(--bg); } [data-part="plan"] [data-el="bar"][data-held] [data-el="way"]::after { background: var(--lines); }']], ['state / plan / held']],
  ['plan: nobody reads that there is no work', ['plan'], [['theme.css', null, '[data-part="plan"] > [data-el="none"] { display: none; }']], ['state / plan / no work']],
  ['plan: no focus mark on a bar', ['plan'], [['theme.css', null, '[data-part="plan"] [data-el="bar"]:focus-visible { outline: none; }']], ['focus / plan / dense, focus', 'focus / plan / dense, held, focus', 'focus / plan / focus']],
  ['a chart', ['chart'], [], []],
  ['chart: a dashed line that looks as the first', ['chart'], [['theme.css', null, '[data-part="chart"] svg [data-line] { --ink: var(--a-ink); } [data-part="chart"] svg [data-el="line"][data-line] { stroke-width: 2px; stroke-dasharray: none; } [data-part="chart"] svg [data-el="point"] { opacity: 0; }']], ['contrast / chart / rest', 'state / chart / rest']],
  ['chart: bars that differ by colour alone', ['chart'], [['theme.css', null, '[data-part="chart"] svg [data-el="bar"] { fill: var(--ink); } [data-part="chart"] svg :is([data-el="hatch"], [data-el="dots"]) { stroke: none; }']], ['state / chart / rest']],
  ['chart: points that differ by colour alone', ['chart'], [['theme.css', null, '[data-part="chart"][data-kind="points"] svg > [data-el="point"]:not([data-main]) { d: path("M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z"); fill: var(--ink); }']], ['state / chart / rest']],
  ['chart: lines as weak as the grid', ['chart'], [['theme.css', null, '[data-part="chart"] svg [data-line]:not([data-main]) { --ink: var(--line); }']], ['contrast / chart / rest', 'state / chart / rest'], undefined, ['rest']],
  ['chart: a foot that is not 0 looks as 0', ['chart'], [['theme.css', null, '[data-part="chart"] svg [data-broken] { stroke-dasharray: none; stroke-width: 1px; }']], ['state / chart / scale not from 0'], undefined, ['rest']],
  ['chart: no focus mark on the plot', ['chart'], [['theme.css', null, '[data-part="chart"] [data-el="hand"]:focus-visible { outline: none; } [data-part="chart"] svg [data-el="cross"] { opacity: 0; }']], ['focus / chart / dense, focus', 'focus / chart / focus', 'state / chart / a row is read']],
  ['chart: weak words at the axis', ['chart'], [['theme.css', null, '[data-part="chart"] [data-el="tick"] { color: var(--line); }']], ['contrast / chart / as it opens', 'contrast / chart / points along a scale', 'contrast / chart / rows with no place', 'contrast / chart / scale not from 0']],
  // step AR-23.2
  ['a file preview, and an upload that is filled and saves', ['file-preview', 'upload'], [], []],
  ['file preview: broken looks as no picture', ['file-preview'], [['theme.css', null, '[data-part="file-preview"][data-is="broken"] [data-el="kind"] { clip-path: polygon(0 0, 68% 0, 100% 26%, 100% 100%, 0 100%); } [data-part="file-preview"] [data-el="broken"] { visibility: hidden; }']], ['state / file-preview / broken']],
  ['file preview: nobody sees the focus round the tile', ['file-preview'], [['theme.css', null, '[data-part="file-preview"] [data-el="name"]:focus-visible::after { outline: none; }']], ['focus / file-preview / dense, focus', 'focus / file-preview / focus']],
  ['upload: more air at the end of the file that fills the place', ['upload'], [['theme.css', null, '[data-part="upload"] [data-el="area"] [data-el="view"] { margin-inline-end: 20px; }']], ['state / upload / fills']],
  ['upload: a file over the full place changes nothing', ['upload'], [['theme.css', null, '[data-part="upload"] [data-el="area"]:has(> [data-el="rows"]:not([hidden]))[data-over] { background: none; box-shadow: none; }']], ['state / upload / dragging over', 'state / upload / one fills the place, dragging over']],
  // step AR-23.1
  ['doors, and compare', ['doors', 'compare'], [], []],
  ['doors: strips that are too narrow for a finger', ['doors'], [['theme.css', null, '[data-part="doors"] { --door-strip: 30px; }']], ['hit size / doors']],
  ['doors: a strip shows no focus', ['doors'], [['theme.css', null, '[data-part="doors"] [data-el="name"]:focus-visible { outline: none; }']], ['focus / doors / dense, focus', 'focus / doors / focus']],
  ['doors: weak names on the strips', ['doors'], [['theme.css', null, '[data-part="doors"] [data-el="name"][aria-expanded="false"] { color: var(--line); }']], ['contrast / doors / as it opens', 'contrast / doors / pressed']],
  ['compare: a line that one sees on dark pictures alone', ['compare'], [['theme.css', null, '[data-part="compare"] > [data-el="stage"]::before { background: #fff; }']], ['contrast / compare / near']],
  ['compare: nobody sees that the line has the focus', ['compare'], [['theme.css', null, '[data-part="compare"] > [data-el="stage"]::after { outline: none !important; box-shadow: none !important; }']], ['focus / compare / dense, focus', 'focus / compare / focus']],
  ['compare: the name that is shown whole looks as the other', ['compare'], [['theme.css', null, '[data-part="compare"] [data-part="button"][aria-pressed="true"] { --fill: transparent; --on-fill: var(--a-ink); }']], ['focus / compare / on, focus', 'state / compare / on']],
  // step AR-23.3
  ['a stage', ['stage'], [], []],
  ['stage: nobody sees which piece one sees', ['stage'], [['theme.css', null, '[data-part="stage"] > [data-el="seen"]::before { background: var(--line); }']], ['contrast / stage / near']],
  ['stage: no focus mark round the place', ['stage'], [['theme.css', null, '[data-part="stage"] > [data-el="view"]:focus-visible { outline: none; }']], ['focus / stage / dense, focus', 'focus / stage / focus']],
  ['stage: a button at its end looks as the others', ['stage'], [['theme.css', null, '[data-part="stage"] > [data-el="foot"] [data-part="button"][aria-disabled="true"] { --on-fill: var(--a-ink); border-color: var(--a-edge); }']], ['state / stage / at an end']],
  ['stage: buttons that are too small for a finger', ['stage'], [['theme.css', null, '[data-part="stage"] > [data-el="foot"] [data-part="button"][data-sign] { width: 30px; min-width: 0; }']], ['hit size / stage']],
  // step AR-23.5
  ['a page strip', ['page-strip'], [], []],
  ['a signature', ['signature'], [], []],
  ['page strip: a ticked page is told by its colour alone', ['page-strip'], [['theme.css', null, '[data-part="page-strip"] [data-el="tick"]:checked { box-shadow: none; } [data-part="page-strip"] [data-el="tick"]:checked::before { background: var(--a-over); border-color: var(--a-mark-edge); } [data-part="page-strip"] [data-el="tick"]:checked::after { background: none; }']], ['state / page-strip / on'], undefined, ['rest']],
  ['page strip: nobody sees where the pages go', ['page-strip'], [['theme.css', null, '[data-part="page-strip"] [data-drop]::before { background: var(--a-soft); }']], ['contrast / page-strip / between'], undefined, ['rest']],
  ['page strip: tools that are too small for a finger', ['page-strip'], [['theme.css', null, '[data-part="page-strip"] [data-el="bar"] [data-part="button"][data-sign] { width: 30px; min-width: 0; }']], ['hit size / page-strip'], undefined, ['rest']],
  ['signature: no focus mark on a way', ['signature'], [['theme.css', null, '[data-part="signature"] [data-el="way"]:focus-visible { outline: none; }']], ['focus / signature / chosen, focus', 'focus / signature / dense, focus', 'focus / signature / dense, typed, focus', 'focus / signature / focus']],
  ['signature: nobody sees which way is chosen', ['signature'], [['theme.css', null, '[data-part="signature"] [data-el="ways"] > label:has(> :checked) { background: none; color: inherit; }']], ['state / signature / chosen'], undefined, ['rest']],
  ['a picture row', ['picture-row'], [], []],
  ['picture row: a button at its end looks as the other', ['picture-row'], [['theme.css', null, '[data-part="picture-row"] > [data-el="foot"] > [data-part="button"][aria-disabled="true"] { --on-fill: var(--a-ink); border-color: var(--a-edge); }']], ['state / picture-row / at an end']],
  ['picture row: no focus mark on a picture', ['picture-row'], [['theme.css', null, '[data-part="picture-row"] [data-el="link"]:focus-visible { outline: none; }']], ['focus / picture-row / dense, focus', 'focus / picture-row / focus']],
  ['picture row: weak words under a picture', ['picture-row'], [['theme.css', null, '[data-part="picture-row"] [data-el="more"] { color: var(--line); }']], ['contrast / picture-row / as it opens']],
  ['picture row: buttons that are too small for a finger', ['picture-row'], [['theme.css', null, '[data-part="picture-row"] > [data-el="foot"] > [data-part="button"] { width: 30px; min-width: 0; }']], ['hit size / picture-row']],
  ['picture row: the piece in view is as weak as the rest of the line', ['picture-row'], [['theme.css', null, '[data-part="picture-row"] [data-el="line"]::before { background: var(--line); }']], ['contrast / picture-row / rest']],
  ['picture row: a picture that is cut at the side', ['picture-row'], [['theme.css', null, '[data-part="picture-row"] > [data-el="list"] { --many: 2.4; }']], ['fit / picture-row / at 1920 px', 'fit / picture-row / at 320, 360, 390, 1000 px', 'fit / picture-row / dense']],
  ['a name with @, and a foot bar', ['at-name', 'foot-bar'], [], []],
  ['at name: the marked name looks as the others', ['at-name'], [['theme.css', null, '[data-part="at-name"] [data-el="option"][data-now]:not(:active, :hover) { background: none; } [data-part="at-name"] [data-el="option"][data-now]::before { display: none; } [data-part="at-name"] [data-el="option"]:not(:active, :hover) > [data-el="more"] { color: var(--a-quiet) !important; }']], ['state / at-name / marked']],
  ['at name: nothing says that nobody was found', ['at-name'], [['theme.css', null, '[data-part="at-name"] [data-el="none"] { display: none; }']], ['state / at-name / none found']],
  ['at name: weak words beside a name', ['at-name'], [['theme.css', null, '[data-part="at-name"] [data-el="option"] > [data-el="more"] { color: var(--line) !important; }']], ['contrast / at-name / open', 'contrast / at-name / pressed']],
  ['at name: a name that is too low for a finger', ['at-name'], [['theme.css', null, '[data-part="at-name"] [data-el="option"] { min-height: 30px; }']], ['hit size / at-name / open', 'state / at-name / dense, open']],
  ['foot bar: the open place is told by its colour alone', ['foot-bar'], [['theme.css', null, '[data-part="foot-bar"] [data-el="link"][aria-current]:not(:active, :hover) { font-weight: var(--a-weight); color: color-mix(in srgb, var(--a-quiet) 97%, var(--red)); } [data-part="foot-bar"] [data-el="link"][aria-current]::before { display: none; } [data-part="foot-bar"] [data-el="link"][aria-current] svg { stroke-width: 1.2 !important; }']], ['state / foot-bar / current']],
  ['foot bar: no focus mark', ['foot-bar'], [['theme.css', null, '[data-part="foot-bar"] [data-el="link"]:focus-visible { outline: none; }']], ['focus / foot-bar / current, focus', 'focus / foot-bar / dense, focus', 'focus / foot-bar / focus']],
  ['foot bar: words that are cut', ['foot-bar'], [['theme.css', null, '[data-part="foot-bar"] [data-el="link"] > [data-el="words"] { width: 30px; overflow: hidden; white-space: nowrap; }']], ['fit / foot-bar / at 320, 360, 390, 1000, 1920 px', 'fit / foot-bar / dense']],
  ['a month, and a date', ['month', 'date'], [], []],
  ['a month: the picked day looks as the others', ['month'], [['theme.css', null, '[data-part="month"] [data-el="day"][data-is="picked"]:not(:active, :hover) { background: none; color: var(--fg); }']], ['state / month / picked']],
  ['a month: a day that is not free looks as a free one', ['month'], [['theme.css', null, '[data-part="month"] [data-el="day"][data-is="taken"] { color: var(--fg); text-decoration: none; }']], ['state / month / not free']],
  ['a month: today looks as each other day', ['month'], [['theme.css', null, '[data-part="month"] [data-el="day"][aria-current]::after { background: none; }']], ['state / month / today']],
  ['a month: days that are too small for a finger', ['month'], [['theme.css', null, '[data-part="month"] [data-el="day"] { height: 40px; }']], ['hit size / month']],
  ['a month: nobody sees which day has the focus', ['month'], [['theme.css', null, '[data-part="month"] [data-el="day"]:focus-visible { outline: none; box-shadow: none; }']], ['focus / month / dense, focus', 'focus / month / focus']],
  ['a date: the button does not say that its box is open', ['date'], [['theme.css', null, '[data-part="date"] > [data-el="opener"][aria-expanded="true"]:not(:active) { background: none; color: var(--fg); }']], ['state / date / open']],
  ['a date: nobody sees that its button has the focus', ['date'], [['theme.css', null, '[data-part="date"] > [data-el="opener"]:focus-visible { outline: none; }']], ['focus / date / dense, focus', 'focus / date / focus']],
  ['any colour, and stars', ['any-colour', 'stars'], [], []],
  ['any colour: no focus mark on the area', ['any-colour'], [['theme.css', null, '[data-part="any-colour"] [data-el="area"]:focus-visible { outline: 1px solid var(--fg); outline-offset: 0; }']], ['focus / any-colour / dense, open, focus', 'focus / any-colour / focus'], undefined, ['open', 'dense, open']],
  ['any colour: no colour looks as white', ['any-colour'], [['theme.css', null, '[data-part="any-colour"][data-none] > [data-el="opener"]::before { background: white; }']], ['state / any-colour / empty'], undefined, ['rest']],
  ['any colour: the button does not say that its box is open', ['any-colour'], [['theme.css', null, '[data-part="any-colour"] > [data-el="opener"][aria-expanded="true"]:not(:active) { background: var(--bg); color: var(--fg); } [data-part="any-colour"] > [data-el="opener"]::after { rotate: 0deg !important; }']], ['state / any-colour / open'], undefined, ['rest']],
  ['any colour: the ready one that is chosen looks as the others', ['any-colour'], [['theme.css', null, '[data-part="any-colour"] [data-el="option"][aria-checked="true"]:not(:active, :hover) { background: none; color: var(--fg); }']], ['state / any-colour / chosen']],
  ['stars: a full one is told by its colour alone', ['stars'], [['theme.css', null, '[data-part="stars"] [data-el="item"]:not(:active)::before { clip-path: var(--a-sign-star) !important; } [data-part="stars"] [data-el="item"]:is(:has(> :checked), :has(~ [data-el="item"] > :checked)):not(:active)::before { background: color-mix(in srgb, var(--fg) 92%, var(--red)); }']], ['state / stars / empty']],
  ['stars: too small for a finger', ['stars'], [['theme.css', null, '[data-part="stars"] [data-el="item"] { width: 32px; height: 32px; }']], ['hit size / stars']],
  ['stars: nobody sees which one has the focus', ['stars'], [['theme.css', null, '[data-part="stars"] [data-el="item"]:has(> :focus-visible) { outline: none; }']], ['focus / stars / chosen, focus', 'focus / stars / dense, focus', 'focus / stars / focus']],
  ['stars: weak words under them', ['stars'], [['theme.css', null, '[data-part="stars"] [data-el="says"] { color: var(--line); }']], ['contrast / stars / as it opens', 'contrast / stars / empty']],
  ['a floating button, and two lists', ['floating-button', 'two-lists'], [], []],
  ['a floating button that shows no focus', ['floating-button'], [['theme.css', null, '[data-part="floating-button"] > [data-part="button"]:focus-visible { outline: none; }']], ['focus / floating-button / dense, focus', 'focus / floating-button / focus']],
  ['a small floating button that is no square', ['floating-button'], [['theme.css', null, '[data-part="floating-button"][data-small] > [data-part="button"] { width: 70px; }']], ['state / floating-button / small']],
  ['the sign of a floating button is too weak', ['floating-button'], [['theme.css', null, '[data-part="floating-button"] > [data-part="button"]::before { background: color-mix(in srgb, var(--fg) 80%, var(--bg)); }']], ['contrast / floating-button / rest']],
  ['a ticked item looks as the others', ['two-lists'], [['theme.css', null, '[data-part="two-lists"] [data-el="item"][aria-selected="true"]:not(:hover, :active) { background: none; } [data-part="two-lists"] [data-el="item"][aria-selected="true"]::before { border: 1.5px solid var(--fg); background: none; -webkit-mask: none; mask: none; }']], ['state / two-lists / ticked'], undefined, ['rest']],
  ['what went over looks as the others', ['two-lists'], [['theme.css', null, '[data-part="two-lists"] [data-new]::after { display: none; }']], ['state / two-lists / new'], undefined, []],
  ['nobody reads that a list is empty', ['two-lists'], [['theme.css', null, '[data-part="two-lists"] [data-el="none"] { display: none; }']], ['state / two-lists / nothing in it'], undefined, []],
  ['an item that is too low for a finger', ['two-lists'], [['theme.css', null, '[data-part="two-lists"] [data-el="item"] { min-height: 32px; }']], ['hit size / two-lists', 'hit size / two-lists / new', 'hit size / two-lists / none found', 'hit size / two-lists / nothing in it'], undefined, []],
  ['a list of commands, and a tour', ['commands', 'tour'], [], []],
  ['the marked command is told by its colour alone', ['commands'], [['theme.css', null, '[data-part="commands"] [data-el="option"][data-now] { background: none; color: var(--red); } [data-part="commands"] [data-el="option"][data-now]::before { content: none; } [data-part="commands"] [data-el="option"][data-now] > [data-el="keys"] { color: var(--mut); }']], ['contrast / commands / counted', 'contrast / commands / marked', 'contrast / commands / open', 'state / commands / marked'], undefined, ['open', 'dense, open']],
  ['a command that is off looks as one that is on', ['commands'], [['theme.css', null, '[data-part="commands"] [data-el="option"][aria-disabled="true"] { color: var(--fg); }']], ['state / commands / off'], undefined, ['open']],
  ['commands that are too low for a finger', ['commands'], [['theme.css', null, '[data-part="commands"] [data-el="option"] { min-height: 32px; }']], ['hit size / commands / open'], undefined, ['open']],
  ['nobody sees that nothing was found', ['commands'], [['theme.css', null, '[data-part="commands"] > [data-el="said"] > [data-el="none"] { display: none; }']], ['state / commands / none found'], undefined, ['open']],
  ['the keys of a command are too weak', ['commands'], [['theme.css', null, '[data-part="commands"] [data-el="option"] > [data-el="keys"] { color: var(--line); }']], ['contrast / commands / counted', 'contrast / commands / open'], undefined, ['open']],
  ['the field of the commands shows no focus', ['commands'], [['theme.css', null, '[data-part="commands"] [data-el="input"]:focus-visible { outline: none; }']], ['focus / commands / dense, open, focus', 'focus / commands / focus'], undefined, ['open', 'dense, open']],
  ['no line round the thing of a step', ['tour'], [['theme.css', null, '[data-part="tour"][data-lit]::backdrop { background: color-mix(in srgb, var(--bg) 78%, transparent); }']], ['contrast / tour / a step about a thing', 'contrast / tour / the last step']],
  ['the veil lies over the thing too', ['tour'], [['theme.css', null, '[data-part="tour"][data-lit]::backdrop { clip-path: none; }']], ['state / tour / a step about a thing', 'state / tour / the last step']],
  ['the cross of a tour is too small', ['tour'], [['theme.css', null, '[data-part="tour"] > [data-el="head"] > [data-el="close"] { width: 30px; }']], ['hit size / tour / a step about a thing', 'hit size / tour / open', 'hit size / tour / the last step']],
  ['no mark of the focus on Next', ['tour'], [['theme.css', null, '[data-part="tour"] > [data-el="foot"] > [data-kind="main"]:focus-visible { outline: none; }']], ['focus / tour / dense, open, focus', 'focus / tour / focus']],
  ['a button group, and a time', ['button-group', 'time-field'], [], []],
  ['the buttons that wait look as before', ['button-group'], [['theme.css', null, '[data-part="button-group"] > [data-el="button"][data-waits] { opacity: 1; }']], ['state / button-group / the others wait']],
  ['words of a group that are cut', ['button-group'], [['theme.css', null, '[data-part="button-group"] > [data-el="button"] { width: 60px; white-space: nowrap; overflow: hidden; }']], ['fit / button-group / at 320, 360, 390, 1000, 1920 px', 'fit / button-group / dense']],
  ['a button of a group that shows no focus', ['button-group'], [['theme.css', null, '[data-part="button-group"] > [data-el="button"]:focus-visible { outline: none; }']], ['focus / button-group / dense, focus', 'focus / button-group / focus']],
  ['a button of a group that is too low for a finger', ['button-group'], [['theme.css', null, '[data-part="button-group"] > [data-el="button"] { min-height: 30px; padding-block: 2px; }']], ['hit size / button-group', 'state / button-group / dense']],
  ['the chosen time looks as all others', ['time-field'], [['theme.css', null, '[data-part="time-field"] [data-el="option"][aria-selected="true"] { background: none; color: var(--fg); } [data-part="time-field"] [data-el="option"][aria-selected="true"]::before { content: none; }']], ['state / time-field / chosen']],
  ['a taken time looks as a free one', ['time-field'], [['theme.css', null, '[data-part="time-field"] [data-el="option"][aria-disabled="true"] { color: var(--fg); text-decoration: none; }']], ['state / time-field / off']],
  ['times that are too low for a finger', ['time-field'], [['theme.css', null, '[data-part="time-field"] [data-el="option"] { min-height: 30px; }']], ['hit size / time-field / open', 'state / time-field / dense, open']],
  ['a clock that shows no focus', ['time-field'], [['theme.css', null, '[data-part="time-field"] > [data-el="opener"]:focus-visible { outline: none; }']], ['focus / time-field / dense, focus', 'focus / time-field / focus']],
  ['times that are too weak', ['time-field'], [['theme.css', null, '[data-part="time-field"] [data-el="option"]:not(:active) { color: var(--line); }']], ['contrast / time-field / chosen', 'contrast / time-field / chosen, hover', 'contrast / time-field / open']],
  ['a pick in levels, and a menu of products', ['pick-in-levels', 'product-menu'], [], []],
  ['the open branch looks as the others', ['pick-in-levels'], [['theme.css', null, '[data-part="pick-in-levels"] [data-el="option"][aria-expanded="true"]:not(:active) { background: none; color: var(--fg); }']], ['state / pick-in-levels / branch open']],
  ['the chosen end looks as the others', ['pick-in-levels'], [['theme.css', null, '[data-part="pick-in-levels"] [data-el="option"][aria-selected="true"]:not(:active) { background: none; color: var(--fg); } [data-part="pick-in-levels"] [data-el="option"][aria-selected="true"]::before { content: none; }']], ['state / pick-in-levels / chosen']],
  ['no sign that a branch holds the chosen one', ['pick-in-levels'], [['theme.css', null, '[data-part="pick-in-levels"] [data-el="option"][data-holds]::before { content: none !important; }']], ['state / pick-in-levels / holds the chosen']],
  ['one that cannot be taken looks as the others', ['pick-in-levels'], [['theme.css', null, '[data-part="pick-in-levels"] [data-el="option"][aria-disabled="true"] { color: var(--fg); }']], ['state / pick-in-levels / off']],
  ['options that are too low for a finger', ['pick-in-levels'], [['theme.css', null, '[data-part="pick-in-levels"] [data-el="option"] { min-height: 30px; padding-block: 2px; }']], ['hit size / pick-in-levels / one level', 'hit size / pick-in-levels / open']],
  ['nothing says that a level is on its way or did not come', ['pick-in-levels'], [['theme.css', null, '[data-part="pick-in-levels"] > [data-el="box"] [data-el="said"] > * { display: none; }']], ['state / pick-in-levels / did not come', 'state / pick-in-levels / on its way']],
  ['a way back that is too weak', ['pick-in-levels'], [['theme.css', null, '[data-part="pick-in-levels"] [data-el="back"] { color: var(--line); }']], ['contrast / pick-in-levels / open', 'contrast / pick-in-levels / pressed']],
  ['the product of now looks as the others', ['product-menu'], [['theme.css', null, '[data-part="product-menu"] [data-el="link"][aria-current]:not(:hover, :active) { background: none; } [data-part="product-menu"] [data-el="link"][aria-current]::after { content: none; } [data-part="product-menu"] [data-el="link"][aria-current] > [data-el="about"] { color: var(--mut); }']], ['contrast / product-menu / current, hover', 'state / product-menu / current']],
  ['the button of the products looks the same while they are open', ['product-menu'], [['theme.css', null, '[data-part="product-menu"] > [data-el="opener"][aria-expanded="true"]:not(:hover, :active) { background: none; color: var(--fg); } [data-part="product-menu"] > [data-el="opener"][aria-expanded="true"]::before { clip-path: path("M0 0h4v4H0zM7 0h4v4H7zM14 0h4v4h-4zM0 7h4v4H0zM7 7h4v4H7zM14 7h4v4h-4zM0 14h4v4H0zM7 14h4v4H7zM14 14h4v4h-4z"); }']], ['state / product-menu / open']],
  ['a product that shows no focus', ['product-menu'], [['theme.css', null, '[data-part="product-menu"] [data-el="link"]:focus-visible { outline: none; }']], ['focus / product-menu / current, focus', 'focus / product-menu / dense, open, focus', 'focus / product-menu / focus']],
  ['a message to close', ['message-to-close'], [], []],
  ['a strip over the app', ['app-message'], [], []],
  ['what went well with the sign of news', ['message-to-close'], [['theme.css', null, ':is([data-part="message-to-close"], [data-part="app-message"]) [data-el="message"][data-kind="success"]::after { clip-path: path(evenodd, "M8 0a8 8 0 1 0 0 16 8 8 0 1 0 0-16zM7 3h2v2H7zM7 6.5h2V13H7z"); }']], ['state / message-to-close / success']],
  ['a message with no sign', ['message-to-close', 'app-message'], [['theme.css', null, ':is([data-part="message-to-close"], [data-part="app-message"]) [data-el="message"]::after { content: none; }']], ['missing / app-message / fault', 'missing / app-message / information', 'missing / app-message / success', 'missing / app-message / warning', 'missing / message-to-close / fault', 'missing / message-to-close / information', 'missing / message-to-close / success', 'missing / message-to-close / warning'], undefined, []],
  ['a cross that is too small for a finger', ['message-to-close'], [['theme.css', null, ':is([data-part="message-to-close"], [data-part="app-message"]) [data-el="message"] [data-el="shut"] { width: 30px; }']], ['hit size / message-to-close', 'hit size / message-to-close / tried in vain']],
  ['a cross that shows no focus', ['message-to-close'], [['theme.css', null, ':is([data-part="message-to-close"], [data-part="app-message"]) [data-el="message"] [data-el="shut"]:focus-visible { outline: none; }']], ['focus / message-to-close / dense, focus', 'focus / message-to-close / focus']],
  ['a button that tries again and looks as before', ['message-to-close'], [['theme.css', null, ':is([data-part="message-to-close"], [data-part="app-message"]) [data-el="message"] [data-el="action"][aria-busy="true"] { background: none; }']], ['state / message-to-close / busy']],
  ['a strip whose words are too weak', ['app-message'], [['theme.css', null, '[data-part="app-message"] :is([data-el="text"], [data-el="again"]) { color: color-mix(in srgb, var(--ink) 40%, var(--under)); }']], ['contrast / app-message / as it opens', 'contrast / app-message / dense, information', 'contrast / app-message / dense, warning', 'contrast / app-message / information', 'contrast / app-message / warning', 'contrast / app-message / tried in vain']],
  ['a try in vain that says nothing', ['app-message'], [['theme.css', null, '[data-part="app-message"] [data-el="again"] { display: none; }']], ['state / app-message / tried in vain']],
  ['a message that shows both of its words', ['message-to-close'], [['theme.css', null, ':is([data-part="message-to-close"], [data-part="app-message"]) [data-el="message"] :is([data-el="text"], [data-el="again"]) { display: block !important; }']], ['fit / message-to-close / at 320 px', 'fit / message-to-close / tried in vain, at 320 px', 'state / message-to-close / hidden', 'state / message-to-close / tried in vain']],
  ['an error page', ['error-page'], [], []],
  ['a used space', ['used-space'], [], []],
  ['no right to see with the sign of not found', ['error-page'], [['theme.css', null, '[data-part="error-page"][data-kind="closed"] > [data-el="sign"] { --wall: var(--fg); margin-block: 0 24px; } [data-part="error-page"][data-kind="closed"] > [data-el="sign"]::after { top: 0; height: calc(100% - 4px); background: none; border: 3px solid var(--red); }']], ['state / error-page / no right']],
  ['an error page with no sign', ['error-page'], [['theme.css', null, '[data-part="error-page"] > [data-el="sign"] { background: none; } [data-part="error-page"] > [data-el="sign"]::before, [data-part="error-page"] > [data-el="sign"]::after { content: none; }']], ['missing / error-page / fault', 'missing / error-page / no right', 'missing / error-page / not found']],
  ['a second way on in a colour that is too weak', ['error-page'], [['theme.css', null, '[data-part="error-page"] [data-el="offer"] { color: #ddd; }']], ['contrast / error-page / as it opens']],
  ['the title shows no focus', ['error-page'], [['theme.css', null, '[data-part="error-page"] > [data-el="title"]:focus-visible { outline: none; }']], ['focus / error-page / dense, focus', 'focus / error-page / focus']],
  ['a try in vain that nobody sees', ['error-page'], [['theme.css', null, '[data-part="error-page"] [data-el="again"] { display: none; }']], ['state / error-page / tried in vain']],
  ['nearly full with no sign', ['used-space'], [['theme.css', null, '[data-part="used-space"] [data-el="near"]::before { content: none; }']], ['missing / used-space / nearly full']],
  ['small, and only its colour says how it stands', ['used-space'], [['theme.css', null, '[data-part="used-space"][data-small] > [data-el="value"]::after { content: none; } [data-part="used-space"][data-small] > [data-el="bar"] { --edge-of: transparent; --left: var(--line); --foot: var(--fg); -webkit-mask: none; mask: none; }']], ['state / used-space / nearly full, small', 'state / used-space / over the limit, small']],
  ['a bar that is as pale as its room', ['used-space'], [['theme.css', null, '[data-part="used-space"][data-is="good"] > [data-el="bar"] { --used: color-mix(in srgb, var(--fg) 35%, var(--bg)); }']], ['contrast / used-space / good', 'contrast / used-space / good, small']],
  ['a bar that does not grow', ['used-space'], [['theme.css', null, '[data-part="used-space"]:not([data-is="full"], [data-is="over"]) > [data-el="bar"] { --used: var(--left); }']], ['contrast / used-space / good', 'contrast / used-space / good, small']],
  ['not counted looks as empty words', ['used-space'], [['theme.css', null, '[data-part="used-space"][data-is="none"] > [data-el="value"] { color: var(--line); }']], ['contrast / used-space / as it opens', 'contrast / used-space / not known', 'contrast / used-space / not known, small']],
  ['weak digits of a count', ['count'], [['theme.css', null, '[data-part="count"] { background: var(--red); color: #000; } [data-part="count"] { color: var(--bg); }']], ['contrast / count / as it opens']],
  ['large numbers, and a history', ['large-number', 'history'], [], []],
  ['a bad trend that only its red tells from a good one', ['large-number'], [['theme.css', null, '[data-part="large-number"] [data-el="trend"][data-bad]::before { clip-path: path(evenodd, "M7 0 13 6 11.600 7.400 8 3.800V14H6V3.800L2.400 7.400 1 6z"); }']], ['state / large-number / down and bad', 'state / large-number / up and bad']],
  ['a trend with no sign', ['large-number'], [['theme.css', null, '[data-part="large-number"] [data-el="trend"][data-way="same"]::before { display: none; }']], ['missing / large-number / the same']],
  ['a sign of a trend that is too weak', ['large-number'], [['theme.css', null, '[data-part="large-number"] [data-el="trend"][data-way="down"]:not([data-bad])::before { background: var(--line); }']], ['contrast / large-number / down']],
  ['a number that is a link and shows no focus', ['large-number'], [['theme.css', null, 'a[data-part="large-number"]:focus-visible { outline: none; }']], ['focus / large-number / dense, focus', 'focus / large-number / focus']],
  ['weak words where there is no number', ['large-number'], [['theme.css', null, '[data-part="large-number"] [data-el="value"][data-none] { opacity: .4; }']], ['contrast / large-number / as it opens']],
  ['what went wrong has the mark of all others, in red', ['history'], [['theme.css', null, '[data-part="history"] [data-el="event"][data-kind="fault"] > [data-el="what"]::before { clip-path: circle(4px); }']], ['state / history / went wrong']],
  ['an event with no mark', ['history'], [['theme.css', null, '[data-part="history"] [data-el="event"][data-kind="work"] > [data-el="what"]::before { display: none; }']], ['missing / history / still going on']],
  ['an event that came and shows no focus', ['history'], [['theme.css', null, '[data-part="history"] [data-el="event"]:focus-visible::before { outline: none; }']], ['focus / history / dense, focus', 'focus / history / focus']],
  ['nobody sees that the earlier ones did not come', ['history'], [['theme.css', null, '[data-part="history"] > [data-el="said"] > [data-el="failed"] { display: none; }']], ['state / history / failed']],
  ['weak words for the ones that did not come', ['history'], [['theme.css', null, '[data-part="history"] > [data-el="said"] > [data-el="failed"] { color: #999; }']], ['contrast / history / failed']],
  ['tags in a field, for a finger and dense', ['tag-field'], [], []],
  ['a cross in the field that is too small', ['tag-field'], [['theme.css', null, '[data-part="tag-field"] [data-el="remove"] { width: 36px; }']], ['hit size / tag-field']],
  ['a field with tags whose wrong state is not seen', ['tag-field'], [['theme.css', null, '[data-part="tag-field"]:has(> [aria-invalid="true"]) { border-color: var(--fg); box-shadow: none; } [data-part="multiselect"] > [data-el="error"] { display: none; } [data-part="multiselect"] > [data-el="hint"] { display: block; }']], ['state / tag-field / not valid']],
  ['a number and a switch in a form', ['number-field', 'switch-field'], [], []],
  ['a button that looks the same at its end', ['number-field'], [['theme.css', null, '[data-part="number-field"] > button::before, [data-part="number-field"] > button::after { opacity: 1; }']], ['state / number-field / at an end']],
  ['a minus and a plus that are too small', ['number-field'], [['theme.css', null, '[data-part="number-field"] > button { width: 20px; }']], ['hit size / number-field', 'hit size / number-field / dense']],
  ['a switch that looks the same when it is on', ['switch-field'], [['theme.css', null, '[data-part="switch-field"] [data-el="input"]:checked::before { translate: none; rotate: none; background-position: 100% 0; }']], ['state / switch-field / on']],
  ['a switch whose wrong state is not seen', ['switch-field'], [['theme.css', null, '[data-part="switch-field"] [data-el="input"][aria-invalid="true"] { background: linear-gradient(var(--fg) 0 0) 50% / 100% 1px no-repeat; box-shadow: none; }']], ['state / switch-field / not valid']],
  ['a way and a wait, for a finger and dense', ['progress', 'waiting'], [], []],
  ['a bad end that looks like the work', ['progress'], [['theme.css', null, '[data-part="progress"][data-is] > [data-el="bar"]::-webkit-progress-value { background: var(--fg); }']], ['state / progress / failed']],
  ['no known end looks like a full bar', ['progress'], [['theme.css', null, '[data-part="progress"] > [data-el="bar"]:indeterminate { background: linear-gradient(90deg, var(--fg) 25%, transparent 0) !important; } [data-part="progress"][data-is] > [data-el="bar"] { --head: var(--fg); background: none; }']], ['state / progress / no known end']],
  ['nothing says a bad end', ['progress', 'waiting'], [['theme.css', null, ':is([data-part="progress"], [data-part="waiting"], [data-part="grey-forms"]) > [data-el="said"] > [data-el="failed"] { display: none; }']], ['state / progress / failed', 'state / waiting / failed']],
  ['the words for a good end are seen, and the list is there too', ['waiting'], [['theme.css', null, '[data-part="waiting"] > [data-el="said"] > [data-el="done"] { position: static !important; width: auto !important; height: auto !important; clip-path: none !important; }']], ['state / waiting / done']],
  ['weak words for a wait', ['waiting'], [['theme.css', null, '[data-part="waiting"] > [data-el="said"] { color: #aaa; }']], ['contrast / waiting / as it opens', 'contrast / waiting / failed']],
  ['a sign that moves for a person who asked for less', ['waiting'], [['theme.css', null, '[data-part="waiting"] > [data-el="sign"] { animation: a-beat 1.2s steps(3) infinite !important; }']], ['motion / waiting / rest']],
  ['a small target for a finger, in a look that has a dense size', ['button'], [css(null, '.keys > .btn.rep { min-height: 28px; height: 28px; }')], ['hit size / button']],
  ['a look that calls itself dense, to get by with a small target', ['button'], [css(null, '.keys > .btn.rep { min-height: 28px; height: 28px; }'), ['markup/button.html', 'class="tile keys"', 'class="tile keys" data-size="dense"']], ['hit size / button']],
  ['a dense size in a part that has no such state', ['breath-ring'], [['extra.css', null, `${DENSE}[data-part="breath-ring"] > [data-el="ring"] { height: 26px; }`]], ['state / breath-ring / dense']],
  ['a target under 24 px, dense', ['button'], [css(null, `${DENSE}.keys > .btn.rep { min-height: 20px; height: 20px; }`)], ['hit size / button / dense']],
  ['a target under 24 px, dense, in a tile of the board that is no part', ['form-buttons'], [css(null, `${DENSE}.form-keys > .btn { min-height: 20px; height: 20px; }`)], ['hit size / form-buttons / dense']],
  ['a dense size that is as high as the other', ['button'], [css(null, `${DENSE}{ --hit: 44px; } ${DENSE}.planet { width: 48px; height: 48px; }`)], ['state / button / dense']],
  ['a mark of the focus that cuts the words, dense only', ['menu'], [['theme.css', null, '[data-part="menu"] > [data-el="item"]:focus-visible { outline-offset: calc(-2px - 9px * var(--a-dense)); }']], ['focus / menu / dense, open, focus']],
  ['an item of a menu that is too small', ['menu'], [['theme.css', null, '[data-part="menu"] > [data-el="item"] { min-height: 30px; }']], ['hit size / menu / open', 'state / menu / dense, open']],
  ['no tick', ['menu'], [['theme.css', null, '[data-part="menu"] > [data-el="item"][aria-checked="true"]::before { display: none; }']], ['state / menu / on']],
  ['no sign that an item is off', ['menu'], [['theme.css', null, '[data-part="menu"] > [data-el="item"][aria-disabled="true"] { color: var(--fg); }']], ['state / menu / off']],
  ['words that keep their box while they are closed', ['tooltip'], [['theme.css', null, '[data-part="tooltip"]:not(:popover-open) { display: block; }']], ['state / tooltip / hidden']],
  ['weak words in a tooltip', ['tooltip'], [['theme.css', null, '[data-part="tooltip"] { color: #777; }']], ['contrast / tooltip / open']],
  ['a box that slides with less motion', ['popover'], [['theme.css', null, '[data-part="popover"] { scale: .998; transition: scale .5s !important; } [data-part="popover"]:popover-open { scale: 1; } @starting-style { [data-part="popover"]:popover-open { scale: .998; } }']], ['motion / popover / open']],
  ['the list says it, and it is drawn', ['menu'], [], ['undrawn / menu'], ['menu']],
  ['the list says that the dense size is not drawn, and it is', ['button'], [], ['undrawn'], ['*.dense']],
  ['the list says it of a state, and it is drawn', ['menu'], [], ['undrawn / menu / on'], ['menu.on']],
  ['a state that waits is no fault', ['menu'], [['theme.css', null, '[data-part="menu"] > [data-el="item"][aria-checked="true"]::before { display: none; }']], [], ['menu.on']],
  ['a name in the list that no part has', ['button'], [], ['undrawn'], ['megamenu']],
];
sideBySide(DESK, name => `desk: ${name}`, ([, parts, changes, , undrawn, scenes], browser, out) => desk(browser, join(out, 'rcl'), changes, parts, undrawn && [...undrawn], { scenes }), ([, , , want], found) => {
  expect([...new Set(found.filter((f: any) => !/right to left|long words/.test(f.rule)).map(short))].sort()).toEqual(want.sort());
});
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
  cpSync(RCL, dir, { recursive: true }); rmSync(join(dir, 'theme.css')); rmSync(join(dir, 'markup/tiles.html')); // one that the base does not draw yet: AR-22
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

test('the command: a clean look, all 128 parts and both modes: exit 0; a fault: exit 1 and one line; a wrong folder: exit 2', async ({}, info) => {
  test.setTimeout(60_000);
  const broken = copy(info.outputDir, [css(null, ':root { --x: 1px; }')]);
  const run = (...args: string[]) => new Promise<{ code: number; out: string }>(done => { const p = execFile(process.execPath, [TOOL, ...args], (_, out, err) => done({ code: p.exitCode!, out: out + err })); });
  const [clean, bad, none] = await Promise.all([run(TIDY, '--json'), run(broken, '--part', 'row'), run('no/such/look')]);
  expect(clean.code, clean.out).toBe(0);
  const said = JSON.parse(clean.out);
  expect([said.faults, said.parts.length]).toEqual([[], 128]);
  expect(bad.code).toBe(1);
  expect(bad.out.trim().split('\n').filter(Boolean)).toHaveLength(2);
  expect(none.code).toBe(2);
});
