// The code of a text (ui/lib/qr-code.js) beside that of another encoder, segno: all 20 sizes at each of the four levels, filled to the last byte. docs/plans/ar-18/read-42.py --segno writes what is compared here. That a decoder reads the drawn component: tests/lib-qr-code.spec.ts.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { codeOf, pathOf } from './lib/qr-code.js';

const SEGNO = JSON.parse(readFileSync(new URL('../docs/plans/ar-18/qr-from-segno.json', import.meta.url), 'utf8'));
test('each square is that of another encoder', () => {
  assert.equal(new Set(SEGNO.map(([level, v]) => level + v)).size, 80);
  for (const [level, v, mask, length, sum] of SEGNO) {
    const code = codeOf(Array.from({ length }, (_, i) => String.fromCharCode(97 + (i * 7 + v) % 26)).join(''), level, mask);
    assert.deepEqual([code.level, code.version, code.mask], [level, v, mask]);
    assert.equal(createHash('sha256').update(code.rows.map(r => r.join('')).join('\n')).digest('hex').slice(0, 16), sum, `${level} ${v}, mask ${mask}`);
  }
});
test('the longest text of each level, and one letter more', () => {
  for (const [level, most] of [['L', 858], ['M', 666], ['Q', 482], ['H', 382]]) { assert.equal(codeOf('x'.repeat(most), level).version, 20); assert.equal(codeOf('x'.repeat(most + 1), level), null); }
  assert.equal(codeOf('é'.repeat(333)).version, 20, 'bytes are counted, and not letters'); assert.equal(codeOf('é'.repeat(334)), null);
});
test('it gets a better level where that makes it no larger, never a worse one, and a level that is none is M', () => {
  assert.deepEqual([codeOf('a', 'L').level, codeOf('a').version], ['H', 1]); assert.equal(codeOf('x'.repeat(14)).level, 'M'); assert.equal(codeOf('x'.repeat(8), 'H').version, 2);
  assert.deepEqual(codeOf('x'.repeat(14), 'Z'), codeOf('x'.repeat(14), 'M'));
});
test('the path has each dark square, and four squares of free ground round them', () => {
  const code = codeOf('https://example.org/menu'), { d, box, count } = pathOf(code), size = code.rows.length, seen = code.rows.map(r => r.map(() => 0));
  for (const [, x, y, wide] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) for (let i = 0; i < +wide; i++) seen[+y][+x + i]++;
  assert.deepEqual(seen, code.rows); assert.equal(box, `-4 -4 ${size + 8} ${size + 8}`); assert.equal(count, size + 8);
});
