// What the tests of the check plant, and how: a clean look (tidy/) or a copy of rcl, with one thing broken in it. PLANTED has a fault for each rule; the faults in the parts of a desktop app are in desk.ts.
import { expect } from '@playwright/test';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check } from '../../front-check.mjs';

export const TIDY = fileURLToPath(new URL('tidy', import.meta.url));
export type Change = [file: string, from: string | RegExp | null, to: string]; // from null: a line more, or a new file
export const css = (from: string | RegExp | null, to: string): Change => ['components.css', from, to];
export const plain = (from: string | RegExp | null, to: string): Change => ['plain.css', from, to];
export const script = (body: string, stop = ''): Change => ['front.js', null, `export function start(root) {\n${body}\nreturn () => { ${stop} };\n}\n`];

export function copy(dir: string, changes: Change[], name = 'planted') {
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
export const short = (f: any) => [f.rule, f.part, f.state].filter(Boolean).join(' / ');

// [what is broken, the parts to look at, the changes, the faults that must come: rule / part / state, one text that a line must have]
export const PLANTED: [string, string, Change[], string[], RegExp, string[]?][] = [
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
export const tiles = (names = Object.keys(FORM)): Change[] => [...names.map((n): Change => [`markup/${n}.html`, null, `<div class="sheet-of tight">${[...FORM[n]].map(k => k === 'B' ? '<div class="keys-of"><button data-el="button" class="b"></button><button data-el="button" class="b low"></button><button data-el="button" class="b strong"></button><button data-el="button" class="b strong"></button></div>' : k === 'E' ? line('', '<p data-el="error" class="wrong"></p>') : line(k === 'A' ? ' high' : '')).join('')}</div>`]),
  css(null, '.sheet-of.tight { gap: 8px; } .f-of { display: grid; gap: 6px; } .high { height: 92px; padding-block: 10px; } .in:read-only { border-width: 3px; } .keys-of { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } .low { border-color: transparent; text-decoration: underline; } .low[aria-busy="true"] { border-color: var(--ink); }')];
export const FORMED = [...Object.keys(FORM)].join(',');
PLANTED.push(
  ['the group "Form" with a tile that is missing', FORMED, tiles(Object.keys(FORM).slice(0, 3)), ['missing / form-buttons'], /form-buttons\.html is not there/],
  ['a normal field with a weak edge', FORMED, [...tiles(), css(null, '.f-of .in { border-color: var(--soft); } .f-of .in[aria-invalid="true"] { border-color: var(--ink); }')], ['contrast / text-field / rest', 'contrast / typed-fields / rest', 'contrast / fixed-fields / rest'], /edge of the field/],
  ['weak words in a date and a password', 'typed-fields', [...tiles(), css(null, '.f-of .in { color: #9aa0a8; }')], ['contrast / typed-fields / as it opens'], /"2026-12-24" has 2\.\d:1/],
  ['a frame through the name of a normal field', 'text-field', [...tiles(), css(null, '.f-of .in:focus-visible { outline-offset: 9px; }')], ['focus / text-field / focus'], /cuts through "Name"/],
  ['a quiet button that does not say it is busy', 'form-buttons', [...tiles(), css('.low[aria-busy="true"] { border-color: var(--ink); }', '')], ['state / form-buttons / busy'], /b\.low/],
);
// pictures: a drawing of 90 by 24 px is larger than a mark
export const PIC = '<i class="pic"></i>', pic = css(null, '.pic { display: block; width: 90px; height: 24px; background: #7a4b9c; }'), hang = (part: string, before: string | RegExp, what = PIC): Change => [`markup/${part}.html`, before, `${what}${typeof before === 'string' ? before : '$&'}`];
const at = (...px: number[]) => `at ${px.join(', ')} px`;
export const FOUR: Change[] = [pic, hang('card', '<h3'), hang('row', '<ul'), hang('sheet', '<button data-el="opener"'), hang('toast', '<button data-el="opener"')], EACH = 'at 320, 360, 390, 1000, 1920 px';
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

// the dense size, the boxes of a desktop app, and the list of what a look does not draw yet: on a copy of rcl, which draws them. `undrawn` makes the copy a look of this repo
export const RCL = fileURLToPath(new URL('../../fronts/rcl', import.meta.url)), DENSE = ':host([data-size="dense"]) ';
export const desk = async (browser: any, dir: string, changes: Change[], parts: string[], undrawn?: string[], more = {}) => {
  cpSync(RCL, dir, { recursive: true });
  for (const [file, from, to] of changes) { const path = join(dir, file), was = existsSync(path) ? readFileSync(path, 'utf8') : '' /* a new file */, now = from === null ? `${was}\n${to}\n` : was.replace(from, to); expect(now, file).not.toBe(was); mkdirSync(dirname(path), { recursive: true }); /* the four looks of the base have no folder markup/ */ writeFileSync(path, now); }
  return (await check([dir], { parts, jobs: 1, browser, modes: ['light'], undrawn, ...more })).faults;
};
