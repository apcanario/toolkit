// The planted faults of step I8: each one is a small mistake in a file, and a test of ui/tests/lib-sphere-arcs, lib-sphere-swap, lib-picked-card or lib-filter-rail must be red with it.
//   node docs/plans/i8/faults.mjs [numbers]     runs the tests of that part one time for each fault, four at a time, and prints which test found it. A run ends at its first red test
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const S = 'lib/instruments/sphere.js', W = 'lib/instruments/sphere-swap.js', WC = 'lib/instruments/sphere-swap.css', P = 'lib/instruments/picked-card.js', PC = 'lib/instruments/picked-card.css', R = 'lib/instruments/filter-rail.js', RC = 'lib/instruments/filter-rail.css';
export const FAULTS = [
  { name: 'an arc is lifted by half', file: S, from: 'LIFT = 0.14', to: 'LIFT = 0.07' },
  { name: 'a short arc is lifted as much as a long one', file: S, from: 'Math.sin(Math.PI * t) * Math.min(1, a); line.set', to: 'Math.sin(Math.PI * t); line.set' },
  { name: 'an arc has eight pieces', file: S, from: 'PIECES = 16', to: 'PIECES = 8' },
  { name: 'an arc is a straight line under the ball', file: S, from: 'p = s < 1e-4 ? 1 - t : Math.sin((1 - t) * a) / s, q = s < 1e-4 ? t : Math.sin(t * a) / s, l = 1 + LIFT', to: 'p = 1 - t, q = t, l = 1 + LIFT' },
  { name: 'an arc grows in 3 s', file: S, from: 'ARC = 1100', to: 'ARC = 3000' },
  { name: 'the arcs grow one after the other', file: S, from: 'arc ? age / ARC :', to: 'arc ? (age - j * 200) / ARC :' },
  { name: 'a word comes before its arc', file: S, from: 'l.line && l.grown > 0.5', to: 'l.line' },
  { name: 'a strong arc is drawn as a quiet one too', file: S, from: 'if (a.lit || !isIn', to: 'if (!isIn' },
  { name: 'the arcs of a group that is away stay', file: S, from: 'if (a.lit || !isIn(w, a.i) || !isIn(w, a.j)) continue;', to: 'if (a.lit) continue;' },
  { name: 'the quiet arcs do not step back for a choice', file: S, from: '(1 - 0.6 * w.dim) *', to: '1 *' },
  { name: 'arcs with no data-arcs', file: S, from: "w.arched = part.hasAttribute('data-arcs');", to: 'w.arched = true;' },
  { name: 'a word lies over a name', file: S, from: 'y + tall > w.H - 2 || meets(x, y, wide, tall) ||', to: 'y + tall > w.H - 2 ||' },
  { name: 'a word goes out of the stage', file: S, from: 'x < 4 || y < 2 || x + wide > w.W - 4 || y + tall > w.H - 2 || meets(x, y, wide, tall) || !free', to: 'meets(x, y, wide, tall) || !free' },
  { name: 'the mouse points at nothing', file: S, from: 'w.over = i; part.toggle', to: 'part.toggle' },
  { name: 'the mouse goes away and the arcs stay', file: S, from: '!named(part, \'stage\')?.contains(e.relatedTarget)) hover(part, -1);', to: 'false) hover(part, -1);' },
  { name: 'a point that is chosen and pointed at has its arcs two times', file: S, from: 'w.over >= 0 && w.over !== w.chosen &&', to: 'w.over >= 0 &&' },
  { name: 'a ring is full', file: S, from: "if (state) { for (let k = 24; k > 0; k--) put(k, inner, k === 24); g.closePath(); }", to: '' },
  { name: 'a dashed ring has no gaps', file: S, from: 'for (let k = -2; k <= 2; k++) put(d + k, 1, k === -2); for (let k = 2; k >= -2; k--) put(d + k, inner);', to: 'for (let k = -3; k <= 3; k++) put(d + k, 1, k === -3); for (let k = 3; k >= -3; k--) put(d + k, inner);' },
  { name: 'a state on a small point is a dot', file: S, from: 'Math.max(large(p, i), state && 4)', to: 'large(p, i)' },
  { name: 'the size is not by a log scale', file: S, from: "p.named && p.size > 0 ? [Math.log(p.size)] : []), least", to: "p.named && p.size > 0 ? [p.size] : []), least" },
  { name: 'the state is not in the list', file: S, from: 'return option(i, withState(w, i, said(by.word ? words.link : words.point, by)));', to: 'return option(i, said(by.word ? words.link : words.point, by));' },
  { name: 'the mouse events after a finger take the focus back', file: S, from: 'if (!(e.timeStamp - worlds.get(part).keyed < 900)) keys(part);', to: 'keys(part);' },
  { name: 'after a finger the ball did not have the keys', file: S, from: "if (e.pointerType && e.pointerType !== 'mouse') { keys(w.part); w.keyed = e.timeStamp; }", to: '' },
  { name: 'the names of a small ball are there', file: S, from: 'if (spot && spot.q >= SEEN) {', to: 'if (false) {' },
  { name: 'the ball goes out of the stage on its way', file: S, from: 'return clamp(v, -free, free); }, along', to: 'return v; }, along' },
  { name: 'both take the same way', file: S, from: 'goal = near ? first :', to: 'goal = true ? first :' },
  { name: 'a ball that was brought near is a large one in the corner', file: S, from: 'R0 + R1 * (w.zoom * beat - 1) * Math.max(0, 1 - 2 * spot.q)', to: 'R0 * w.zoom * beat' },
  { name: 'the small ball is drawn in each frame', file: S, from: 'SLOWLY = 80', to: 'SLOWLY = 0' },
  { name: 'a name goes under the small ball', file: S, from: 'if (spot?.keep) placed.push({ i: -1, ...spot.keep });', to: '' },
  { name: 'the way takes 4 s', file: W, from: 'LONG = 1800', to: 'LONG = 4000' },
  { name: 'a tap on the way begins at the start again', file: W, from: "  way.at = at;\n  set(part, 'data-at'", to: "  way.at = at; way.p = 1 - at;\n  set(part, 'data-at'" },
  { name: 'the two have two curves', file: W, from: 'q: i ? 1 - first : first', to: 'q: i ? 1 - p : first' },
  { name: 'less motion still goes the whole way', file: W, from: 'if (still(part) || !way.room) {', to: 'if (!way.room) {' },
  { name: 'the small ball can be touched', file: W, from: "ball.toggleAttribute('inert', on || i !== way.at);", to: '' },
  { name: 'the button says the world that is there', file: W, from: "other = balls(part)[1 - way.at];\n  if (!button", to: "other = balls(part)[way.at];\n  if (!button" },
  { name: 'the event comes after the change', file: W, from: "if (send(part, { phase: 'swap', to: value, by: e.detail ? 'hand' : 'key' })) to(part, value);", to: "to(part, value); send(part, { phase: 'swap', to: value, by: e.detail ? 'hand' : 'key' });" },
  { name: 'the focus stays in what gets small', file: W, from: "if (held) named(part, 'swap')?.focus({ preventScroll: true });", to: '' },
  { name: 'a small ball of 20 px on a wide page', file: W, from: 'WIDE = 46', to: 'WIDE = 20' },
  { name: 'nothing says the new world', file: W, from: "way.last = 0; write(named(part, 'said'), nameOf(balls(part)[way.at])); }", to: 'way.last = 0; }' },
  { name: 'the names of both are there all the time', file: S, from: "clamp((SEEN - spot.q) / SEEN, 0, 1).toFixed(3)", to: '1' },
  { name: 'the page jumps to the card', file: P, from: "const take = () => { card.focus({ preventScroll: true });", to: 'const take = () => { card.focus();' },
  { name: 'the focus stays where it was', file: P, from: 'let moved = focus && at !== card && take();', to: 'let moved = false;' },
  { name: 'a screen reader hears it two times', file: P, from: "moved ? ' ' : [thing.kind", to: "[thing.kind" },
  { name: 'a screen reader hears nothing when the focus stays', file: P, from: "moved ? ' ' : [thing.kind, thing.name, thing.line].filter(Boolean).join(', ')", to: "' '" },
  { name: 'the focus does not go back', file: P, from: "if (held && s.from?.isConnected) s.from.focus({ preventScroll: true });", to: '' },
  { name: 'the focus is taken from a person who is elsewhere', file: P, from: 'const held = !at || card.contains(at);', to: 'const held = true;' },
  { name: 'after a tag the way back goes to the tag', file: P, from: 'else if (at && !inside) s.from = at;', to: 'else if (at) s.from = at;' },
  { name: 'eight near things', file: P, from: 'near.slice(0, NEAR)', to: 'near.slice(1, NEAR + 1)' },
  { name: 'Escape does nothing', file: P, from: "e.key !== 'Escape'", to: "e.key !== 'Escapes'" },
  { name: 'an example is closed by the way back of the page', file: P, from: 's.own ||= focus;', to: 's.own = true;' },
  { name: 'the way back of a phone does not close it', file: P, from: 's.own ||= focus;', to: '' },
  { name: 'the app cannot refuse the way back', file: P, from: "if (id !== null && send(part, { phase: 'back', id, by })) hide(part);", to: "if (id !== null) { send(part, { phase: 'back', id, by }); hide(part); }" },
  { name: 'a tag has 36 px', file: PC, from: 'min-width: 44px; height: 44px;', to: 'min-width: 44px; height: 36px;' },
  { name: 'a card with no room is cut', file: PC, from: 'max-height: 100%; margin: 0;', to: 'margin: 0;' },
  { name: 'the event has only what was tapped', file: R, from: 'set: structuredClone({ ...w.set, [section.id]: value })', to: 'set: { [section.id]: value }' },
  { name: 'the app gets the set of the part itself', file: R, from: 'export const chosen = part => structuredClone(railOf(part).set);', to: 'export const chosen = part => railOf(part).set;' },
  { name: 'it changes when the app refuses', file: R, from: '[section.id]: value }) })) return;', to: '[section.id]: value }) }));' },
  { name: '"None" stays "None"', file: R, from: 'now.length === s.items.length ? w.words.none : w.words.all', to: 'w.words.none' },
  { name: '"All" puts them away', file: R, from: 'w.set[s.id].length === s.items.length ? [] : s.items.map(i => i.id)', to: '[]' },
  { name: 'an order does not turn round', file: R, from: 'now.id === item.id && item.ways?.length > 1 ? 1 - now.way : 0', to: '0' },
  { name: 'another order keeps the way of the last one', file: R, from: 'now.id === item.id && item.ways?.length > 1 ? 1 - now.way : 0', to: '1 - now.way' },
  { name: 'the marks do not change', file: R, from: "mark.toggleAttribute('data-on', !!own?.has(first.items[i].id))", to: "mark.toggleAttribute('data-on', true)" },
  { name: 'the rail says all of them are on', file: R, from: "on: own?.size ?? 0", to: 'on: first?.items.length ?? 0' },
  { name: 'new data forgets what was put away', file: R, from: 's.items.filter(i => !had.has(i.id) || was.set[s.id].includes(i.id)).map(i => i.id)', to: 's.items.map(i => i.id)' },
  { name: 'a new group is off', file: R, from: '!had.has(i.id) || was.set', to: 'was.set' },
  { name: 'after Escape the focus is nowhere', file: R, from: "if (!on && list.contains(part.getRootNode().activeElement)) rail.focus({ preventScroll: true });", to: '' },
  { name: 'the list goes out of the window', file: R, from: 'Math.max(EDGE, Math.min(r.left + r.width / 2 - own / 2, wide - EDGE - own))', to: 'r.left' },
  { name: 'the list is always under the rail', file: R, from: 'first ? low >= Math.min(320, r.top) :', to: 'first ? true :' },
  { name: 'the list stays where it was when the page scrolls', file: R, from: 'open.size ? addEventListener(type, follow, { passive: true, capture: true })', to: 'open.size ? 0' },
  { name: 'the list stays open under a tap beside it', file: R, from: "give(list, 'popover', 'auto');", to: "list.setAttribute('popover', 'manual');" },
  { name: 'a row has 32 px', file: RC, from: 'width: 100%; min-height: 44px;', to: 'width: 100%; min-height: 32px;' },
  { name: 'the arrows do nothing', file: R, from: 'if (group) arrows(e, group, root,', to: 'if (false) arrows(e, group, root,' },
  { name: 'an arc over the edge goes to nowhere', file: S, from: 'if (free) { placed.push({ i: l.i,', to: 'if (false) { placed.push({ i: l.i,' },
  { name: 'the list does not show the forms of the states', file: R, from: '...item.state && { state: item.state }', to: '' },
  { name: 'nothing of the swap is laid when the app draws the state', file: W, from: '  opens(el) { for (const part of within(el, `[data-part="${PART}"]`)) tell(part); },\n', to: '' },
  { name: 'the small ball is under the large one', file: WC, from: '[data-part="sphere-swap"] > [data-el="swap"] { position: absolute; z-index: 2;', to: '[data-part="sphere-swap"] > [data-el="swap"] { position: absolute; z-index: -1;' },
  // what the review found, each as it was before the repair
  { name: 'a tap goes on the data of before when the app brings new data', file: R, from: 'const now = rails.get(part), had', to: 'const now = w, had' },
  { name: 'new counts take the focus from the list', file: R, from: 'if (held) (all', to: 'if (false) (all' },
  { name: 'a section with a number for its id is not found', file: R, from: 'String(s.id) === own', to: 's.id === own' },
  { name: 'the seventh group has no colour', file: R, from: 'i % 6 + 1', to: 'i + 1' },
  { name: 'a list that went with its part stays open in the markup', file: R, from: 'gone.observe(list);', to: '' },
  { name: 'an id that is a number comes back as a word', file: P, from: '.indexOf(el)]?.id ?? el.dataset.id', to: '.indexOf(el)] && el.dataset.id' },
  { name: 'a card that is out of the page keeps the way back', file: P, from: ' seen.observe(card);', to: '' },
  { name: 'the focus goes with a tag', file: P, from: "if (!moved && inside && at.closest('[hidden]')) moved = take();", to: '' },
  { name: 'a card that is not seen says nothing', file: P, from: 'return focused() === card; };', to: 'return true; };' },
  { name: 'a card that is not in the page yet throws', file: P, from: 'if (!root.getElementById) return;', to: '' },
  { name: 'the way stops after one picture', file: W, from: 'if (on) way.raf ||= requestAnimationFrame(t => tick(part, t));', to: '' },
  { name: 'the first change is not said', file: W, from: "write(named(part, 'said'), nameOf(two[at])); // so", to: '// so' },
  { name: 'a button that is off swaps', file: W, from: '|| isOff(button)', to: '' },
  { name: 'a ball that could not hear stays large', file: W, from: 'if (way.room) draw(part, way); return way; }', to: 'return way; }' },
  { name: 'the word of the sphere for a mouse is that of the swap for in front', file: W, from: "'data-front'", to: "'data-over'" },
  { name: 'a choice goes on the data of before when the app brings new data', file: S, from: 'const now = worlds.get(w.part), at = now.index', to: 'const now = w, at = now.index' },
  { name: 'new data stops the flight', file: S, from: 'choose(w, kept, !!was.flight && at === kept)', to: 'choose(w, kept, false)' },
  { name: 'new data lets the arcs grow again', file: S, from: ' w.since = was.since;', to: '' },
  { name: 'two links of the same two points are two', file: S, from: 'had = pairs.get(key);', to: 'had = null;' },
  { name: 'a mouse that rests keeps the arcs', file: S, from: 'hover(w.part, -1); w.active = i;', to: 'w.active = i;' },
  { name: 'the focus that comes back after a mouse brings the mark', file: S, from: "if (!e.target.matches(':focus-visible')) return paint(part);", to: '' },
  // the cost of a change of look
  { name: 'each ball asks for its size in its frame', file: S, from: 'rooms.get(stage) ?? measured(stage)', to: 'measured(stage)' },
  { name: 'the small ball holds up the answer to a tap', file: S, from: "(w.spot?.q === 1 || !w.most)", to: 'false' },
  { name: 'a ball does not hear that its place has another size', file: S, from: 'rooms.set(target, room); const part', to: 'const part' },
  { name: 'a tag has a target of 34 px', file: PC, from: 'min-width: 44px; height: 44px; margin: 0; white-space: nowrap;', to: 'min-width: 44px; height: 34px; margin: 0; white-space: nowrap;' },
];

/** The test file of a fault: a fault of the sphere is looked for where the swap is tested too. */
const specs = ({ file, name }) => name.endsWith('brings the mark') ? ['lib-picked-card.spec'] : file.includes('sphere-swap') ? ['lib-sphere-swap.spec'] : file.includes('sphere') ? ['lib-sphere-arcs.spec', 'lib-sphere-swap.spec'] : file.includes('picked') ? ['lib-picked-card.spec'] : ['lib-filter-rail.spec'];
const run = n => new Promise(done => {
  const out = [], child = spawn('npx', ['playwright', 'test', ...specs(FAULTS[n - 1]), '--project', 'chromium', '--workers', '1', '--max-failures', '1', '--timeout', '20000', '--trace', 'off', '--reporter', 'json', '--output', `/tmp/i8-fault-${n}`], { cwd: fileURLToPath(new URL('../../../ui/', import.meta.url)), env: { ...process.env, FORCE_COLOR: '0', FAULT: String(n) } });
  child.stdout.on('data', d => out.push(d));
  child.on('close', () => {
    const red = []; let ran = false; const walk = s => { for (const x of s.specs ?? []) for (const { status, error } of x.tests.flatMap(t => t.results)) { if (status === 'passed') ran = true; if (status === 'failed' || status === 'timedOut') red.push([x.title, error?.message ?? '']); } (s.suites ?? []).forEach(walk); };
    try { walk(JSON.parse(Buffer.concat(out).toString())); } catch { /* nothing ran */ }
    // a page that does not start, or a fault that finds nothing to change, is no proof: only an expectation that failed is one
    if (/expect\(/.test(red[0]?.[1] ?? '')) ran = true; else red.length = 0;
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
