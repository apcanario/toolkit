// The planted faults of step I4: each one is a small mistake in a look, in the layout or in the board, and a test must be red with it. The mistakes of the behaviour: ../i3/faults.mjs.
//   node docs/plans/i4/faults.mjs [number ...]     a copy of the files for each fault, three at a time; prints which test found it
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../../', import.meta.url)), LOOK = 'lib-pads', BOARD = 'board-instruments', TILE = 'board-tiles', PY = 'python';
const css = (look, pad) => `ui/${['minimal', 'fantasy', 'scifi', 'eightbit'].includes(look) ? 'concepts' : 'fronts'}/${look}/instruments/${pad}-pad.css`;
export const FAULTS = [
  { name: 'a look has a surface of its own size', file: css('esc', 'touch'), from: '.basin { ', to: '[data-part] > .basin.basin { margin: 14px; } .basin { ', test: LOOK, only: 'one layout' },
  { name: 'a look moves the name of an axis', file: css('minimal', 'touch'), from: '.page-of { ', to: '[data-part] .field-of > .word-of.word-of { left: 40px; } .page-of { ', test: LOOK, only: 'one layout' },
  { name: 'a lane grows under the finger', file: css('fantasy', 'harmony'), from: '.staves { background', to: '[data-part] .staves > .stave.stave[data-hit] { height: calc(var(--share) * 130%); } .staves { background', test: LOOK, only: 'one layout' },
  { name: 'the padding of a look moves the surface on a small phone', file: 'ui/lib/instruments/touch-pad.css', from: 'padding: 12px !important;', to: 'padding: 12px;', test: LOOK, only: 'one layout' },
  { name: 'the ring of a finger fills the pad', file: css('academy', 'touch'), from: 'width: 72px; height: 72px;', to: 'width: 260px; height: 260px;', more: ['.grown path { fill: none; }', '.grown path { fill: var(--c); }'], test: LOOK, only: 'quiet' },
  { name: 'a finger is not seen', file: css('rlx', 'touch'), from: '.dots-of[data-down] { display: block; }', to: '', more: ['.cue-of { position: absolute; left: round(clamp(9px, var(--x) * 100% - 16.5px', '.cue-of { position: absolute; left: round(clamp(9px, .7 * 100% - 16.5px'], also: [['bottom: round(clamp(6px, var(--y) * 100% - 19.5px', 'bottom: round(clamp(6px, .2 * 100% - 19.5px'], ['bottom: round(calc(var(--y) * 100% - 1.5px), 3px); height: 3px; width: calc(var(--x) * 100% - 27px)', 'bottom: 60px; height: 3px; width: 60px'], ['left: round(calc(var(--x) * 100% - 1.5px), 3px); width: 3px; height: calc(var(--y) * 100% - 30px)', 'left: 60px; width: 3px; height: 60px'], ['.tag-of { ', '.numbers.tag-of { color: transparent; } .tag-of { ']], test: LOOK, only: 'rlx, light' },
  { name: 'the light of a lane stays when the finger is gone', file: css('wado', 'harmony'), from: '.hoop[data-down] { display: block; }', to: '.hoop[data-down] { display: block; } .strap[style*="--from"] > .nm { transition: background-color 0s 1e6s; }', test: LOOK, only: 'wado, light' },
  { name: 'an axis has no mark of the focus', file: css('portfolio', 'touch'), from: '[data-focus="x"] [data-el="x-label"], [data-focus="y"] [data-el="y-label"] { background: var(--ink); color: var(--ground); }', to: '', more: ['.edge-is.on-x { left', '.edge-is.on-x { visibility: visible; left'], test: LOOK, only: 'portfolio, light' },
  { name: 'a mark lies over the numbers', file: css('rstr', 'touch'), from: '.set-of { padding: 1px 6px; background: var(--sheet);', to: '.set-of { padding: 1px 6px;', test: LOOK, only: 'quiet' },
  { name: 'a drawing asks for frames at rest', file: 'ui/fronts/rstr/instruments/touch-pad.js', from: 'g.stroke();\n    }\n  },', to: 'g.stroke();\n    }\n    return true;\n  },', test: LOOK, only: 'rstr, light' },
  { name: 'a colour is not of the look', file: css('esc', 'harmony'), from: 'color: var(--accent);', to: 'color: #00594c;', test: PY },
  { name: 'both pads of a look have one drawing', file: 'ui/gallery/board_instruments.js', from: "own = globalThis.switchboardLooks?.[look]?.[name]", to: "own = globalThis.switchboardLooks?.[look]?.[cell.querySelector('[data-part]').dataset.part]", test: BOARD },
  { name: 'the board gives a pad one finger', file: 'ui/gallery/board_build.py', from: "'<i data-el=\"finger\"></i>', 4", to: "'<i data-el=\"finger\"></i>', 1", test: BOARD },
  { name: 'the place of a lane is there one time', file: 'ui/gallery/board.js', from: "['field', 'lane', 'finger']", to: "['field', 'finger']", test: BOARD },
  { name: 'the word of the next chord is hidden in all looks', file: 'ui/gallery/board_compare.js', from: 'button[data-el="next"]', to: '[data-el="next"]', test: BOARD },
  { name: 'a finger on a pad sounds when the sound is off', file: 'ui/gallery/board_sound.js', from: '  if (!loud) return;\n  ready();\n  if (!v)', to: '  ready();\n  if (!v)', test: BOARD },
  { name: 'all instruments share one root', file: 'ui/gallery/board_instruments.js', from: "one.box.shadowRoot.adoptedStyleSheets = [...worn(now.theme, one.part), FULL];", to: "one.box.shadowRoot.adoptedStyleSheets = [...drawn.flatMap(d => worn(now.theme, d.part)), FULL];", test: BOARD },
  { name: 'the copy of the other looks is seen', file: 'ui/gallery/board.js', from: 'opacity:.001', to: 'opacity:.01', test: TILE },
  { name: 'the gull stands over the edge of a low tile', file: 'ui/concepts/eightbit/components.css', from: '@container (max-height: 215px) and (min-width: 230px) { .post > :nth-child(n+12) { display: none; } }', to: '', test: TILE },
  { name: 'the grip of fantasy covers the number', file: 'ui/concepts/fantasy/components.css', from: 'width: 16px; height: 30px; }', to: 'width: 16px; height: 48px; }', test: TILE },
];

const sh = (cmd, args, cwd) => new Promise(done => { const out = [], child = spawn(cmd, args, { cwd, env: { ...process.env, CI: '' } }); for (const s of [child.stdout, child.stderr]) s.on('data', d => out.push(d)); child.on('close', code => done({ code, text: Buffer.concat(out).toString() })); });
async function run(n) {
  const f = FAULTS[n - 1], at = mkdtempSync(join(tmpdir(), 'i4-fault-'));
  try {
    mkdirSync(join(at, 'docs/plans'), { recursive: true });
    for (const p of ['ui', 'tokens', 'docs/plans/i1', 'docs/plans/i2', 'docs/plans/i3', 'docs/plans/i4', 'docs/plans/s16', 'package.json']) cpSync(join(REPO, p), join(at, p), { recursive: true, filter: p => !/test-results|gallery\/(shots|out)/.test(p) });
    symlinkSync(join(REPO, 'node_modules'), join(at, 'node_modules'));
    const file = join(at, f.file); let text = readFileSync(file, 'utf8');
    for (const [from, to] of [[f.from, f.to], ...(f.more ? [f.more] : []), ...(f.also ?? [])]) { if (!text.includes(from)) return [n, null, `finds nothing to change in ${f.file}: ${from.slice(0, 60)}`]; text = text.replaceAll(from, to); }
    writeFileSync(file, text);
    if (f.test === PY) { const { code, text } = await sh('python3', ['-m', 'unittest', 'test_pads.Pads.test_each_look_has_its_files_and_the_places_of_the_part'], join(at, 'ui')); return [n, code ? text.match(/^(?:FAIL|ERROR): (\S+)/m)?.[1] : null]; }
    const build = await sh('python3', f.test === LOOK ? ['docs/plans/i4/build.py'] : ['ui/gallery/board_build.py', '--one-file', '--files'], at);
    if (build.code) return [n, null, `the build stops: ${build.text.slice(-200)}`];
    const { text: out } = await sh('npx', ['playwright', 'test', f.test, '--project', 'chromium', '--workers', '1', '--max-failures', '1', '--reporter', 'json', ...(f.only ? ['-g', f.only] : [])], join(at, 'ui'));
    let red = null, why = ''; const walk = s => { for (const x of s.specs ?? []) for (const r of x.tests.flatMap(t => t.results)) if (!red && (r.status === 'failed' || r.status === 'timedOut')) { red = x.title; why = r.error?.message ?? ''; } (s.suites ?? []).forEach(walk); };
    try { walk(JSON.parse(out.slice(out.indexOf('{')))); } catch { return [n, null, `the tests did not run: ${out.slice(0, 200)}`]; }
    // only an expectation that failed is a proof: not a page that does not start
    return red && !/expect\(/.test(why) ? [n, null, `red, but not by an expectation: ${why.slice(0, 160)}`] : [n, red];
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
