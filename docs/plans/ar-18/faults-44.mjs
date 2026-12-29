#!/usr/bin/env node
// Planted faults in the bars of a chart: each must make a test of ui/tests/lib-chart.spec.ts red. The scale alone is tested in ui/scale.test.mjs, and the faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-44.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHART = 'lib-chart';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "bars begin near the smallest", in: CHART, file: "chart.js", from: "least: bars ? 0 : least", to: "least", test: "bars have the numbers" },
  { name: "an empty cell is a bar", in: CHART, file: "chart.js", from: "there = order.filter(i => value(i) !== null)", to: "there = order", test: "a pile: the main" },
  { name: "0 has no line", in: CHART, file: "chart.js", from: "level('zero', i, a, b, 0)", to: "void 0", test: "bars have the numbers" },
  { name: "a bar of 0 for each gap", in: CHART, file: "scale.js", from: "  return null;\n}\n/** The table", to: "  return 0;\n}\n/** The table", test: "bars have the numbers" },
  { name: "the bars stand on each other with no pile", in: CHART, file: "chart.js", from: "k = pile ? 0 : i,", to: "k = 0,", test: "bars have the numbers" },
  { name: "the foot under 0 looks as the ground", in: CHART, file: "chart.js", from: "n === scale.from && !bars", to: "n === scale.from", test: "bars have the numbers" },
  { name: "the main one is not on the ground", in: CHART, file: "chart.js", from: "if (pile) order.sort((a, b) => lines[b].main - lines[a].main);", to: "", test: "a pile: the main" },
  { name: "a pile takes what is under 0 off its top", in: CHART, file: "chart.js", from: "!pile ? 0 : v < 0 ? down : up", to: "!pile ? 0 : up + down", test: "a pile: the main" },
  { name: "the scale forgets the sum", in: CHART, file: "chart.js", from: "isPile(el) && all.length ?", to: "false ?", test: "a pile: the main" },
  { name: "a pile that lacks a number looks whole", in: CHART, file: "chart.js", from: "level('lack',", to: "void (", test: "a pile: the main" },
  { name: "a pile of 0 is not there", in: CHART, file: "chart.js", from: "there.every(o => !value(o)) && i === there[0]", to: "false", test: "a pile: the main" },
  { name: "a long name is on one line", in: CHART, file: "chart.css", from: "white-space: normal; overflow-wrap: anywhere;", to: "", test: "lying bars: a long name is whole" },
  { name: "down is the row before", in: CHART, file: "chart.js", from: "ArrowDown: 1, ArrowUp: -1", to: "ArrowDown: -1, ArrowUp: 1", test: "lying bars: a long name is whole" },
  { name: "a page of the keyboard goes the other way", in: CHART, file: "chart.js", from: "PageDown: 2, PageUp: -2", to: "PageDown: -2, PageUp: 2", test: "lying bars: a long name is whole" },
  { name: "the mouse is read across", in: CHART, file: "chart.js", from: "lies(el) ? e.clientY - box.top : e.clientX - box.left", to: "e.clientX - box.left", test: "lying bars: a long name is whole" },
  { name: "nothing says that it goes down", in: CHART, file: "chart.js", from: "set(hand, 'aria-orientation', 'vertical')", to: "void 0", test: "lying bars: a long name is whole" },
  { name: "it says so when the bars stand again", in: CHART, file: "chart.js", from: "hand.removeAttribute('aria-orientation')", to: "void 0", test: "lying bars: a long name is whole" },
  { name: "the plot is as high as ever", in: CHART, file: "chart.css", from: "height: var(--chart-rows, 220px)", to: "height: 100px", test: "lying bars: a long name is whole" },
  { name: "lying bars are not turned round", in: CHART, file: "chart.js", from: "at: (along, value) => [turn(x(value)), along]", to: "at: (along, value) => [x(value), along]", test: "lying bars: a long name is whole" },
  { name: "the box stands round another row", in: CHART, file: "chart.js", from: "around: n => [l, spans[n][0] - NAME", to: "around: n => [l, spans[0][0] - NAME", test: "lying bars: a long name is whole" },
  { name: "all bars are alike", in: CHART, file: "chart.js", from: "line.main ? '' : FILLS[i % FILLS.length](l, t, r, b)", to: "''", test: "the bars of four lines" },
  { name: "the key has other fillings", in: CHART, file: "chart.js", from: "sign = isBars(el) ?", to: "sign = false ?", test: "the bars of four lines" },
  { name: "the filling goes out of its bar", in: CHART, file: "chart.js", from: "Math.min(l + c, r)", to: "(l + c)", test: "the bars of four lines" },
  { name: "lying bars know no page from right to left", in: CHART, file: "chart.js", from: "rtl = isRtl(plot), turn = x", to: "rtl = false, turn = x", test: "lying bars: a long name is whole" },
  { name: "a pile that is cut at four looks whole", in: CHART, file: "chart.js", from: "(there.length < lines.length || cut)", to: "there.length < lines.length", test: "a pile: the main" },
  { name: "a thin piece has no filling", in: CHART, file: "chart.js", from: "b - Math.min(4, (b - t) / 2); y > t + 1; y -= 5", to: "b - 4; y > t + 2; y -= 5", test: "the bars of four lines" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `44.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 6 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
