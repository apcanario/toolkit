// The page of a check, for a person: the look as it is, then each fault with its picture, what is wrong and how to repair it. One file, no request.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** rule -> [what it is, in a few words; how to repair it] */
export const WORDS = {
  state: ['One cannot see the state', 'Draw it: another plate, line, weight or mark, not a colour alone. It is the same on purpose? Write part and state with your reason under [same_on_purpose] in app.toml.'],
  contrast: ['Too weak to read', 'Make the ink stronger or the ground quieter: decisions 1 to 4, in design/tokens.json. Something is drawn behind the words? Give them a plate, or move the drawing.'],
  focus: ['The keys have no mark', 'A person with a keyboard must see where they are: a line of 2 px or more in the colour of the words, a little away from the control.'],
  'hit size': ['Too small, or covered', 'A finger wants 44 by 44 px. The drawing can stay small: let the element be 44 px and draw in its ::before. What lies over it gets pointer-events: none.'],
  mode: ['Light and dark are one', 'Give the second set in design/tokens.json its own four colours, and take fixed colours out of the CSS.'],
  motion: ['It moves for a person who asked for less', 'Write the way out in @media (prefers-reduced-motion: reduce): no way from place to place; a colour may fade.'],
  fit: ['It does not fit', 'The tile is as small as 158 by 174 px. Too wide: let words wrap, or let a row become two. Too high: less space, or a smaller title there (@container). The controls keep their size.'],
  'long words': ['Longer words do not fit', 'Another language has words that are 40 % longer. Too wide: let the row wrap, and give no word a fixed width. Too high, because it wraps now: less space, or a smaller title in a small tile.'],
  'right to left': ['It does not turn round', 'Say start and end, not left and right: margin-inline-start, inset-inline-end, text-align: start. An arrow and a gradient turn with :dir(rtl).'],
  missing: ['Something is not there', 'Copy the file or the place from the starter, and draw it. Each data-el of the part has one place in your markup.'],
  'markup words': ['The markup has words', 'The words are of the app. Take them out; a mark is drawn in the CSS.'],
  'root selector': ['The look reaches out of its place', 'Write :host for the tokens, and a class for all else.'],
  import: ['A file from outside', 'Put the file in the folder of the look, or draw it in the CSS.'],
  network: ['It asks the network', 'Put the font or the picture in the folder of the look.'],
  'state write': ['The look changes the state', 'A look reads aria-checked, hidden and value, and draws. The library writes them.'],
  alike: ['This part is that of another look', 'Colour does not count. Change the form: the plate, the line, the corner, the type, where the parts stand.'],
  tint: ['A tint, not a look', 'Both are good. Say which one you want: tint_of in app.toml, or go on with decision 6 of the recipe.'],
  picture: ['A picture in the wrong place', 'Three pictures of a look can say nothing; the others show a value or a state. In a button stand a word and a mark of 52 px at the most. What nobody can touch looks like no key, no knob and no field.'],
  order: ['It stands in another order', 'Low is left of high, back is left of next, the main button is the first one and close the last one. Where the group stands in the tile is yours.'],
  same_on_purpose: ['A line in app.toml is not right', 'The key is part and state, "field.read only", and the value is your reason in some words.'],
  licence: ['The typeface has no paper', 'Put its licence in fonts/, as OFL-<Name>.txt. A name that is reserved wants one more file, fonts/SOURCE.txt, with one line: "From <address>, not changed" (or what you changed; then the face needs another name).'],
  token: ['A colour that does not count', 'Write the colour short: "$value": "#rrggbb".'],
  colour: ['A colour that is no token', 'Take a token: var(--accent). For less of it: color-mix(in srgb, var(--accent) 40%, transparent).'],
  place: ['Something of the instrument moved', 'The places, the sizes and the gestures belong to the part, so a hand that knows one look knows all. Take the size, the place and the transform out, and draw in the box: ::before, ::after, a background.'],
  quiet: ['The hit is too loud', 'A hit is at its field, thin, and gone soon. Draw a line and not a plane, and nothing far from the finger.'],
  'library name': ['A name that the library uses', 'Give your custom property another name.'],
  json: ['A file cannot be read', 'Look at the line that the message names: a comma too many or too few, or a quote. What depends on the file is checked when it can be read.'],
  dropped: ['A rule that does nothing', 'Write the selector in another way. ::before and ::after do not stand inside :is(), :where(), :not() or :has(): write one selector for each.'],
  script: ['The part does not start', 'Read the message: it is the first error of the script or of the markup.'],
  'k- name': ['A name of the old kit', 'Give it a name of your own.'],
  contract: ['The check does not know this part', 'This is not your fault: tell the people of the library.'], 'library style': ['The library has a look', 'This is not your fault: tell the people of the library.'], known: ['The list of known faults is old', 'Take the line out.'],
};
const safe = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);

function picture(f, result, folder) {
  if (f.picture) {
    const { png, clip } = f.picture, b = f.box, part = (v, all) => `${(v / all * 100).toFixed(2)}%`;
    const frame = b && b.w ? `<i style="left:${part(b.x - clip.x - 3, clip.width)};top:${part(b.y - clip.y - 3, clip.height)};width:${part(b.w + 6, clip.width)};height:${part(b.h + 6, clip.height)}"></i>` : '';
    return `<div class="shot" style="width:${clip.width}px"><img alt="${safe(f.part)}${f.state ? `, ${safe(f.state)}` : ''}" src="data:image/png;base64,${png}">${frame}</div>`;
  }
  const own = part => result.portraits?.filter(p => p.look === f.look && p.part === part) ?? [];
  if (f.beside) return `<div class="pair"><figure><img alt="" src="data:image/png;base64,${own(f.part)[0]?.png}"><figcaption>${safe(f.look)}</figcaption></figure><figure><img alt="" src="data:image/png;base64,${f.beside.png}"><figcaption>${safe(f.beside.look)}</figcaption></figure></div>`;
  if (f.rule === 'mode' || f.rule === 'tint') return `<div class="pair">${own(f.part ?? 'button').map(p => `<figure><img alt="" src="data:image/png;base64,${p.png}"><figcaption>${p.mode}</figcaption></figure>`).join('')}</div>`;
  if (f.face && existsSync(join(folder, f.face))) { const name = `face-${Math.random().toString(36).slice(2)}`; return `<style>@font-face{font-family:"${name}";src:url(data:font/woff2;base64,${readFileSync(join(folder, f.face)).toString('base64')})}</style><p class="face" style="font-family:'${name}'">Slow water 24</p>`; }
  // a fault in a file: its line, with the one before and the one after
  const [, name, no] = f.reason.match(/((?:instruments\/|design\/|markup\/)?[\w-]+\.(?:css|js|html|json|toml))(?::(\d+))?/) ?? [];
  if (!name) return '';
  if (!existsSync(join(folder, name))) return `<pre><span class="bad">${safe(name)}: no such file</span></pre>`;
  const lines = readFileSync(join(folder, name), 'utf8').split('\n'), about = f.reason.match(/"([^"]+)"/)?.[1] ?? '', found = no ? no - 1 : Math.max(0, lines.findIndex(l => about && l.includes(about))), from = Math.max(0, found - 1);
  return `<pre>${safe(name)}\n${lines.slice(from, found + 2).map((l, i) => `<span${from + i === found ? ' class="bad"' : ''}>${from + i + 1}  ${safe(l.slice(0, 220))}</span>`).join('\n')}</pre>`;
}

export function report(result) {
  const { faults, looks, portraits = [], states = [], folders = {}, notes, parts } = result, name = looks.join(', '), n = faults.length;
  const card = f => { const [title, repair] = WORDS[f.rule] ?? [f.rule, '']; return `<article><h3>${safe(title)}</h3><p class="where">${[looks.length > 1 && f.look, f.part, f.state, f.mode].filter(Boolean).map(safe).join(' · ')}</p>${picture(f, result, folders[f.look] ?? '')}<p>${f.element ? `<code>${safe(f.element)}</code> ` : ''}${safe(f.reason)}</p><p class="repair"><b>Repair.</b> ${safe(repair)}</p></article>`; };
  const groups = [...new Set(faults.map(f => f.part))].map(part => `<section><h2>${part ? safe(part) : 'The folder'}</h2><div class="cards">${faults.filter(f => f.part === part).map(card).join('')}</div></section>`).join('');
  const shown = parts.filter(p => portraits.some(q => q.part === p)), self = looks.map(l => `<div class="self">${shown.map(p => `<figure>${portraits.filter(q => q.part === p && q.look === l).map(q => `<img alt="${safe(p)}, ${q.mode}" loading="lazy" src="data:image/png;base64,${q.png}">`).join('')}<figcaption>${safe(p)}</figcaption></figure>`).join('')}</div>`).join('');
  const all = states.filter(s => s.seen.length).map(({ part, seen }) => `<h3>${safe(part)}</h3><div class="states">${seen.map(s => `<figure style="width:${s.wide}px"><img alt="${safe(s.name)}, ${safe(s.state)}" loading="lazy" src="data:image/png;base64,${s.png}"><figcaption>${safe(s.state)}</figcaption></figure>`).join('')}</div>`).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${safe(name)}: ${n ? `${n} faults` : 'no fault'}</title><link rel="icon" href="data:,">
<style>
:root { color-scheme: light dark; --ground: light-dark(#fff, #16181b); --ink: light-dark(#1d2024, #e8eaec); --soft: light-dark(#5a6068, #a3a9b1); --rule: light-dark(#d9dce0, #34383d); --bad: light-dark(#c4122f, #ff6b7d); }
* { box-sizing: border-box; margin: 0; } body { max-width: 1240px; margin: auto; padding: 24px 16px 64px; background: var(--ground); color: var(--ink); font: 16px/1.5 system-ui, sans-serif; }
h1 { font-size: 26px; line-height: 1.2; } h2 { margin: 40px 0 12px; padding-top: 12px; border-top: 1px solid var(--rule); font-size: 20px; } h3 { font-size: 16px; } header p, ul { margin-top: 8px; color: var(--soft); max-width: 70ch; } ul { padding-left: 20px; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: 32px 24px; } article { display: grid; gap: 8px; align-content: start; min-width: 0; } .where, figcaption { color: var(--soft); font-size: 14px; } .repair { color: var(--soft); }
img { display: block; width: 100%; height: auto; } .shot { position: relative; max-width: 100%; overflow: hidden; } .shot i { position: absolute; border: 2px solid var(--bad); outline: 1px solid #fff; border-radius: 3px; }
code { font: 14px/1.4 ui-monospace, monospace; overflow-wrap: anywhere; } pre { overflow-x: auto; padding: 10px; border: 1px solid var(--rule); font: 13px/1.6 ui-monospace, monospace; } .bad { color: var(--bad); } .face { font-size: 34px; }
.pair, .self { display: grid; gap: 12px; } .pair { grid-template-columns: 1fr 1fr; } .states { display: flex; flex-wrap: wrap; align-items: end; gap: 12px; margin: 6px 0 20px; } .states figure { max-width: 100%; } .self { grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); margin-top: 16px; } .self figure { align-self: end; } .self img { display: inline-block; width: 50%; }
</style></head><body>
<header><h1>${safe(name)}: ${n ? `${n} ${n === 1 ? 'fault' : 'faults'} to repair` : 'no fault'}</h1><p>${parts.length} parts, light and dark, on screens from 320 to 1920 px${result.full ? ', from left to right and from right to left, with short words and long ones' : ''}.${n ? ' Begin at the top: one repair in the tokens can take many faults away.' : ' A check sees what can be measured. If the look is good, only a person can say.'}</p>${notes.length ? `<ul>${notes.map(t => `<li>${safe(t)}</li>`).join('')}</ul>` : ''}</header>
${groups}
<section><h2>The look as it is</h2>${self}</section>
${all ? `<section><h2>Each control in each state</h2>${all}</section>` : ''}
</body></html>
`;
}
