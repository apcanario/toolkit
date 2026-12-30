// TK-68: the test "drawing the page again takes nothing back" of ui/tests/lib-react.spec.ts, before and after the repair.
//   node docs/plans/tk-68/prove.mjs          the worst moment, planted: each clock ends between the two pictures. And two planted faults, which the test must find
//   node docs/plans/tk-68/prove.mjs 60 4     60 runs in a row of each half, with the CPU 4 times slower (1: as it is). A slow run has more time, in this copy alone
// (VERIFY_CHROMIUM=<path> for a Chromium that is there already.) Each case is a copy of the test beside it, which goes away after the run.
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const BASE = 'd9bbc878', ui = fileURLToPath(new URL('../../../ui/', import.meta.url)), FILE = 'tests/lib-react.spec.ts';
const now = readFileSync(ui + FILE, 'utf8'), before = execFileSync('git', ['show', `${BASE}:ui/${FILE}`], { cwd: ui, encoding: 'utf8', maxBuffer: 1 << 26 });
const swap = (text, from, to) => { if (text.split(from).length !== 2) throw new Error(`not there one time: ${from}`); return text.replace(from, () => to); };
const START = 'half`, async ({ page }) => {\n', WAS = 'const was = w.shots();', SCRIPT = "await script(OPEN, tells, { how: 'open' })";

/** Each clock that still runs after the first picture ends there. One of a second or more ends at no other moment, so a slow machine sees the same as a fast one. */
const ends = text => swap(swap(text, START, `${START}  await page.addInitScript(() => {
    const w = window as any, run = setTimeout, stop = clearTimeout, due = new Map();
    w.setTimeout = (does: any, ms = 0, ...rest: any[]) => { const id = run(() => { if (ms >= 1000) return; due.delete(id); does(...rest); }, ms); if (ms > 0) due.set(id, () => does(...rest)); return id; };
    w.clearTimeout = (id: any) => { due.delete(id); stop(id); };
    w.endAll = () => { for (const [id, does] of [...due]) { stop(id); due.delete(id); does(); } };
  });\n`), WAS, `${WAS} w.endAll();`);
/** The React wrapper takes the light of a hit away each time that it draws again. */
const forgets = text => swap(text, SCRIPT, `forgets(${SCRIPT})`) + `
function forgets(code: string) {
  const at = /if \\((was\\w*) !== null && \\1 !== now\\w*\\) tell\\w*\\((\\w+)\\);/g; // the bundle gives a name a number when another file has it too
  if (code.match(at)?.length !== 1) throw new Error('the wrapper has another text');
  return code.replace(at, (all, was, el) => \`if (\${was} !== null) \${el}.removeAttribute('data-hit'); \${all}\`);
}`;
/** React makes each component anew when the page is drawn again. */
const anew = text => swap(text, 'w.again[name](false)', 'w.again[name](true)');
const slow = (text, rate) => swap(text, START, `${START}  await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: ${rate} });\n`);

function run(name, text, args) {
  const file = `tests/lib-react-tk68-${name}.spec.ts`;
  writeFileSync(ui + file, text);
  return new Promise(done => {
    let out = '';
    const go = spawn('npx', ['playwright', 'test', file, '--project', 'chromium', '--trace', 'off', '--output', `test-results/tk68-${name}`, '-g', 'drawing the page again', ...args], { cwd: ui });
    for (const s of [go.stdout, go.stderr]) s.on('data', d => { out += d; });
    go.on('close', code => { rmSync(ui + file); done({ code, out, lost: [...new Set([...out.matchAll(/"?([\w-]+): drawn again it is/g)].map(m => m[1]))] }); });
  });
}

const [many, rate = '1'] = process.argv.slice(2);
if (many) {
  const { code, out } = await run(`many-${rate}`, slow(now, +rate), ['--repeat-each', many, '--workers', '2', '--timeout', `${30000 * +rate}`]);
  console.log(out.trim().split('\n').slice(code ? -60 : -1).join('\n').trim(), `(${many} runs of each half, the CPU ${rate} times slower)`);
  process.exitCode = code ?? 1; // killed: no code
} else {
  const cases = [
    ['before', 'before the repair, each clock ends between the pictures', ends(before), 'red', ['bands', 'handpan']],
    ['after', 'after the repair, the same', ends(now), 'green'],
    ['forgets', 'after the repair, planted: React takes the light of a hit away', forgets(now), 'red', ['bands', 'handpan']],
    ['anew', 'after the repair, planted: React makes each component anew', anew(now), 'red', ['bands', 'handpan']],
  ];
  const got = [];
  for (const pair of [cases.slice(0, 2), cases.slice(2)]) got.push(...await Promise.all(pair.map(([name, , text]) => run(name, text, ['--workers', '2']))));
  cases.forEach(([, what, , want, must = []], i) => {
    const { code, lost, out } = got[i], is = code === 0 ? 'green' : lost.length && must.every(n => lost.includes(n)) ? 'red' : 'broken';
    console.log(`${is === want ? 'ok ' : 'NOT'} ${what}: ${is}${lost.length ? ` (${lost.length}: ${lost.slice(0, 5).join(', ')}${lost.length > 5 ? ', ...' : ''})` : ''}`);
    if (is !== want) { console.log(out.slice(0, 3000)); process.exitCode = 1; }
  });
}
