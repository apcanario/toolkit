#!/usr/bin/env node
// Planted faults in the points of a chart: each must make a test of ui/tests/lib-chart.spec.ts red. The scale alone is tested in ui/scale.test.mjs, and the faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-45.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHART = 'lib-chart';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "an empty cell is a point at 0", in: CHART, file: "chart.js", from: "if (v === null) return; const key", to: "const key", test: "points stand where" },
  { name: "the point stands at the number of its row", in: CHART, file: "scale.js", from: "at: own >= 0 ? numberOf(place) ?? NaN : ", to: "at: ", test: "points stand where" },
  { name: "a column of places is drawn too", in: CHART, file: "scale.js", from: "all = heads.filter((_, i) => i !== own)", to: "all = heads", test: "points stand where" },
  { name: "the cells are one column off", in: CHART, file: "scale.js", from: "cells = rest.filter((_, i) => i !== own)", to: "cells = rest", test: "points stand where" },
  { name: "a row with no place takes the places of all", in: CHART, file: "scale.js", from: "if (own >= 0 && !every) rows = rows.filter(r => Number.isFinite(r.at));", to: "", test: "points stand where" },
  { name: "nothing says that a row is not drawn", in: CHART, file: "chart.js", from: "hideIt(lost, !many);", to: "hideIt(lost, true);", test: "points stand where" },
  { name: "a line joins the points", in: CHART, file: "chart.js", from: "(KINDS[el.dataset.kind] ?? KINDS.lines)", to: "KINDS.lines", test: "points stand where" },
  { name: "the scale along the foot has no name", in: CHART, file: "chart.js", from: "if (title) put(title, rtl ? wide - end : end - under[0], foot + AIR + line + AIR / 2);", to: "title?.remove();", test: "points stand where" },
  { name: "its name lies on its words", in: CHART, file: "chart.js", from: "foot + AIR + line + AIR / 2);", to: "foot + AIR);", test: "points stand where" },
  { name: "its name goes out of the plot", in: CHART, file: "chart.js", from: " - (title ? under[1] + AIR / 2 : 0)", to: "", test: "points stand where" },
  { name: "the words along the foot are not where the points are", in: CHART, file: "chart.js", from: "n => turn(x(n))) : places", to: "n => turn(x(n)) + 9) : places", test: "points stand where" },
  { name: "from right to left the points stand the other way", in: CHART, file: "chart.js", from: "turn(bars ? start + each * (n + .5) : x(r.at))", to: "(bars ? turn(start + each * (n + .5)) : counts ? x(r.at) : turn(x(r.at)))", test: "points stand where.*right to left" },
  { name: "two at one place look as one", in: CHART, file: "chart.js", from: "one.many++", to: "void 0", test: "points by key" },
  { name: "the place is not read", in: CHART, file: "chart.js", from: "put(named(own, 'value'), rows[n].along || none);", to: "", test: "points by key" },
  { name: "the place is not heard", in: CHART, file: "chart.js", from: "v.data.own ? `${v.data.along && `${v.data.along}: `}${row.along || none}, ` : ''", to: "''", test: "points by key" },
  { name: "the numbers over the plot are one off", in: CHART, file: "chart.js", from: ".filter(li => li !== own).forEach", to: ".forEach", test: "points by key" },
  { name: "a mouse reads the nearest row along the foot", in: CHART, file: "chart.js", from: "if (v.spots?.length)", to: "if (false)", test: "a mouse finds the nearest point" },
  { name: "a mouse reads only how high it is", in: CHART, file: "chart.js", from: "Math.hypot(e.clientX - box.left - x, ", to: "Math.hypot(0, ", test: "a mouse finds the nearest point" },
  { name: "the scale along the foot begins at 0", in: CHART, file: "chart.js", from: "least: Math.min(...rows.map(r => r.at)), room", to: "least: 0, room", test: "the place of a row" },
  { name: "a time has a scale of numbers", in: CHART, file: "scale.js", from: " && !r.time)", to: ")", test: "the place of a row" },
  { name: "the number in the th has a word too many", in: CHART, file: "chart.js", from: "...own ? [make('li'", to: "...along ? [make('li'", test: "the place of a row" },
  { name: "no place, and it says no numbers", in: CHART, file: "chart.js", from: " && !data.lost;", to: ";", test: "no row has a place" },
  { name: "the main one lies over the others", in: CHART, file: "chart.js", from: ".sort((a, b) => lines[b].main - lines[a].main)) {", to: "\n.sort((a, b) => lines[a].main - lines[b].main)) {", test: "the points of four lines" },
  { name: "the key has the sign of a line", in: CHART, file: "chart.js", from: "isPoints(el) ? (l, i) =>", to: "false ? (l, i) =>", test: "the points of four lines" },
  { name: "the places count as a fifth column", in: CHART, file: "chart.js", from: ":not(:first-child, [data-kind=\"along\"])", to: ":not(:first-child)", test: "the points of four lines" },
  { name: "a place with no name has no scale", in: CHART, file: "chart.js", from: "counts = dots && v.data.counts", to: "counts = dots && v.data.along", test: "the place of a row" },
  { name: "rows go away and nobody hears it", in: CHART, file: "chart.js", from: "if (many && !lost) console.error", to: "if (false) console.error", test: "no row has a place" },
  { name: "a bar goes away for it has no place", in: CHART, file: "chart.js", from: "FORMS.length, isBars(el))", to: "FORMS.length)", test: "the points of four lines" },
  { name: "a long name goes out of the page", in: CHART, file: "chart.css", from: "{ min-width: 0; overflow-wrap: anywhere; }\n:where([data-part=\"chart\"] [data-el=\"one\"] > svg)", to: "{ }\n:where([data-part=\"chart\"] [data-el=\"one\"] > svg)", test: "points stand where" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `45.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 6 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
