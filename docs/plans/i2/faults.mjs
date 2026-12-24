// The planted faults of step I2: each one is a small mistake in a look, in the board or in take.py, and a test must be red with it. The mistakes of the behaviour: ../i1/faults.mjs.
//   node docs/plans/i2/faults.mjs [number ...]     a copy of the files for each fault, three at a time; prints which test found it
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../../', import.meta.url)), PAN = 'lib-handpan', BOARD = 'board-instruments';
export const FAULTS = [
  { name: 'a look moves its fields', file: 'ui/fronts/rlx/instruments/handpan.css', from: ".shot { border: 0;", to: ".cloth > .shot.shot { left: calc(var(--x) + var(--pan) * .4 * sin(var(--turn, 0) * 1turn) - var(--size) / 2); } .shot { border: 0;", test: PAN },
  { name: 'a look makes its fields larger', file: 'ui/concepts/minimal/instruments/handpan.css', from: ".spot-of > .name { font-size", to: ".plate-of > .spot-of.spot-of { --size: calc(var(--pan) * .22); } .spot-of > .name { font-size", test: PAN },
  { name: 'a cap of grv goes down under the hand', file: 'ui/fronts/grv/instruments/handpan.css', from: ".knob[data-down] .disc", to: ".rig > .knob[data-down] { margin-top: 3px; } .knob[data-down] .disc", test: PAN },
  { name: 'a field of esc grows in a hit', file: 'ui/fronts/esc/instruments/handpan.css', from: ".tone:focus-visible", to: ".lagoon > .tone[data-hit] { --size: calc(var(--pan) * .21); } .tone:focus-visible", test: PAN },
  { name: 'the rings of a hit go over the whole look', file: 'ui/fronts/esc/instruments/handpan.js', from: "transform: 'scale(1.3)'", to: "transform: 'scale(5)', borderWidth: '4px'", more: ["{ opacity: 0, transform", "{ opacity: 1, transform"], test: PAN },
  { name: 'the padding of a look moves the pan on a small phone', file: 'ui/lib/instruments/handpan.css', from: "padding: 0 !important;", to: "padding: 0;", test: PAN },
  { name: 'the fields are too small for a finger', file: 'ui/lib/instruments/handpan.css', from: "--size: calc(var(--pan) * .19)", to: "--size: calc(var(--pan) * .14)", test: PAN },
  { name: 'a slide cannot begin between two fields', file: 'ui/lib/instruments/handpan.css', from: "pointer-events: auto; touch-action: none;", to: "pointer-events: none;", test: PAN },
  { name: 'the serpent lies over the fields and takes the touch', file: 'ui/concepts/fantasy/instruments/handpan.css', from: ".adder::before, .adder::after {", to: ".pan-of > .adder.adder { pointer-events: auto; } .adder::before, .adder::after {", test: PAN },
  { name: 'the ring of esc grows when the person asks for less motion', file: 'ui/fronts/esc/instruments/handpan.js', from: "still ? [{ opacity: 0.7 }, { opacity: 0 }] : ", to: "", test: PAN },
  { name: 'a place of wado has no mark of the focus', file: 'ui/fronts/wado/instruments/handpan.css', from: ".place:focus-visible { outline: 2.5px solid var(--accent-ink); outline-offset: 4px; }", to: ".place:focus-visible { outline: 0; }", test: PAN },
  { name: 'a look has a word of its own, and a screen reader says it', file: 'ui/concepts/scifi/instruments/handpan.html', from: "<span class=\"hn-id\">", to: "<span class=\"hn-id\">key ", test: PAN },
  { name: 'a note of the app is not seen in academy', file: 'ui/fronts/academy/instruments/handpan.js', from: "    const hand = note.by !== 'app'", to: "    if (note.by === 'app') return;\n    const hand = note.by !== 'app'", test: PAN },
  { name: 'the light of a hit in fantasy never goes out', file: 'ui/concepts/fantasy/instruments/handpan.js', from: "{ opacity: 0 }], { duration: LONG });\n    run(", to: "{ opacity: 0 }], { duration: LONG, iterations: Infinity });\n    run(", test: PAN },
  { name: 'the sound is on at the start', file: 'ui/gallery/board_sound.js', from: 'loud = false', to: 'loud = true', test: BOARD },
  { name: 'the instrument keeps the first look', file: 'ui/gallery/board_instruments.js', from: 'on !== now.theme', to: '!on', test: BOARD },
  { name: 'a canvas keeps the colours of the other mode', file: 'ui/gallery/board_instruments.js', from: '    for (const one of drawn) draw(', to: '    if (other) for (const one of drawn) draw(', test: BOARD },
  { name: 'a change of look dresses the instrument out of sight too', file: 'ui/gallery/board_instruments.js', from: 'if (!near) {', to: 'if (false) {', test: BOARD },
  { name: 'the tiles of the view of all looks make no sound', file: 'ui/gallery/board_compare.js', from: ' listen(root);', to: '', test: BOARD },
  { name: 'a look comes with no script for its instrument', file: 'ui/gallery/board_files.js', from: "if (look.instruments && !globalThis.switchboardLooks?.[name]) await", to: 'if (false) await', test: BOARD },
  { name: 'a look with no instrument shows the one of the look before', file: 'ui/gallery/board_instruments.js', from: '    section.hidden = !drawn.length;\n', to: '', test: BOARD },
  { name: 'the tile is higher in one look', file: 'ui/gallery/page.css', from: '#played { display: grid;', to: ':root:has([value="ram"][aria-checked="true"]) #played { padding-bottom: 9px; } #played { display: grid;', test: BOARD },
  { name: 'an instrument that an app takes loses its folder', file: 'ui/take.py', from: '*(f"instruments/{p}{end}" for p in played', to: '*(f"{p}{end}" for p in played', test: 'python' },
];

const sh = (cmd, args, cwd) => new Promise(done => { const out = [], child = spawn(cmd, args, { cwd, env: { ...process.env, CI: '' } }); for (const s of [child.stdout, child.stderr]) s.on('data', d => out.push(d)); child.on('close', code => done({ code, text: Buffer.concat(out).toString() })); });
async function run(n) {
  const f = FAULTS[n - 1], at = mkdtempSync(join(tmpdir(), 'i2-fault-'));
  try {
    mkdirSync(join(at, 'docs/plans'), { recursive: true });
    for (const p of ['ui', 'tokens', 'docs/plans/i1', 'docs/plans/i2', 'docs/plans/s16', 'package.json']) cpSync(join(REPO, p), join(at, p), { recursive: true, filter: p => !/test-results|gallery\/(shots|out)/.test(p) });
    symlinkSync(join(REPO, 'node_modules'), join(at, 'node_modules'));
    const file = join(at, f.file); let text = readFileSync(file, 'utf8');
    for (const [from, to] of [[f.from, f.to], ...(f.more ? [f.more] : [])]) { if (!text.includes(from)) return [n, null, `finds nothing to change in ${f.file}`]; text = text.replaceAll(from, to); }
    writeFileSync(file, text);
    if (f.test === 'python') { const { code, text } = await sh('python3', ['-m', 'unittest', 'test_take'], join(at, 'ui')); return [n, code ? text.match(/^(?:FAIL|ERROR): (\S+)/m)?.[1] : null]; }
    const build = await sh('python3', f.test === PAN ? ['docs/plans/i2/build.py'] : ['ui/gallery/board_build.py', '--one-file', '--files'], at);
    if (build.code) return [n, null, `the build stops: ${build.text.slice(-200)}`];
    const { text: out } = await sh('npx', ['playwright', 'test', f.test, '--project', 'chromium', '--workers', '1', '--max-failures', '1', '--reporter', 'json', ...(f.test === PAN ? ['-g', 'all looks'] : [])], join(at, 'ui'));
    let red = null; const walk = s => { for (const x of s.specs ?? []) if (x.tests.some(t => t.results.some(r => r.status === 'failed' || r.status === 'timedOut'))) red ??= x.title; (s.suites ?? []).forEach(walk); };
    try { walk(JSON.parse(out.slice(out.indexOf('{')))); } catch (e) { return [n, null, `the tests did not run: ${out.slice(0, 200)}`]; }
    return [n, red];
  } finally { rmSync(at, { recursive: true, force: true }); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).map(Number), list = FAULTS.map((_, i) => i + 1).filter(n => !only.length || only.includes(n)), found = [];
  await Promise.all(Array.from({ length: 3 }, async () => { while (list.length) found.push(await run(list.shift())); }));
  for (const [n, red, why] of found.sort((a, b) => a[0] - b[0])) console.log(`${String(n).padStart(2)} ${red ? 'found' : 'NOT FOUND'}  ${FAULTS[n - 1].name}${red ? `\n     by: ${red}` : why ? `\n     ${why}` : ''}`);
  const good = found.filter(f => f[1]).length;
  console.log(`${good} of ${found.length} found`);
  process.exitCode = good === found.length ? 0 : 1;
}
