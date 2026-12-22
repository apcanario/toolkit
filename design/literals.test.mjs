import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import stylelint from 'stylelint';
import config from './stylelint.config.mjs';
import { check, colours, strings } from './literals.mjs';

const found = src => strings(src).flatMap(s => colours(s.text));

test('a colour in a string is found, in each way to write one', () => {
  for (const [src, want] of [
    ["ctx.fillStyle = '#ff0000'", '#ff0000'], ['const a = "tomato"', 'tomato'], ['g.addColorStop(0, "rgba(0,0,0,.5)")', 'rgba(0,0,0,.5)'],
    ['x = `<p style="color: navy">`', 'navy'], ['x = `a ${b ? `${c} #123` : 0} d`', '#123'], ['x = `hsl(${h} 50% 50%)`', 'hsl('],
    ["css = `\n.a { border: 1px solid red }\n`", 'red'], ["<p>Don't</p>; a = '#abc'", '#abc'], ["r = /['\"]/; a = '#abc'", '#abc'],
    ["m = 'color-mix(in srgb, var(--a) 5%, #000)'", '#000'], ['a = b / c; d = "#fff"', '#fff'], ["m = 'color-mix(in srgb, red, var(--b))'", 'red'], ["m = 'light-dark(white, var(--b))'", 'white'],
  ]) assert.deepEqual(found(src), [want], src);
});

test('what is no hard-coded colour is left alone', () => {
  for (const src of ["// '#ff0000'", "/* 'red' */ x = 1", "a = 'a red car'", "el.href = '#section'", "p.getPropertyValue('--ks-accent')", "s = 'var(--ks-red)'",
    "s = 'color-mix(in srgb, var(--a) 5%, var(--b))'", 'this.#fade = 1', "r = /#fff/", "s = 'border: var(--tan)'"]) assert.deepEqual(found(src), [], src);
});

test('the allow list: a reason is needed, and an entry that matches nothing fails', () => {
  const dir = mkdtempSync(join(tmpdir(), 'literals-'));
  try {
    writeFileSync(join(dir, 'a.ts'), "\nx = '#ff0000';\n");
    const say = allow => check([dir], allow, dir).out;
    assert.deepEqual(say([]), ['a.ts:2 the colour #ff0000 is a literal; read a token']);
    assert.deepEqual(say([{ file: 'a.ts', value: '#ff0000', reason: 'the print shop asks for this ink' }]), []);
    assert.match(say([{ file: 'a.ts', value: '#ff0000' }])[0], /no reason/);
    assert.match(say([{ file: 'a.ts', value: '#ff0000', reason: 'the print shop asks for this ink' }, { file: 'a.ts', value: 'red', reason: 'an old entry of a file' }])[0], /matches nothing/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// the names of the samples are defined by no file; test_design.py tests that rule
const rules = { ...config.rules, 'no-unknown-custom-properties': null };
const lint = async code => (await stylelint.lint({ code, config: { ...config, rules } })).results[0].warnings.map(w => w.rule);
test('CSS: a literal fails for colour, type, space, radius and shadow, also where the plugin does not look', async () => {
  for (const css of ['color: #ff0000', 'color: red', 'color: rgb(0 0 0)', 'font-size: 16px', 'font-weight: 700', 'font-family: Arial', 'line-height: 1.4', 'padding: var(--a) 13px', 'margin: -4px',
    'gap: 1rem', 'border-radius: 4px', 'border: 1px solid var(--a)', 'box-shadow: 0 1px 2px var(--a)', 'padding: calc(var(--a) + 13px)', 'padding: var(--a, 13px)',
    'background: linear-gradient(red, var(--b))', '--mine: 13px', '--mine: #fff', 'fill: tomato'])
    assert.notDeepEqual(await lint(`.a { ${css}; }`), [], css);
});
test('CSS: a token passes', async () => {
  for (const css of ['color: var(--ks-fg)', 'font: var(--w) var(--s) / var(--l) var(--f)', 'padding: var(--a) 0', 'margin: 0 auto', 'margin: calc(-1 * var(--a))', 'border: var(--w) solid var(--c)',
    'border: 0', 'box-shadow: var(--s)', 'background: linear-gradient(var(--a), var(--b))', 'padding: max(var(--a), env(safe-area-inset-bottom))', 'color: inherit', 'inline-size: 40px', 'color: color-mix(in srgb, var(--a) 5%, var(--b))'])
    assert.deepEqual(await lint(`.a { ${css}; }`), [], css);
});
test('CSS: a disable comment needs a reason', async () => {
  assert.deepEqual(await lint('.a {\n /* stylelint-disable-next-line color-no-hex, scale-unlimited/declaration-strict-value -- the ink of the print shop */\n color: #fff; }'), []);
  assert.notDeepEqual(await lint('.a {\n /* stylelint-disable-next-line color-no-hex, scale-unlimited/declaration-strict-value */\n color: #fff; }'), []);
});
