// The planted faults of the radar, the bloom and the strip: each one is a small mistake in a file, and a test of ui/tests/lib-radar.spec.ts must be red with it.
//   node docs/plans/lib-r/faults.mjs        runs the tests one time for each fault, four at a time, and prints which test found it. A run ends at its first red test
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const LIB = 'lib/instruments', RADAR = `${LIB}/radar.js`, BLOOM = `${LIB}/bloom.js`, STRIP = `${LIB}/strip.js`, FRAMES = `${LIB}/frames.js`, PAGE = '../docs/plans/lib-r/parts.html';
const BARE = 'in the document|screen reader|refused|touch|loop', LOOKS = 'all looks', WHOLE = 'the page'; // which tests a fault is for
export const FAULTS = [
  { name: 'a tap takes the mark after the nearest one', file: RADAR, in: BARE, from: 'return marks[Math.round(', to: 'return marks[Math.ceil(' },
  { name: 'a tap in the middle turns a mark', file: RADAR, in: BARE, from: 'MIDDLE = 0.3', to: 'MIDDLE = 0' },
  { name: 'the event leaves in a later task', file: RADAR, in: BARE, from: "turn(part, markAt(part, e), 'hand');", to: "setTimeout(() => turn(part, markAt(part, e), 'hand'));" },
  { name: 'the app cannot refuse a mark', file: RADAR, in: BARE, from: 'by, item: mark })) set(', to: 'by, item: mark }) || true) set(' },
  { name: 'a key that is held turns a mark many times', file: RADAR, in: BARE, from: "if (e.key === 'Enter' && e.repeat) return e.preventDefault();", to: '' },
  { name: 'the arrows stop at the last mark', file: RADAR, in: BARE, from: 'free.at(to % free.length)', to: 'free[to]' },
  { name: 'a mark that is off can be turned', file: RADAR, in: BARE, from: 'if (!mark || isOff(mark) || isOff(part)) return;', to: 'if (!mark) return;' },
  { name: 'a hit does not get weaker', file: RADAR, in: BARE, from: 'const level = 1 - age / life', to: 'const level = 1' },
  { name: 'the darkest hit counts', file: RADAR, in: BARE, from: 'struck[one] = Math.max(struck[one] || 0, level);', to: 'struck[one] = level;' },
  { name: 'a finger on the radar scrolls the page', file: `${LIB}/radar.css`, in: BARE, from: 'touch-action: none;', to: 'touch-action: auto;' },
  { name: 'a line is picked from far away', file: BLOOM, in: BARE, from: 'NEAR = 14', to: 'NEAR = 30' },
  { name: 'the stage under the finger is the next one', file: BLOOM, in: BARE, from: 'Math.floor(t / data.length)', to: 'Math.ceil(t / data.length)' },
  { name: 'nobody hears what is picked', file: BLOOM, in: BARE, from: "if (words) set(range, 'aria-valuetext', words);", to: 'if (false) void 0;' },
  { name: 'a line can be picked with no stage', file: BLOOM, in: BARE, from: 'line_.disabled = stage < 0', to: 'line_.disabled = false' },
  { name: 'the focus stays on the range that does not move', file: BLOOM, in: BARE, from: 'if (e.target !== named(part, a)) named(part, a).focus({ preventScroll: true });', to: '' },
  { name: 'a screen reader cannot pick', file: BLOOM, in: BARE, from: "tell(part, { ...chosenOf(part), [axis]: e.target.value - 1 }, 'click', e.target);", to: 'void 0;' },
  { name: 'the lines end before the playhead', file: BLOOM, in: BARE, from: '  past.push([head, heights]);\n', to: '' },
  { name: 'the words of the strip change in each picture', file: STRIP, in: BARE, from: ' || was.timer) return;', to: ') return;' },
  { name: 'the last words of the strip never come', file: STRIP, in: BARE, from: 'say(part, data); }, SAID);', to: 'void 0; }, SAID);' },
  { name: 'the strip has the place of a note wrong', file: STRIP, in: BARE, from: 'EDGE = 10', to: 'EDGE = 0' },
  { name: 'the loop runs out of view', file: FRAMES, in: BARE, from: 'seen = list.at(-1).isIntersecting; go();', to: 'go();' },
  { name: 'the loop never rests', file: FRAMES, in: BARE, from: 'draw(now) === true) go();', to: '(draw(now), true)) go();' },
  { name: 'one look has its marks in another place', file: 'fronts/ram/instruments/radar.css', in: LOOKS, from: ':host .tile { padding: 0; }', to: '' },
  { name: 'on is seen by its colour alone', file: 'fronts/grv/instruments/radar.css', in: LOOKS, from: '.mk.mk[aria-pressed="true"]::before { background: var(--orange); box-shadow: 0 0 0 1.5px var(--ink), inset 0 -4px 0 var(--ink); }', to: '.mk.mk[aria-pressed="true"]::before { background: color-mix(in srgb, var(--track), red 6%); }' },
  { name: 'a mark that is off is not to be seen', file: 'fronts/minimal/instruments/radar.css'.replace('fronts', 'concepts'), in: LOOKS, from: 'border: 1.5px solid var(--ink);', to: 'border: 1.5px solid color-mix(in srgb, var(--ink) 20%, transparent);' },
  { name: 'a hit covers the picture', file: 'fronts/wado/instruments/radar.js', in: LOOKS, from: 'ring(x, y, 15); g.stroke();', to: 'ring(x, y, 60); g.fill();' },
  { name: 'a hit is not to be seen', file: 'fronts/ram/instruments/radar.js', in: LOOKS, from: 'lit = level > 0.15, s = level > 0.55 ? 9 : lit ? 8 : 6;', to: 'lit = false, s = 6;' },
  { name: 'with less motion the sweep goes on', file: 'concepts/scifi/instruments/radar.js', in: LOOKS, from: 'if (!still) {', to: 'if (true) {' },
  { name: 'a look has no mark of the focus', file: 'fronts/rcl/instruments/bloom.css', in: LOOKS, from: '.tile:focus-within { outline: 2px solid var(--red); outline-offset: -5px; }', to: '' },
  { name: 'what comes looks as what was', file: 'fronts/rstr/instruments/bloom.js', in: LOOKS, from: '= patterns[k % 5];', to: '= [10, []];' },
  { name: 'the seed of the poster does nothing', file: 'fronts/rstr/instruments/strip.js', in: 'rstr: a seed', from: '+(part.dataset.seed ?? SEED)', to: 'SEED' },
  { name: 'one does not see which stage is picked', file: 'fronts/academy/instruments/bloom.js', in: LOOKS, from: 'if (s.stage === chosen?.stage) {', to: 'if (false) {' },
  { name: 'the bass looks as a voice', file: 'concepts/scifi/instruments/strip.js', in: LOOKS, from: 'if (other[i]) {', to: 'if (false) {' },
  { name: 'the page goes by itself', file: PAGE, in: WHOLE, from: 'lived: 0, left: 0,', to: 'lived: 0, left: 1e9,' },
  { name: 'the sound is on with the first tap', file: PAGE, in: WHOLE, from: 'loud = false', to: 'loud = true' },
  { name: 'the page never stands again', file: PAGE, in: WHOLE, from: 'return m.left > 0 || m.hits.length > 0 || was !== m.time;', to: 'return true;' },
  { name: 'a new size is not drawn at rest', file: PAGE, in: WHOLE, from: 'const size = `${part.clientWidth} ${part.clientHeight} ${devicePixelRatio} `', to: "const size = ''" },
  { name: 'the time of a hand stands out of view', file: PAGE, in: WHOLE, from: 'm.left -= passed;', to: 'm.left -= by;' },
  { name: 'the ground keeps the dots of the old screen', file: 'fronts/ram/instruments/radar.js', in: 'very small', from: 'key += ` ${g.canvas.width} ${g.canvas.height}`;', to: '' },
  { name: 'a very small ring stops the drawing', file: 'fronts/esc/instruments/radar.js', in: 'very small', from: 'Math.max(0, r - 2.5)', to: 'r - 2.5' },
  { name: 'in a page that scrolls a mark still turns when the finger comes down', file: RADAR, in: BARE, from: "if (isPage(part)) { came.set(part, { x: e.clientX, y: e.clientY }); listens(part); } else turn(", to: 'turn(' },
  { name: 'in a page that scrolls the radar holds the finger', file: RADAR, in: BARE, from: ':not([data-swipe="page"]) [data-el="surface"]', to: ' [data-el="surface"]' },
  { name: 'in a page that scrolls a swipe on a bloom is still its own', file: `${LIB}/bloom.css`, in: BARE, from: 'touch-action: manipulation;', to: 'touch-action: none;' },
  { name: 'in a page that scrolls the drag of a mouse picks a stage', file: RADAR, in: BARE, from: '<= SLOP', to: '< Infinity' },
  { name: 'in a page that scrolls the finger that stops the page turns a mark', file: RADAR, in: 'a finger that stops a page', from: "    click(e) { const part = partOf(e, PART); if (part) { if (isTap(part, e))", to: "    pointerup(e) { const part = partOf(e, PART); if (part && isTap(part, e)) turn(part, markAt(part, e), 'hand'); },\n    click(e) { const part = partOf(e, PART); if (part) { if (isTap(part, e))" },
];

const run = n => new Promise(done => {
  const out = [], child = spawn('npx', ['playwright', 'test', 'lib-radar', '--project', 'chromium', '--grep', FAULTS[n - 1].in, '--workers', '1', '--max-failures', '1', '--reporter', 'json'], { cwd: fileURLToPath(new URL('../../../ui/', import.meta.url)), env: { ...process.env, FAULT: String(n) } });
  child.stdout.on('data', d => out.push(d));
  child.on('close', () => {
    const red = []; let ran = false;
    const walk = s => { for (const x of s.specs ?? []) for (const { status, error } of x.tests.flatMap(t => t.results)) { if (status === 'passed') ran = true; if (status === 'failed' || status === 'timedOut') red.push([x.title, error?.message ?? '']); } for (const x of s.suites ?? []) walk(x); };
    try { walk(JSON.parse(Buffer.concat(out).toString())); } catch { /* nothing ran */ }
    // a page that does not start, or a fault that finds nothing to change, is no proof: only an expectation that failed is one
    if (/expect\(|IndexSizeError/.test(red[0]?.[1] ?? '')) ran = true; else red.length = 0;
    done([n, red[0]?.[0], !ran]);
  });
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).map(Number), list = FAULTS.map((_, i) => i + 1).filter(n => !only.length || only.includes(n)), found = [];
  await Promise.all(Array.from({ length: 4 }, async () => { while (list.length) found.push(await run(list.shift())); }));
  for (const [n, red, none] of found.sort((a, b) => a[0] - b[0])) console.log(`${String(n).padStart(2)} ${red ? 'found' : none ? 'THE TESTS DID NOT RUN' : 'NOT FOUND'}  ${FAULTS[n - 1].name}${red ? `\n     by: ${red}` : ''}`);
  const good = found.filter(f => f[1]).length;
  console.log(`${good} of ${found.length} found`);
  process.exitCode = good === found.length ? 0 : 1;
}
