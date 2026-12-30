// A kit as files: the parts of the library as they are, the look that was made, a page that opens, and one zip. No page here: the same file runs in Node (make.mjs).
// `data` is what build.py collected through take.py: the files, the markup, and the CSS of the starter in pieces with the classes that each piece needs.
import { FACES, LOOKS, bareValues, start, tokens, write } from './kit.js';
import { mix, ratio } from './colour.js';
import { effective, effects, ground, unmark } from './effects.js';

/** What a page of a kit has round its parts: for a real look a step away from the tile, so that one sees where it ends. */
export const pageOf = (four, kit) => ['starter', 'own'].includes(kit.look) && !effective(kit) ? four.ground : mix(four.text, 8, mix(four.ground, 45, ratio(four.text, '#ffffff') > ratio(four.text, '#000000') ? '#ffffff' : '#000000'));

const utf8 = new TextEncoder();
const sorted = list => [...new Set(list)].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);

// ---- which files: the same answer as take.py ----
/** The parts, and those that they are made of. */
export const madeOf = (data, parts) => sorted(parts.flatMap(p => data.parts[p].made));
// what they are made of can be a helper with no page of its own (strokes.js)
const isPlayed = (data, p) => `instruments/${p}.js` in data.lib;
/** The drawings that come with these parts: a fader comes when dial and meter are there. */
export const formsOf = (look, parts) => Object.keys(look.forms).filter(f => [look.forms[f].of].flat().every(p => parts.includes(p)));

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
/** The drawing of a look for these parts, with no value in it: what a kit cannot change. */
export function drawing(data, look, parts) {
  const forms = formsOf(look, parts);
  const words = new Set(forms.filter(f => !look.base.of?.[f]).map(f => look.forms[f].html + (look.scripts[f] ?? '')).join('\n').match(/[\w-]+/g));
  let css = '';
  if (forms.every(f => look.base.of?.[f])) return css; // nothing here is drawn by hand
  for (const sheet of look.sheets) if (sheet.always || sheet.classes.some(c => words.has(c))) css += `${pieces(sheet.rules, words).trim()}\n`;
  for (const f of forms) if (look.own[f]) css += `${look.own[f].pages}${pieces(look.own[f].rules).trim()}\n`;
  return look.name === 'starter' ? `${css}${pieces(data.more.rules, words).trim()}\n` : css;
}
/** All that the page knows, with what the theme "own" brings: its parts are not in the first load. */
export const joined = data => { const more = data.looks.own; return more ? Object.assign(data, { parts: { ...more.parts, ...data.parts }, lib: { ...more.lib, ...data.lib } }) : data; };
/** Does this theme draw the part? */
export const draws = (look, part) => Object.values(look.forms).some(f => [f.of].flat().includes(part));
const block = values => Object.entries(values).map(([name, value]) => `  --${name}: ${value};\n`).join('');
/** The values of a kit: all that changes when a person moves something, but the effects. `made`: tokens(kit, look). */
export const values = made => `:where([data-cell]) {\n  color-scheme: light;\n${block(made.light)}}\n:where([data-mode="dark"]) :where([data-cell]) {\n  color-scheme: dark;\n${block(made.dark)}}\n`;
/** What the base draws of these parts in this look (ui/lib/draw/): names, then a file for each part, then the theme over them. In the order of base_of() in take.py. */
export function basis(look, parts) {
  const forms = formsOf(look, parts).filter(f => look.base.of?.[f]), own = new Set(forms.flatMap(f => look.base.of[f]));
  return forms.length ? `${look.base.names}${Object.entries(look.base.draw).filter(([name]) => own.has(name)).map(([, css]) => css).join('')}${look.base.theme}` : '';
}
/** The parts that the look gives art, at the root of the page: core.js asks there, and in a kit the names of the look stand on the box of a part. */
export const artOf = (look, parts) => { const names = basis(look, parts) && /--a-art:\s*([^;}]+)/.exec(look.base.theme)?.[1].trim(); return names && names !== 'none' ? `:root { --a-art: ${names}; }\n` : ''; };
/** The drawing as this kit needs it: with an effect its marks are variables. */
export const drawn = (data, look, parts, kit) => { const css = drawing(data, look, parts) + basis(look, parts) + data.forced; return effective(kit) ? ground(look) + unmark(css, true) : unmark(css, false); };
/** The box of a part. The starter is as high as its words. A real look is drawn for 230 px; some of its parts need more on a phone, and more again with other lines or letters. */
export function cellOf(data, look, kit) {
  const real = look.name !== 'starter', other = real && ['corner', 'line', 'space', 'face', 'size'].some(f => kit[f] !== start(look.name)[f]);
  const tall = real ? (other ? ':where([data-cell]:not([data-played])) { height: 252px; }\n' : '') + Object.entries(look.plates.tall ?? {}).map(([form, h]) => `:where([data-cell="${form}"]) { height: ${Math.round(h * (other ? 1.35 : 1))}px; }\n`).join('') : ':where([data-cell="table"]) { height: 280px; }\n';
  return (real ? data.cell : data.cell.replace('height: 230px', 'min-height: 120px')).replace('/* The box of a part. Your own CSS says another height, and', '/* The box of a part.') + tall;
}
/** The lines that name the faces: those of the look, and the one that a person chose. `from` gives the address of a file. */
export function faceRules(data, look, kit, from) {
  const id = kit.face === 'own' ? ['starter', 'own'].includes(look.name) ? 'inter' : '' : kit.face, own = data.faces[id];
  const mine = own ? own.files.map(([weight, file, body]) => `@font-face { font-family: "kit/${FACES[id].word}"; font-weight: ${weight}; font-display: swap; src: url(${from(file, body)}) format("woff2"); }\n`).join('') : '';
  return (look.name === 'starter' ? '' : look.faces.replace(/url\((fonts\/[^)]+)\)/g, (_, file) => `url(${from(file.slice(6), look.files[file][1])})`)) + mine;
}
export const underCss = (data, parts) => under(data, parts).map(n => data.lib[n]).join('\n');

/** The library as one classic script, for a page that is opened from the disk: a browser loads no module from there. `root`: the name of what it works in; when that is not the page, the script gives back what stops it. */
export function oneScript(data, parts, look, root = 'document') {
  const order = [], add = path => {
    if (order.includes(path) || !(path in data.lib)) return;
    for (const [, to] of data.lib[path].matchAll(/^import (?:[^'"]* from )?'([^']+)';/gm)) add(new URL(to, `http://x/${path}`).pathname.slice(1));
    order.push(path);
  };
  // the place for art, for a look that asks for it: core.js and ink.js take it by an import() when they need it, and from the disk there is none
  if (/--a-art:(?! *none)/.test(look.base?.theme ?? '')) add('art.js');
  for (const p of parts) add(isPlayed(data, p) ? `instruments/${p}.js` : `${p}.js`);
  add('core.js');
  const name = path => `$${path.split('/').pop().replace('.js', '').replaceAll('-', '_')}`;
  const wrap = (id, text) => {
    const code = (order.includes('art.js') ? text.replace(/import\('\.\.?\/art\.js'\)/g, 'Promise.resolve($art)') : text).replace(/^import '[^']+';\n/gm, '').replace(/^import (\{[^}]*\}) from '([^']+)';/gm, (_, what, from) => `const ${what.replaceAll(' as ', ': ')} = ${name(from)};`).replace(/^import \* as (\w+) from '([^']+)';/gm, (_, as, from) => `const ${as} = ${name(from)};`);
    const names = [...code.matchAll(/^export (?:const|let|function|async function) (\w+)/gm)].map(m => m[1]);
    return `const ${id} = (() => {\n${code.replace(/^export /gm, '')}\nreturn { ${names.join(', ')} };\n})();\n`;
  };
  const worn = formsOf(look, parts).filter(f => look.scripts[f]);
  const gives = parts.filter(p => look.given?.[p]).map(p => `for (const el of ${root}.querySelectorAll('[data-part="${p}"]')) { const { fits } = ${name(p)}; ${look.given[p].map(([call, value]) => `${name(p)}.${call}(el, ${value});`).join(' ')} }\n`).join('');
  return `'use strict';\n{\n${order.map(p => wrap(name(p), data.lib[p])).join('')}${worn.map(f => wrap(`$look_${name(f).slice(1)}`, look.scripts[f])).join('')}${root === 'document' ? '' : 'const stop = '}$core.mount(${root});\n${worn.map(f => {
    const part = look.forms[f].of[0];
    return `for (const el of document.querySelectorAll('[data-cell="${f}"] [data-part="${part}"]')) ${name(part)}.wear(el, $look_${name(f).slice(1)}.look);\n`;
  }).join('')}${gives ? `${gives.includes('$scenes.') ? `${wrap('$engine', look.stage)}const { stage } = $engine;\n` : ''}// an example, so that each shows something. Your app gives its own\n${gives}` : ''}${root === 'document' ? '' : 'return stop;\n'}}\n`;
}

/** The same of a theme from values alone. Each form stands in a data-cell for who measures, and in a data-place, for the base draws nothing in a cell alone. */
const ownBare = (data, kit, shown, css) => {
  const look = data.looks.own, parts = madeOf(data, shown), forms = formsOf(look, parts), html = together(look, forms);
  return `<!doctype html><meta name="viewport" content="width=device-width"><style>${underCss(data, parts)}${based(look, forms)}${data.forced}${themeCss(kit, tokens(kit, look), faceRules(data, look, kit, (_, body) => `data:font/woff2;base64,${body}`))}
body { margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; padding: 16px; align-items: start; background: var(--a-page); color: var(--a-ink); font: var(--a-size)/1.5 var(--a-font); } [data-cell] { min-width: 0; container-type: inline-size; }${css}</style>${forms.map((f, i) => `<div data-cell="${f}"><div data-place${look.forms[f].played ? ` style="${ROOM}"` : ''}>${html[i]}</div></div>`).join('')}<script>${oneScript(data, parts, look)}</script>`;
};
/** A page of one kit with all in it, for the tools (plates.mjs, sweep.mjs) and the tests. */
export function bare(data, kit, shown = Object.keys(data.parts), css = '') {
  if (bareValues(kit)) return ownBare(joined(data), kit, shown, css);
  const look = data.looks[kit.look], parts = madeOf(data, shown), forms = formsOf(look, parts).sort((a, b) => look.forms[a].played - look.forms[b].played);
  return `<!doctype html><meta name="viewport" content="width=device-width"><style>${faceRules(data, look, kit, (_, body) => `data:font/woff2;base64,${body}`)}${underCss(data, parts)}${cellOf(data, look, kit)}${values(tokens(kit, look))}${artOf(look, parts)}${drawn(data, look, parts, kit)}${effects(kit, look)}
body { margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; padding: 16px; align-items: start; }${css}</style>${forms.map(f => look.forms[f].html).join('')}<script>${oneScript(data, parts, look)}</script>`;
}

// ---- a theme from values alone ----
/** The whole theme of a person, one file: put another one in its place, and nothing else changes. A box that picks a mode or a size again works the names out again. */
export const themeCss = (kit, made, faces = '') => `/* A theme from values alone. Another one takes the place of this file, and nothing else changes.
   Made with: ${write(kit)} */
${faces}:root, [data-mode], [data-size] {\n${block(made.all)}}
:root, [data-mode] {\n  color-scheme: light;\n${block(made.light)}}
[data-mode="dark"] {\n  color-scheme: dark;\n${block(made.dark)}}\n`;
/** What the base draws of these forms, with no value of a person in it. In the order of base_of() in take.py. */
export function based(look, forms) {
  const own = new Set(forms.flatMap(f => look.forms[f].draw));
  return look.names + Object.entries(look.draw).filter(([name]) => own.has(name)).map(([, css]) => css.replaceAll('¤', look.apart)).join('');
}
/** An instrument fills its box, so a page gives it one with a height. */
export const ROOM = 'display: grid; grid-template: minmax(300px, auto) / minmax(0, 1fr); align-items: stretch;';
/** The markup of these forms on one page: an id that stands in two of them gets the name of its form in the second one. */
export function together(look, forms) {
  const seen = new Set();
  return forms.map(f => {
    let html = look.forms[f].html;
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), twice = new Set(ids.filter(id => seen.has(id)));
    if (twice.size) html = html.replace(/\s(id|for|list|form|href|popovertarget|commandfor|data-opens|data-for|aria-[a-z]+)="([^"]*)"/g, (all, name, value) => ` ${name}="${value.split(' ').map(v => twice.has(v.replace(/^#/, '')) && (name !== 'href' || v[0] === '#') ? `${v}-${f}` : v).join(' ')}"`);
    for (const id of ids) seen.add(id);
    return html;
  });
}

// ---- the texts ----
const FOLLOW = `// light and dark, as the system says. For one of them always: write data-mode="dark" on <html>, and take these lines out
const dark = matchMedia('(prefers-color-scheme: dark)'), follow = () => { document.documentElement.dataset.mode = dark.matches ? 'dark' : 'light'; };
dark.addEventListener('change', follow); follow();`;
const grounds = (kit, { four }) => `background: ${pageOf(four.light, kit)}; }\n[data-mode="dark"] body { background: ${pageOf(four.dark, kit)}; }`;
const faceOf = (kit, made, look) => bareValues(kit) ? made.all['a-font'] : kit.look === 'starter' ? made.light.face : made.light[(LOOKS[kit.look].face ?? [])[0]] ?? Object.values(look.tokens.light).find(v => /^"[\w-]+\//.test(v)) ?? 'sans-serif';
const page = (kit, made, look, cells) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My kit</title>
<link rel="stylesheet" href="look/look.css">
<style>
body { margin: 0; ${grounds(kit, made)}
main { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 24px; max-width: 1160px; margin: 0 auto; padding: 20px; align-items: start; }
h2 { margin: 0 0 6px; font: 14px/1.4 ${faceOf(kit, made, look).replaceAll('"', "'")}; color: ${made.four.light.text}; } [data-mode="dark"] h2 { color: ${made.four.dark.text}; }
</style>
<script>
${FOLLOW}
</script>
</head>
<body>
<main>
${cells}</main>
<script src="parts.js"></script>${kit.tilt ? '\n<script src="look/tilt.js"></script>' : ''}
</body>
</html>
`;

// the smallest page of one's own: one part, its modules, light and dark
const own = (kit, made, cell, form, imports, after) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My page</title>
<link rel="stylesheet" href="look/look.css">
<style>
body { max-width: 480px; margin: 0 auto; padding: 20px; ${grounds(kit, made)}
</style>

<!-- from look/markup/${form}.html. The box with data-cell stays: the look begins there -->
${cell}
${kit.tilt ? '<script src="look/tilt.js"></script>\n' : ''}<script type="module">
${imports}import { mount } from './lib/core.js';
mount(document);
${after}document.addEventListener('partchange', e => console.log(e.target.dataset.part, e.detail));

${FOLLOW}
</script>
</html>
`;

const nameOf = kit => bareValues(kit) ? 'values alone' : kit.look === 'starter' ? 'the starter' : `the theme ${kit.look}`;
const facesOf = (data, kit, look) => [...Object.keys(look.files).filter(f => f.endsWith('.txt') && kit.look !== 'starter').map(f => `look/${f}`), ...licenceOf(data, kit) ? [`look/fonts/${licenceOf(data, kit)[0]}`] : []];
const licenceOf = (data, kit) => data.faces[kit.face === 'own' ? ['starter', 'own'].includes(kit.look) ? 'inter' : '' : kit.face]?.licence;
const readme = (data, kit, look, parts) => `# My kit

1. Open \`index.html\`: ${parts.length} components, drawn from ${nameOf(kit)}, light and dark as your system says. It opens from your disk, with \`parts.js\`: that is \`lib/\` in one file.
2. A page of your own begins with \`own-page.html\`: one component, the style sheet, the modules, light and dark. Modules need a server: \`python3 -m http.server\` here, then open http://localhost:8000/own-page.html
3. One more component: copy its file from \`look/markup/\` whole, with the box \`data-cell\`, and import its module from \`lib/\`, or from \`lib/instruments/\`.
4. The words are a demo. Change them, and keep each \`data-part\` and \`data-el\`: the script finds the elements by them.
5. \`look/\` is yours: \`look.css\` begins with your values, and the effects are at its end.${kit.tilt ? ' `tilt.js` makes a card lean to the finger; without it all else is the same.' : ''}
6. \`lib/\` is the library. Do not edit it. In a clone of https://github.com/${data.repo} this names each file that is not as it was: \`python3 ui/take.py --check <this folder>/lib\`
7. A component makes no sound and stores nothing: your page listens to \`partchange\`.
8. \`DESIGN.md\` tells a coding agent your colours, sizes and rules.
9. To change the kit, open "Make your kit" with this after the address: \`#${write(kit)}\`
10. MIT licence, in \`lib/LICENSE\`. ${facesOf(data, kit, look).length ? `These have their own, and it stays with them: ${facesOf(data, kit, look).map(f => `\`${f}\``).join(', ')}.` : ''}${Object.values(look.forms).some(f => f.html.includes('data-credit')) ? ' Keep the attribute `data-credit` on a drawing: it names who made it.' : ''}
`;

const ownReadme = (data, kit, parts) => `# My kit

1. Open \`index.html\`: ${parts.length} components in your theme, light and dark as your system says. It opens from your disk, with \`parts.js\`: that is \`lib/\` in one file.
2. In a page of your own: link \`look/look.css\` and then \`look/theme.css\`, copy the markup of a component from \`look/markup/\`, and import its module from \`lib/\`, or from \`lib/instruments/\`. \`own-page.html\` shows it with one. Modules need a server: \`python3 -m http.server\` here, then open http://localhost:8000/own-page.html An instrument fills its box: give that one a height, as \`.room\` in \`index.html\`.
3. **Another theme:** make it on the page, and put its \`look/theme.css\` in the place of this one, with its \`look/fonts/\`. Nothing else changes.
4. The words are a demo. Change them, and keep each \`data-part\` and \`data-el\`: the script finds the elements by them.
5. \`lib/\` is the library. Do not edit it. In a clone of https://github.com/${data.repo} this names each file that is not as it was: \`python3 ui/take.py --check <this folder>/lib\`
6. A component makes no sound and stores nothing: your page listens to \`partchange\`.
7. \`DESIGN.md\` tells a coding agent your colours, sizes and rules.
8. To change this theme, open "Make your kit" with this after the address: \`#${write(kit)}\`
9. MIT licence, in \`lib/LICENSE\`.${licenceOf(data, kit) ? ` The typeface has its own, and it stays with it: \`look/fonts/${licenceOf(data, kit)[0]}\`.` : ''}
`;

function design(data, kit, look, made, parts) {
  const four = made.four, set = mode => Object.entries(four[mode]).map(([n, v]) => `    ${n}: "${v}"\n`).join('');
  const roles = mode => ['primary: accent', 'surface: ground', 'on-surface: text', 'outline: line'].map(r => { const [to, from] = r.split(': '); return `    ${to}: "{colors.${mode}.${from}}"\n`; }).join('');
  const face = JSON.stringify(faceOf(kit, made, look).replaceAll('kit/', '').replaceAll(`"${kit.look}/`, '"')), first = kit.lead === 'main' ? 'accent' : 'text', plain = kit.look === 'starter';
  const says = {
    depth: { flat: '', raised: `A button and a card stand up by ${kit.height} of 10: a light edge and a dark one.`, pressed: `A button and a card lie in the ground, ${kit.height} of 10 deep.`, floating: `A button and a card float over the ground, ${kit.height} of 10 high.` }[kit.depth],
    shadow: { none: '', soft: 'The shadow is soft.', long: 'The shadow is long, in the main colour, and fades.', hard: 'The shadow is hard, in the colour of the words.', coloured: 'The shadow is soft, in the main colour.', glow: 'A thing glows in the main colour.' }[kit.shadow],
    thick: kit.thick ? `A button is ${kit.thick} px thick, and a press pushes it down.` : '', lean: kit.lean ? 'A card is seen from the side; a surface that a finger plays on is not.' : '', tilt: kit.tilt ? 'A card leans to the finger that is on it.' : '',
    surface: kit.surface === 'matt' ? '' : `The surface is ${{ gloss: 'glossy', glass: 'like glass', metal: 'like metal', paper: 'like paper', lines: 'of thin lines, as on an old screen' }[kit.surface]}. It goes the way of the ground and never the way of the ink, so words stay readable.`,
    edge: kit.edge ? 'The edge glows in the main colour.' : '', blend: kit.blend === 'two' ? `Two colours go over it, the main one and #${kit.second}.` : '',
  };
  const effect = Object.values(says).filter(Boolean).join(' ');
  return `---
version: "alpha"
name: "my-kit"
description: "A kit from ${nameOf(kit)}, made with the page Make your kit."
colors:
  light:
${roles('light')}${set('light')}  dark:
${roles('dark')}${set('dark')}typography:
  body:
    fontFamily: ${face}
    fontSize: "${plain ? made.light.normal : '16px'}"
    fontWeight: 400
rounded:
  corner: "${kit.corner}px"
components:
  page:
    backgroundColor: "{colors.light.ground}"
    textColor: "{colors.light.text}"${plain ? `
  button-first:
    backgroundColor: "{colors.light.${first}}"
    textColor: "{colors.light.ground}"
    rounded: "{rounded.corner}"` : ''}
---

# My kit

## Overview

${plain ? 'One drawing, that of the starter of the library, with the values above.' : `${look.line} ${bareValues(kit) ? 'The library draws, and the values are of this kit.' : `The drawing is that of the theme ${kit.look}, with the values of this kit.`}`} All values are custom properties ${bareValues(kit) ? 'in \`look/theme.css\`' : 'at the top of \`look/look.css\`'}.

## Colors

- **primary** is \`accent\`, the main colour. No decoration.
- **surface** is \`ground\`: what is behind everything.
- **on-surface** is \`text\`: the words.
- **outline** is \`line\`: rules and edges.

Words on the ground have ${ratio(four.light.text, four.light.ground).toFixed(1)}:1 by day and ${ratio(four.dark.text, four.dark.ground).toFixed(1)}:1 by night.${plain || bareValues(kit) ? '' : ' The theme has more colours than these: they are in `look/look.css`, by their names.'}

## Typography

${kit.face === 'own' ? `The typeface is that of ${nameOf(kit)}.` : `${FACES[kit.face].word}.${FACES[kit.face].single && FACES[kit.face].file ? ' There is one weight: a name is larger, and what is chosen has a plate or a line.' : ''}`} ${plain ? `Three sizes: ${made.light.small}, ${made.light.normal}, ${made.light.large}.` : 'The sizes are drawn in the components.'}${kit.size === 100 ? '' : ` All of it is ${kit.size} % of the drawing.`}

## Layout

A part takes the width of the place that your page gives it. What one presses is 44 by 44 px or more.

## Elevation & Depth

${effect || `As ${nameOf(kit)} is drawn, and no effect more.`}

## Components

Take the markup of a part from \`look/markup/\`, and its behaviour from \`lib/\`.

${parts.map(p => `- **${p}**: ${data.parts[p].what}`).join('\n')}

## Do's and Don'ts

- Use the colours by their role. Do not add one.
- Do not say a state with colour alone.
- Do not take the focus mark away.
- With \`prefers-reduced-motion\` nothing tilts and nothing springs.
`;
}

// ---- the kit ----
const bytesOf = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
/** All files of a kit: Map of name -> bytes. The same kit and the same parts give the same bytes. */
export function files(data, kit, chosen) {
  if (bareValues(kit)) return ownFiles(joined(data), kit, chosen);
  const look = data.looks[kit.look], parts = madeOf(data, chosen), named = parts.filter(p => p in data.parts), made = tokens(kit, look), out = new Map(), put = (name, body) => out.set(name, typeof body === 'string' ? utf8.encode(body) : body);
  const forms = formsOf(look, parts), hashes = {}, markup = f => look.forms[f].html;
  const shown = [...forms.filter(f => !look.forms[f].played), ...forms.filter(f => look.forms[f].played)], title = f => f[0].toUpperCase() + f.slice(1).replaceAll('-', ' ');
  put('README.md', readme(data, kit, look, named));
  put('index.html', page(kit, made, look, shown.map(f => `<section>\n<h2>${title(f)}</h2>\n${markup(f)}</section>\n`).join('')));
  const one = shown[0], worn = look.scripts[one] ? look.forms[one].of[0] : '', needs = [look.forms[one].of].flat();
  put('own-page.html', own(kit, made, markup(one), one, needs.filter(p => isPlayed(data, p) || `${p}.js` in data.lib).map(p => `import './lib/${isPlayed(data, p) ? 'instruments/' : ''}${p}.js';\n`).join(''), worn ? `import { wear } from './lib/instruments/${worn}.js';\nimport { look } from './look/${one}.js';\nwear(document.querySelector('[data-part="${worn}"]'), look);\n` : ''));
  put('parts.js', oneScript(data, parts, look));
  put('DESIGN.md', design(data, kit, look, made, named));
  put('look/look.css', `${under(data, parts).map(n => `@import "../lib/${n}";\n`).join('')}/* My kit: ${write(kit)} */\n${faceRules(data, look, kit, file => `fonts/${file}`)}${cellOf(data, look, kit)}${values(made)}${artOf(look, parts)}${drawn(data, look, parts, kit)}${effects(kit, look) ? `/* The effects */\n${effects(kit, look)}\n` : ''}`);
  if (kit.tilt) put('look/tilt.js', data.tilt);
  for (const f of forms) put(`look/markup/${f}.html`, markup(f));
  // a script of the look that belongs to no form draws in all of them (the posters of rstr)
  for (const [name, body] of Object.entries(look.scripts)) if (forms.includes(name) || !(name in look.forms)) { put(`look/${name}.js`, body); if (look.types[name]) put(`look/${name}.d.ts`, look.types[name]); }
  // the typefaces with their licences, and the licence of a drawing by somebody else
  if (kit.look !== 'starter') for (const [name, [plain, body]] of Object.entries(look.files)) put(`look/${name}`, plain ? body : bytesOf(body));
  const face = data.faces[kit.face === 'own' ? ['starter', 'own'].includes(kit.look) ? 'inter' : '' : kit.face];
  if (face) { put(`look/fonts/${face.licence[0]}`, face.licence[1]); for (const [, file, body] of face.files) put(`look/fonts/${file}`, bytesOf(body)); }
  for (const name of sorted(chosen.flatMap(p => data.parts[p].files))) { put(`lib/${name}`, data.lib[name]); hashes[name] = sha256(out.get(`lib/${name}`)); }
  put('lib/lock.json', `${JSON.stringify({ repo: data.repo, path: data.path, ...data.tag ? { tag: data.tag } : {}, commit: data.commit, files: hashes }, null, 2)}\n`);
  return out;
}

/** The kit of a theme from values alone. The markup has no box and no class, so it goes into a page as it is; `look/theme.css` is all that is of the person. */
function ownFiles(data, kit, chosen) {
  const look = data.looks.own, parts = madeOf(data, chosen), named = parts.filter(p => p in data.parts), made = tokens(kit, look), out = new Map(), put = (name, body) => out.set(name, typeof body === 'string' ? utf8.encode(body) : body), hashes = {};
  const forms = formsOf(look, parts), title = f => f[0].toUpperCase() + f.slice(1).replaceAll('-', ' '), face = data.faces[kit.face === 'own' ? 'inter' : kit.face], tops = look.groups.map(([name, of]) => [name, of.filter(f => forms.includes(f))]).filter(([, of]) => of.length);
  const html = new Map(), all = tops.flatMap(([, of]) => of); together(look, all).forEach((text, i) => html.set(all[i], text));
  const head = title => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="look/look.css">
<link rel="stylesheet" href="look/theme.css">
<style>
body { margin: 0; background: var(--a-page); color: var(--a-ink); font: var(--a-size)/1.5 var(--a-font); }
main { max-width: 1160px; margin: 0 auto; padding: 24px; }`;
  const mode = `<script>\n${FOLLOW}\n</script>\n</head>\n<body>\n`;
  put('README.md', ownReadme(data, kit, named));
  put('index.html', `${head('My kit')}
main > div { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: 48px 32px; align-items: start; }
section { min-width: 0; container-type: inline-size; contain: layout; }
/* an instrument fills its box, so the box has a height */
.room { ${ROOM} }
/* and what an app has at the edge of its window stands at the edge of its box here */
section:is([data-form="floating-button"], [data-form="foot-bar"]) { min-height: 160px; } section[data-form="side-nav"] { min-height: 420px; }
h2 { margin: 64px 0 24px; font: 600 var(--a-size-head)/1.2 var(--a-font-head); }
h3 { margin: 0 0 12px; font: var(--a-size-small)/1.4 var(--a-font); color: var(--a-quiet); }
</style>
${mode}<main>
${tops.map(([name, of]) => `<h2>${name}</h2>\n<div>\n${of.map(f => `<section data-form="${f}">\n<h3>${title(f)}</h3>\n${look.forms[f].played ? `<div class="room">\n${html.get(f)}</div>\n` : html.get(f)}</section>\n`).join('')}</div>\n`).join('')}</main>
<script src="parts.js"></script>
</body>
</html>
`);
  const one = all[0], needs = [look.forms[one].of].flat();
  const box = look.forms[one].played, gives = needs.filter(p => look.given[p] && p !== 'scenes');     // the frames of scenes come from an engine of the app
  put('own-page.html', `${head('My page')}${box ? `\n/* an instrument fills its box, so the box has a height */\n.room { ${ROOM} }` : ''}\n</style>\n${mode}<main>\n<!-- from look/markup/${one}.html -->\n${box ? `<div class="room">\n${look.forms[one].html}</div>\n` : look.forms[one].html}</main>
<script type="module">
${needs.filter(p => isPlayed(data, p) || `${p}.js` in data.lib).map(p => `import './lib/${isPlayed(data, p) ? 'instruments/' : ''}${p}.js';\n`).join('')}import { mount } from './lib/core.js';
${gives.map(p => `import * as ${p.replaceAll('-', '_')} from './lib/${isPlayed(data, p) ? 'instruments/' : ''}${p}.js';\n`).join('')}mount(document);
${gives.map(p => `// an example, so that it shows something. Your app gives its own\nfor (const el of document.querySelectorAll('[data-part="${p}"]')) { const { fits } = ${p.replaceAll('-', '_')}; ${look.given[p].map(([call, value]) => `${p.replaceAll('-', '_')}.${call}(el, ${value});`).join(' ')} }\n`).join('')}document.addEventListener('partchange', e => console.log(e.target.dataset.part, e.detail));
</script>
</body>
</html>
`);
  put('parts.js', oneScript(data, parts, look));
  put('DESIGN.md', design(data, kit, look, made, named));
  put('look/theme.css', themeCss(kit, made, faceRules(data, look, kit, file => `fonts/${file}`)));
  put('look/look.css', `${under(data, parts).map(n => `@import "../lib/${n}";\n`).join('')}${based(look, forms)}${data.forced}`);
  for (const f of forms) put(`look/markup/${f}.html`, look.forms[f].html);
  if (face) { put(`look/fonts/${face.licence[0]}`, face.licence[1]); for (const [, file, body] of face.files) put(`look/fonts/${file}`, bytesOf(body)); }
  for (const name of sorted(chosen.flatMap(p => data.parts[p].files))) { put(`lib/${name}`, data.lib[name]); hashes[name] = sha256(out.get(`lib/${name}`)); }
  put('lib/lock.json', `${JSON.stringify({ repo: data.repo, path: data.path, ...data.tag ? { tag: data.tag } : {}, commit: data.commit, files: hashes }, null, 2)}\n`);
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
