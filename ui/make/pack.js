// A kit as files: the parts of the library as they are, the look that was made, a page that opens, and one zip. No page here: the same file runs in Node (make.mjs).
// `data` is what build.py collected through take.py: the files, the markup, and the CSS of the starter in pieces with the classes that each piece needs.
import { FACES, colours, pairs, ratio, tokens, write } from './kit.js';

const utf8 = new TextEncoder();
const sorted = list => [...new Set(list)].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);

// ---- which files: the same answer as take.py ----
/** The parts, and those that they are made of. */
export const madeOf = (data, parts) => sorted(parts.flatMap(p => data.parts[p].made));
// what they are made of can be a helper with no page of its own (strokes.js)
const isPlayed = (data, p) => `instruments/${p}.js` in data.lib;
/** The drawings that come with these parts: a fader comes when dial and meter are there. */
export const formsOf = (data, parts) => Object.keys(data.forms).filter(f => [data.forms[f].of].flat().every(p => parts.includes(p)));

/** What the look stands on, in the order of take.py. */
function under(data, parts) {
  const names = ['lib.css', ...parts.some(p => isPlayed(data, p)) ? ['instruments/instruments.css'] : [], ...['', 'instruments/'].flatMap(folder => parts.map(p => `${folder}${p}.css`))];
  return names.filter(n => n in data.lib);
}
function pieces(rules, words) {
  let out = '';
  for (const [text, needs, inner] of rules) {
    if (needs === 'in') { const css = pieces(inner, words); if (css.trim()) out += `${text}{${css}}`; }
    else if (!needs || !words || needs.some(one => one.every(c => words.has(c)))) out += text;
  }
  return out;
}
/** The drawing for these parts, with no value in it: what a kit cannot change. */
export function drawing(data, parts) {
  const forms = formsOf(data, parts);
  const words = new Set(forms.map(f => data.forms[f].html + (data.scripts[f] ?? '')).join('\n').match(/[\w-]+/g));
  let css = '';
  for (const sheet of data.sheets) if (sheet.always || sheet.classes.some(c => words.has(c))) css += `${pieces(sheet.rules, words).trim()}\n`;
  for (const f of forms) if (data.own[f]) css += `${data.own[f].pages}${pieces(data.own[f].rules).trim()}\n`;
  return `${css}${pieces(data.more.rules, words).trim()}\n`;
}
const block = values => Object.entries(values).map(([name, value]) => `  --${name}: ${value};\n`).join('');
/** The values of a kit: all that changes when a person moves something. */
export function values(kit, made) {
  const { light, dark } = tokens(kit, made);
  return `:where([data-cell]) {\n  color-scheme: light;\n${block(light)}}\n:where([data-mode="dark"]) :where([data-cell]) {\n  color-scheme: dark;\n${block(dark)}}\n`;
}
/** The lines that name a face. `from` gives the address of a file. */
export function faceRules(data, face, from) {
  const own = data.faces[face];
  return own ? own.files.map(([weight, file, body]) => `@font-face { font-family: "kit/${FACES[face].word}"; font-weight: ${weight}; font-display: swap; src: url(${from(file, body)}) format("woff2"); }\n`).join('') : '';
}
export const underCss = (data, parts) => under(data, parts).map(n => data.lib[n]).join('\n');

/** The library as one classic script, for a page that is opened from the disk: a browser loads no module from there. */
export function oneScript(data, parts) {
  const order = [], add = path => {
    if (order.includes(path) || !(path in data.lib)) return;
    for (const [, to] of data.lib[path].matchAll(/^import (?:[^'"]* from )?'([^']+)';/gm)) add(new URL(to, `http://x/${path}`).pathname.slice(1));
    order.push(path);
  };
  for (const p of parts) add(isPlayed(data, p) ? `instruments/${p}.js` : `${p}.js`);
  add('core.js');
  const name = path => `$${path.split('/').pop().replace('.js', '').replaceAll('-', '_')}`;
  const wrap = (id, text) => {
    const code = text.replace(/^import '[^']+';\n/gm, '').replace(/^import (\{[^}]*\}) from '([^']+)';/gm, (_, what, from) => `const ${what.replaceAll(' as ', ': ')} = ${name(from)};`).replace(/^import \* as (\w+) from '([^']+)';/gm, (_, as, from) => `const ${as} = ${name(from)};`);
    const names = [...code.matchAll(/^export (?:const|let|function|async function) (\w+)/gm)].map(m => m[1]);
    return `const ${id} = (() => {\n${code.replace(/^export /gm, '')}\nreturn { ${names.join(', ')} };\n})();\n`;
  };
  const worn = formsOf(data, parts).filter(f => data.scripts[f]);
  return `'use strict';\n{\n${order.map(p => wrap(name(p), data.lib[p])).join('')}${worn.map(f => wrap(`$look_${name(f).slice(1)}`, data.scripts[f])).join('')}$core.mount(document);\n${worn.map(f => {
    const part = data.forms[f].of[0];
    return `for (const el of document.querySelectorAll('[data-cell="${f}"] [data-part="${part}"]')) ${name(part)}.wear(el, $look_${name(f).slice(1)}.look);\n`;
  }).join('')}}\n`;
}

// ---- the texts ----
const page = (kit, made, cells) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My kit</title>
<link rel="stylesheet" href="look/look.css">
<style>
body { margin: 0; background: ${made.light.ground}; }
[data-mode="dark"] body { background: ${made.dark.ground}; }
main { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 16px; max-width: 1120px; margin: 0 auto; padding: 16px; align-items: start; }
h2 { margin: 0; padding: 8px 12px 0; font: 13px/1.4 ${tokens(kit, made).light.face.replaceAll('"', "'")}; color: ${made.light.text}; } [data-mode="dark"] h2 { color: ${made.dark.text}; }
</style>
<script>
// light and dark, as the system says. For one of them always: write data-mode="dark" on <html>, and take these lines out
const dark = matchMedia('(prefers-color-scheme: dark)'), follow = () => { document.documentElement.dataset.mode = dark.matches ? 'dark' : 'light'; };
dark.addEventListener('change', follow); follow();
</script>
</head>
<body>
<main>
${cells}</main>
<script src="parts.js"></script>
</body>
</html>
`;

// the smallest page of one's own: one part, its modules, light and dark
const own = (kit, made, cell, form, imports) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My page</title>
<link rel="stylesheet" href="look/look.css">
<style>
body { max-width: 480px; margin: 0 auto; padding: 16px; background: ${made.light.ground}; }
[data-mode="dark"] body { background: ${made.dark.ground}; }
</style>

<!-- from look/markup/${form}.html. The box with data-cell stays: the look begins there -->
${cell}
<script type="module">
${imports}import { mount } from './lib/core.js';
mount(document);
document.addEventListener('partchange', e => console.log(e.target.dataset.part, e.detail));

// light and dark, as the system says
const dark = matchMedia('(prefers-color-scheme: dark)'), follow = () => { document.documentElement.dataset.mode = dark.matches ? 'dark' : 'light'; };
dark.addEventListener('change', follow); follow();
</script>
</html>
`;

const readme = (data, kit, parts) => `# My kit

1. Open \`index.html\`: ${parts.length} parts in your look, light and dark as your system says. It opens from your disk, with \`parts.js\`: that is \`lib/\` in one file.
2. A page of your own begins with \`own-page.html\`: one part, the style sheet, the modules, light and dark. Modules need a server: \`python3 -m http.server\` here, then open http://localhost:8000/own-page.html
3. One more part: copy its file from \`look/markup/\` whole, with the box \`data-cell\`, and import its module from \`lib/\`, or from \`lib/instruments/\`.
4. The words are a demo. Change them, and keep each \`data-part\` and \`data-el\`: the script finds the elements by them.
5. \`look/\` is yours: \`look.css\` begins with your values.${data.faces[kit.face] ? ' `fonts/` has the typeface with its licence.' : ''}
6. \`lib/\` is the library. Do not edit it. In a clone of https://github.com/${data.repo} this names each file that is not as it was: \`python3 ui/take.py --check <this folder>/lib\`
7. A part makes no sound and stores nothing: your page listens to \`partchange\`.
8. \`DESIGN.md\` tells a coding agent your colours, sizes and rules.
9. To change the kit, open "Make your kit" with this after the address: \`#${write(kit)}\`
10. MIT licence, in \`lib/LICENSE\`.${data.faces[kit.face] ? ` The typeface has its own: \`look/fonts/${data.faces[kit.face].licence[0]}\`.` : ''}
`;

function design(data, kit, made, parts) {
  const { light } = tokens(kit, made), set = mode => Object.entries(made[mode]).map(([n, v]) => `    ${n}: "${v}"\n`).join('');
  const roles = mode => ['primary: accent', 'surface: ground', 'on-surface: text', 'outline: line'].map(r => { const [to, from] = r.split(': '); return `    ${to}: "{colors.${mode}.${from}}"\n`; }).join('');
  const measure = pairs(made.light).slice(0, 9).filter((_, i) => [0, 2, 4, 8].includes(i)).map(([what]) => { const at = m => { const p = pairs(made[m]).find(q => q[0] === what); return ratio(p[1], p[2]).toFixed(1); }; return `- ${what}: ${at('light')}:1 (light), ${at('dark')}:1 (dark)`; }).join('\n');
  const stands = { flat: 'A button is a line on the ground. Nothing has a shadow.', soft: 'A button is a soft plate with a line. What lies over the page has a shadow.', raised: 'A button stands on an edge of 3 px and goes down when it is pressed.', block: 'A button and a card stand on a hard shadow in the colour of the words. A press pushes them into it.' };
  return `---
version: "alpha"
name: "my-kit"
description: "A kit made with the page Make your kit."
colors:
  light:
${roles('light')}${set('light')}  dark:
${roles('dark')}${set('dark')}typography:
  label:
    fontFamily: ${JSON.stringify(light.face.replaceAll('kit/', ''))}
    fontSize: "${light.small}"
    fontWeight: 400
  body:
    fontFamily: ${JSON.stringify(light.face.replaceAll('kit/', ''))}
    fontSize: "${light.normal}"
    fontWeight: 400
  title:
    fontFamily: ${JSON.stringify(light.face.replaceAll('kit/', ''))}
    fontSize: "${light.large}"
    fontWeight: 600
spacing:
  unit: "${light.unit}"
rounded:
  corner: "${light.corner}"
components:
  button-first:
    backgroundColor: "{colors.light.${kit.lead === 'main' ? 'accent' : 'text'}}"
    textColor: "{colors.light.ground}"
    rounded: "{rounded.corner}"
  choice-chosen:
    backgroundColor: "{colors.light.accent}"
    textColor: "{colors.light.ground}"
---

# My kit

## Overview

One drawing, that of the starter of the library, with the values above. The values are custom properties at the top of \`look/look.css\`.

## Colors

- **primary** is \`accent\`: what is chosen, how far a slider or a dial is, a link${kit.lead === 'main' ? ', and the first button' : ''}. No decoration.
- **surface** is \`ground\`: the paper, and the words on a full button.
- **on-surface** is \`text\`: the words. The soft words are 74 % of it on the ground.
- **outline** is \`line\`: the edge of what one can use.

${measure}

## Typography

${FACES[kit.face].word}, in three sizes: ${light.small}, ${light.normal}, ${light.large}. ${FACES[kit.face].single ? 'There is one weight: a name is larger, and what is chosen has a plate or a line.' : 'The second weight is for names and for what is chosen.'} A field for words is 16 px.

## Layout

The unit of space is ${light.unit}: most spaces are 1 to 4 of it. What one presses is 44 by 44 px or more, also when it looks smaller.

## Elevation & Depth

${stands[kit.press]}

## Shapes

The corner is ${light.corner}, the line is ${light.weight}. A checkbox keeps a corner of 6 px at the most: a round one is a radio.

## Components

Take the markup of a part from \`look/markup/\`, and its behaviour from \`lib/\`.

${parts.map(p => `- **${p}**: ${data.parts[p].what}`).join('\n')}

## Do's and Don'ts

- Use the four colours by their role. Do not add a fifth.
- Do not say a state with colour alone.
- Do not take the focus mark away: 2 px in the colour of the words.
- With \`prefers-reduced-motion\` nothing moves from its place.
`;
}

// ---- the kit ----
const bytesOf = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
/** All files of a kit: Map of name -> bytes. The same kit and the same parts give the same bytes. */
export function files(data, kit, chosen) {
  const parts = madeOf(data, chosen), named = parts.filter(p => p in data.parts), made = colours(kit), out = new Map(), put = (name, body) => out.set(name, typeof body === 'string' ? utf8.encode(body) : body);
  const forms = formsOf(data, parts), hashes = {};
  put('README.md', readme(data, kit, named));
  const shown = [...forms.filter(f => !data.forms[f].played), ...forms.filter(f => data.forms[f].played)], title = f => f[0].toUpperCase() + f.slice(1).replaceAll('-', ' ');
  put('index.html', page(kit, made, shown.map(f => `<section>\n<h2>${title(f)}</h2>\n${data.forms[f].html}</section>\n`).join('')));
  const one = shown[0], worn = data.scripts[one] ? data.forms[one].of[0] : '', needs = [data.forms[one].of].flat();
  put('own-page.html', own(kit, made, data.forms[one].html, one, needs.filter(p => isPlayed(data, p) || `${p}.js` in data.lib).map(p => `import './lib/${isPlayed(data, p) ? 'instruments/' : ''}${p}.js';\n`).join('')).replace("mount(document);", worn ? `mount(document);\nimport { wear } from './lib/instruments/${worn}.js';\nimport { look } from './look/${one}.js';\nwear(document.querySelector('[data-part="${worn}"]'), look);` : 'mount(document);'));
  put('parts.js', oneScript(data, parts));
  put('DESIGN.md', design(data, kit, made, named));
  put('look/look.css', `${under(data, parts).map(n => `@import "../lib/${n}";\n`).join('')}/* My kit: ${write(kit)} */\n${faceRules(data, kit.face, file => `fonts/${file}`)}${data.cell.replace('height: 230px', 'min-height: 120px').replace('/* The box of a part. Your own CSS says another height, and', '/* The box of a part, as high as it needs.')}${values(kit, made)}:where([data-cell="table"]) { height: 280px; }\n${drawing(data, parts)}`);
  for (const f of forms) { put(`look/markup/${f}.html`, data.forms[f].html); if (data.scripts[f]) put(`look/${f}.js`, data.scripts[f]); }
  const face = data.faces[kit.face];
  if (face) { put(`look/fonts/${face.licence[0]}`, face.licence[1]); for (const [, file, body] of face.files) put(`look/fonts/${file}`, bytesOf(body)); }
  for (const name of sorted(chosen.flatMap(p => data.parts[p].files))) { put(`lib/${name}`, data.lib[name]); hashes[name] = sha256(out.get(`lib/${name}`)); }
  put('lib/lock.json', `${JSON.stringify({ repo: data.repo, path: data.path, commit: data.commit, files: hashes }, null, 2)}\n`);
  return out;
}

/** SHA-256 as hex. The browser has one, but not for a page that was opened from an address without HTTPS. */
export function sha256(body) {
  const primes = [], root = (n, p) => (n ** (1 / p) % 1) * 2 ** 32 | 0;
  for (let n = 2; primes.length < 64; n++) if (primes.every(p => n % p)) primes.push(n);
  const K = primes.map(p => root(p, 3)), H = primes.slice(0, 8).map(p => root(p, 2)), W = new Int32Array(64);
  const size = body.length, all = new Uint8Array((size + 9 + 63) >> 6 << 6), view = new DataView(all.buffer), turn = (x, n) => x >>> n | x << 32 - n;
  all.set(body); all[size] = 128; view.setUint32(all.length - 8, Math.floor(size / 2 ** 29)); view.setUint32(all.length - 4, size * 8 >>> 0);
  for (let at = 0; at < all.length; at += 64) {
    for (let i = 0; i < 64; i++) W[i] = i < 16 ? view.getInt32(at + i * 4) : (turn(W[i - 2], 17) ^ turn(W[i - 2], 19) ^ W[i - 2] >>> 10) + W[i - 7] + (turn(W[i - 15], 7) ^ turn(W[i - 15], 18) ^ W[i - 15] >>> 3) + W[i - 16];
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const x = h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + (e & f ^ ~e & g) + K[i] + W[i] | 0, y = (turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
      [a, b, c, d, e, f, g, h] = [x + y | 0, a, b, c, d + x | 0, e, f, g];
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = H[i] + v | 0; });
  }
  return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

const TABLE = Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = body => { let c = ~0; for (const b of body) c = TABLE[(c ^ b) & 255] ^ c >>> 8; return ~c >>> 0; };
/** One zip, all in the folder `folder`, not pressed together: a kit is small, and each program reads it. */
export function zip(all, folder) {
  const parts = [], list = [];
  let at = 0, listed = 0;
  for (const [name, body] of all) {
    const path = utf8.encode(`${folder}/${name}`), sum = crc(body);
    const head = (sign, more) => { const v = new DataView(new ArrayBuffer(sign === 0x04034b50 ? 30 : 46)), o = more ? 2 : 0; v.setUint32(0, sign, true); if (more) v.setUint16(4, 20, true); v.setUint16(4 + o, 20, true); v.setUint16(6 + o, 0x800, true); v.setUint16(12 + o, 0x5c21, true); /* 1 January 2026: the same kit, the same bytes */ v.setUint32(14 + o, sum, true); v.setUint32(18 + o, body.length, true); v.setUint32(22 + o, body.length, true); v.setUint16(26 + o, path.length, true); if (more) v.setUint32(42, at, true); return new Uint8Array(v.buffer); };
    const local = head(0x04034b50), entry = head(0x02014b50, true);
    parts.push(local, path, body); list.push(entry, path);
    at += local.length + path.length + body.length; listed += entry.length + path.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, all.size, true); end.setUint16(10, all.size, true); end.setUint32(12, listed, true); end.setUint32(16, at, true);
  const out = new Uint8Array(at + listed + 22);
  let to = 0;
  for (const piece of [...parts, ...list, new Uint8Array(end.buffer)]) { out.set(piece, to); to += piece.length; }
  return out;
}
