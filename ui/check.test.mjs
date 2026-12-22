// Each planted fault is caught; the real files are clean.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkAll, checkBase, checkCopy, checkKitCss, checkKitJs, checkTokens, names, semantic } from './check.mjs';

const here = fileURLToPath(new URL('.', import.meta.url)), read = f => readFileSync(join(here, f), 'utf8');
const css = read('kit.css'), js = read('kit.js'), base = read('tokens/base.css'), rdr = read('tokens/rdr.css'), plain = read('tokens/plain.css');
const swap = (s, a, b) => { assert.ok(s.includes(a), `the test's own text is gone: ${a}`); return s.replace(a, b); };

test('the contract has 93 names and 14 semantic names', () => { assert.equal(names.length, 93); assert.equal(new Set(names).size, 93); assert.equal(semantic.length, 14); });
test('the kit is clean', () => assert.deepEqual(checkAll(), []));

const inCss = decl => checkKitCss(css + `\n@layer kit.components { .k-x { ${decl} } }`);
for (const decl of ['color: #f00', 'color: red', 'color: rgb(1 2 3)', 'color: oklch(.5 .1 20)', 'background: linear-gradient(to right, White, var(--k-card-bg))',
  'background: var(--k-card-bg, #fff)', 'font-family: Arial', 'font: inherit serif', 'font-weight: 700', 'font-size: 12px', 'font-size: large', 'line-height: 1.4',
  'letter-spacing: .1em', 'text-transform: uppercase', 'margin: 0 4px', 'padding: 1rem', 'padding: 10%', 'inline-size: 20vw', 'gap: .5em', 'border-radius: 50%', 'border-radius: 4px',
  'border: 1px solid', 'border: thin solid', 'box-shadow: 0 0 0 1px currentcolor', 'box-shadow: inset 0 0 0 var(--k-hit) black', 'transition: scale .2s', 'opacity: .5', 'scale: .9',
  'color: CanvasText', 'content: "x"; color: #abc',
  // from the review of step G6
  'font-family: var(--k-control-font, Arial)', 'font-weight: var(--k-control-weight, 700)', 'opacity: var(--k-disabled-opacity, .4)', 'scale: var(--k-press-scale, .9)',
  '--_f: Arial', '--_w: 700', '--_o: .4', '--_r: 50%', 'rotate: 4deg', 'transform: scale(1.1)', 'text-decoration: underline', 'mix-blend-mode: multiply', '-webkit-text-stroke: thin',
  'outline: thick solid var(--k-card-fg)', 'border: var(--k-card-border) dashed', 'min-block-size: calc(var(--k-hit) * 1.37)', 'font: var(--k-control-size) large serif',
  // from the last read of step G6
  'content: "\\2713"', 'column-rule: thin solid buttonborder', 'scrollbar-color: canvastext canvas', 'color: accentcolor', 'list-style: square', 'clip-path: circle()', 'mask-image: linear-gradient(to top, transparent, currentcolor)',
  'text-emphasis: dot', 'zoom: 2', 'aspect-ratio: 2 / 1'])
  test(`a literal in kit.css fails: ${decl}`, () => assert.ok(inCss(decl).length > 0));
for (const decl of ['color: inherit', 'padding: 0', 'border: none', 'inline-size: 100%', 'margin: 0 auto', 'content: none', 'list-style: none', 'flex: 1', 'grid-template-columns: minmax(0, 1fr)', 'margin: calc((100% - var(--k-hit)) / 2)', 'padding: var(--k-card-pad)'])
  test(`structure in kit.css passes: ${decl}`, () => assert.deepEqual(inCss(decl), []));

test('the one allowed literal holds for its own rule only', () => assert.ok(inCss('font-size: max(16px, var(--k-control-size))').length));
test('a name that is not in the contract fails', () => assert.match(inCss('color: var(--k-button-colour)').join(), /--k-button-colour is not in the contract/));
test('a semantic name in a component fails', () => assert.match(inCss('color: var(--ks-accent)').join(), /--ks-accent is not in the contract/));
test('a name that no component reads fails', () => assert.match(checkKitCss(css.replaceAll('var(--k-tab-radius)', '0')).join(), /--k-tab-radius is in the contract and no component reads it/));

const inJs = line => checkKitJs(`${js}\n${line}`);
for (const line of ["const c = '#ff0000';", 'const c = "red";', "const w = '12px';", "const t = `.3s`;", "el.style.color = x;", "el.style.setProperty('--k-hit', x);", 'el.style.cssText = x;',
  "el.setAttribute('style', x);", 'el.animate(x);', 'el.appendChild(x);', 'el.innerHTML = x;', "el.textContent = 'x';", 'el.remove();',
  // from the review of step G6
  "const f = 'Arial';", 'const w = `${n}px`;', 'const { style } = el;', 'el.attributeStyleMap.set(a, b);', "set(el, 'style', x);", 'el.append (x);', "el['append'](x);",
  'el.textContent += x;', 'el.setHTMLUnsafe(x);', 'a.moveBefore(b, c);',
  // from the last read of step G6
  'out.value = text;', "a.text = 'x';", 'x.outerText = y;', 'new Text(x);', 'new Option(x);', 't.insertRow();', 'range.deleteContents();', 'x.normalize();', "x.attachShadow({ mode: 'open' });", 'document.write(x);', "x['textContent'] = y;"])
  test(`a look or a node made in kit.js fails: ${line}`, () => assert.ok(inJs(line).length > 0));

test('a missing name in the base file fails', () => assert.match(checkBase(swap(base, '--k-hit: 44px;', '')).join(), /--k-hit is missing/));
test('an extra name in the base file fails', () => assert.match(checkBase(swap(base, '--k-hit: 44px;', '--k-hit: 44px; --k-hitt: 1px;')).join(), /--k-hitt: extra/));
test('a missing semantic name fails', () => assert.match(checkTokens(plain.replaceAll(/--ks-danger: [^;]+;/g, ''), 'x').join(), /--ks-danger is missing/));
test('an extra name in a token file fails', () => assert.match(checkTokens(swap(rdr, '--k-gap: 8px;', '--k-choice-space: 8px;'), 'x').join(), /--k-choice-space: extra/));
test('a token file that sets --k-accent fails', () => assert.match(checkTokens(swap(rdr, '--k-gap: 8px;', '--k-accent: red;'), 'x').join(), /on one element/));
test('a token file outside the layer fails', () => assert.match(checkTokens(swap(plain, '@layer kit.tokens {', '@media all {'), 'x').join(), /outside the layer/));
test('a value without its source line fails', () => assert.match(checkTokens(swap(rdr, '--k-gap: 8px;           /* :32 */', '--k-gap: 8px;'), 'x').join(), /--k-gap: no source line/));
test('a component value on :root alone fails', () => assert.match(checkTokens(swap(rdr, ':root, .k-accent {', ':root {'), 'x').join(), /does not name \.k-accent/));

const kind = (name, value, source = plain) => checkTokens(source.replace(new RegExp(`${name}: [^;]+;`), `${name}: ${value};`), 'x').join('\n');
const G = 'linear-gradient(red, blue)';
for (const n of ['accent', 'line', 'fg', 'muted', 'on-accent', 'danger']) test(`a gradient for --ks-${n} fails`, () => assert.match(kind(`--ks-${n}`, G), new RegExp(`--ks-${n}: .* not of the kind colour`)));
for (const [n, v] of [['--ks-radius', 'banana'], ['--ks-radius', '0'], ['--ks-radius', '1px 2px'], ['--ks-border', '1px solid'], ['--ks-accent', 'banana'], ['--ks-accent', '#12'], ['--ks-accent', 'none'], ['--ks-shadow', '4px'],
  ['--ks-shadow', 'red'], ['--ks-ease', 'fast'], ['--ks-ease', '.2'], ['--ks-font', '12px'], ['--ks-bg', '12px'], ['--ks-bg', 'banana']])
  test(`the wrong kind fails: ${n}: ${v}`, () => assert.match(kind(n, v), new RegExp(`${n}: .* not of the kind`)));
for (const [n, v] of [['--ks-bg', G], ['--ks-surface', `${G}, #fff`], ['--ks-accent', 'oklch(.6 .2 250)'], ['--ks-accent', 'color-mix(in srgb, rgb(1 2 3) 20%, red)'], ['--ks-radius', 'calc(2px + .5rem)'], ['--ks-shadow', 'inset 0 0 0 1px red, 0 2px 4px rgb(0 0 0 / .2)'], ['--ks-ease', '0s']])
  test(`the right kind passes: ${n}: ${v}`, () => assert.equal(kind(n, v), ''));
for (const [n, v] of [['--k-gap', 'banana'], ['--k-card-pad', '1px solid'], ['--k-control-size', '0'], ['--k-disabled-opacity', '1.5'], ['--k-slider-columns', 'wide'], ['--k-chip-on-fg', G], ['--k-focus-ring', '1px']])
  test(`the wrong kind of a component name fails: ${n}: ${v}`, () => assert.match(kind(n, v, rdr), new RegExp(`${n}: .* not of the kind`)));
test('@import in kit.css fails', () => assert.match(checkKitCss(`@import url(x.css);\n${css}`).join(), /@import/));
test('a name that reads itself fails, alone and in a circle', () => {
  assert.match(kind('--ks-fg', 'var(--ks-fg)'), /--ks-fg: reads itself in a circle/);
  assert.match(checkTokens(plain.replace(/--ks-fg: [^;]+;/, '--ks-fg: var(--ks-muted);').replace(/--ks-muted: [^;]+;/, '--ks-muted: var(--ks-fg);'), 'x').join(), /reads itself in a circle/);
});
for (const [n, v] of [['--k-focus-ring', 'none'], ['--k-focus-ring', '0'], ['--k-focus-ring', '0px solid red'], ['--ks-border', '-1px'], ['--k-hit', '-44px'], ['--k-button-pad', '-10px'], ['--k-button-pad', '4px -10px'], ['--k-gap', '-1px'], ['--k-card-border', '-1px solid red'], ['--ks-font', '""']])
  test(`the wrong kind fails: ${n}: ${v}`, () =>
    assert.match(n.startsWith('--ks-') ? kind(n, v) : checkTokens(`${plain}\n@layer kit.tokens { :root, .k-accent { ${n}: ${v}; } }`, 'x').join(), new RegExp(`${n}: .* not of the kind`)));
test('an offset may be under 0, and calc may subtract', () => assert.deepEqual(checkTokens(`${plain}\n@layer kit.tokens { :root, .k-accent { --k-focus-offset: -8px; --k-gap: calc(10px - 2px); --k-hit: calc(-1 * -44px); } }`, 'x'), []));
test('a wrong value in the dark block only fails', () => assert.match(checkTokens(plain.replaceAll('--ks-accent: #8ab0ff;', '--ks-accent: linear-gradient(red, blue);'), 'x').join(), /--ks-accent/));

test('a copy that differs by one byte fails, and the command exits 1', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kit-'));
  for (const [a, b] of [['kit.css', 'kit.css'], ['kit.js', 'kit.js'], ['tokens/base.css', 'base.css']]) cpSync(join(here, a), join(dir, b));
  assert.deepEqual(checkCopy(dir), []);
  writeFileSync(join(dir, 'kit.css'), css + ' ');
  const run = spawnSync(process.execPath, [join(here, 'check.mjs'), '--copy', dir], { encoding: 'utf8' });
  assert.equal(run.status, 1); assert.match(run.stdout, /kit\.css: not the same/);
});
