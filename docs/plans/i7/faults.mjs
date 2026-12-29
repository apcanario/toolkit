// The planted faults of the data sphere and the timeline thread: each one is a small mistake in a file, and a test of ui/tests/lib-sphere.spec.ts or lib-thread.spec.ts must be red with it.
//   node docs/plans/i7/faults.mjs [numbers]     runs the tests one time for each fault, four at a time, and prints which test found it. A run ends at its first red test
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const S = 'lib/instruments/sphere.js', SC = 'lib/instruments/sphere.css', T = 'lib/instruments/thread.js', TC = 'lib/instruments/thread.css';
export const FAULTS = [
  { name: 'the ball turns half as far as the finger', file: S, from: 'k = 0.0052 / Math.sqrt(w.zoom) / (two.length + 1);', to: 'k = 0.0026 / Math.sqrt(w.zoom) / (two.length + 1);' },
  { name: 'it does not run on', file: S, from: "w.v = w.v.map(v => v * 0.955 ** (dt * 60));", to: 'w.v = [0, 0];' },
  { name: 'it never slows down', file: S, from: '0.955 ** (dt * 60)', to: '1' },
  { name: 'a finger that rested still throws it', file: S, from: 'if (e.timeStamp - h.at > HELD || left.length || h.many)', to: 'if (left.length || h.many)' },
  { name: 'a drag is a tap too', file: S, from: 'if (h.moved || left.length || h.many) {', to: 'if (left.length || h.many) {' },
  { name: 'a pinch has no end', file: S, from: 'HIGH = 3.4', to: 'HIGH = 9' },
  { name: 'a pinch goes too far away', file: S, from: 'LOW = 0.6', to: 'LOW = 0.2' },
  { name: 'a small point takes a tap only on itself', file: S, from: 'reach = Math.max(REACH, b.r[i] + 14 + 3 * b.named[i])', to: 'reach = b.r[i] + 4' },
  { name: 'a point at the back takes a tap', file: S, from: 'if (b.z[i] < -0.15 || !isIn(w, i)) continue;', to: 'if (!isIn(w, i)) continue;' },
  { name: 'a group that is away takes a tap', file: S, from: 'if (b.z[i] < -0.15 || !isIn(w, i)) continue;', to: 'if (b.z[i] < -0.15) continue;' },
  { name: 'the event comes after the choice', file: S, from: "  if (!send(w.part, { phase: 'choose', id: point.id, point, by })) return;", to: "  choose(w, i); if (!send(w.part, { phase: 'choose', id: point.id, point, by })) return;" },
  { name: 'the names lie over each other', file: S, from: 'y < p.y + Math.max(15, p.tall) && p.y < y + Math.max(15, tall)', to: 'y < p.y + 8 && p.y < y + 8' },
  { name: 'a name goes out at the edge', file: S, from: 'x >= 4 && x + wide <= W - 4 && y >= 2 && y + tall <= H - 2', to: 'true' },
  { name: 'the places are of chance', file: S, from: 'rnd = chance(String(w.points[i].id))', to: 'rnd = Math.random' },
  { name: 'the wheel takes the page', file: S, from: "if (!w || isOff(part) || !(e.ctrlKey || part.getRootNode().activeElement === named(part, 'list'))) return;", to: 'if (!w || isOff(part)) return;' },
  { name: 'less motion still flies', file: S, from: 'const t = calm ? 1 : ', to: 'const t = ' },
  { name: 'less motion still turns by itself', file: S, from: 'w.turns = !calm && ', to: 'w.turns = ' },
  { name: 'it runs out of view', file: S, from: 'seen = w.inView || (calm && part.checkVisibility?.({ contentVisibilityAuto: true }))', to: 'seen = true' },
  { name: 'a choice before the first frame flies to nowhere', file: S, from: '  matrix(w); // a choice can come before the first frame\n', to: '' },
  { name: 'the links are not in the list', file: S, from: '[w.chosen, ...w.tied.map(t => t.to)]', to: '[w.chosen]' },
  { name: 'Escape does nothing', file: S, from: "e.key === 'Escape' && w.chosen >= 0", to: "e.key === 'Escapes'" },
  { name: 'the mark stands beside the point', file: SC, from: 'left: -22px; top: -22px;', to: 'left: 0; top: 0;' },
  { name: 'the plural is always the English one', file: S, from: 'new Intl.PluralRules(w.words.lang)', to: "new Intl.PluralRules('en')" },
  { name: 'the whole stage holds the finger', file: SC, from: 'overflow: hidden; cursor: default; }', to: 'overflow: hidden; touch-action: none; }' },
  { name: 'all links grow at once', file: S, from: '(age - j * AFTER) / GROW', to: 'age / GROW' },
  { name: 'the days of a closed year stay in the page', file: T, from: "if (!w.open.has(year)) li.querySelector('[data-fold]')?.remove();", to: '' },
  { name: 'only one year can be open', file: T, from: 'if (on) w.open.add(year);', to: 'if (on) { for (const y of [...w.open]) unfold(w, y, false); w.open.add(year); }' },
  { name: 'a guess is written as if it were sure', file: T, from: "d.about ? said(w.words.about, d) : ", to: '' },
  { name: 'all discs are as large', file: T, from: 'Math.round(3 + Math.sqrt(n) * 3.4)', to: '20' },
  { name: 'the order forgets what is open', file: T, from: 'w.order = way; w.at = null;', to: 'w.order = way; w.at = null; w.open.clear();' },
  { name: 'the thing beside the year is the first one', file: T, from: '(b.data.weight ?? 1) > (a.data.weight ?? 1) ? b : a', to: 'a' },
  { name: 'a silence has one height', file: TC, from: 'min(6, var(--years)) * 16px', to: '16px' },
  { name: 'each day is a tab stop', file: T, from: "for (const d of days) set(d, 'tabindex', d === on ? 0 : -1);", to: "for (const d of days) set(d, 'tabindex', 0);" },
  { name: 'the small points stay out of view', file: T, from: 'if (!on) return disc.replaceChildren();', to: 'if (!on) return;' },
  { name: 'the app cannot refuse', file: T, from: "if (send(part, { phase: 'open', year, on, by })) unfold(w, year, on); return; }", to: "send(part, { phase: 'open', year, on, by }); unfold(w, year, on); return; }" },
  { name: 'the days come all at once', file: TC, from: 'calc(var(--i) * 28ms)', to: '0ms' },
  { name: 'less motion still unfolds and goes round', file: T, from: "part.toggleAttribute('data-calm', still(part));", to: '' },
  { name: 'with less motion the ball waits until it is in view', file: S, from: 'seen = w.inView || (calm && part.checkVisibility?.({ contentVisibilityAuto: true }))', to: 'seen = w.inView' },
  { name: 'the last year holds the page', file: TC, from: 'overscroll-behavior: auto;', to: 'overscroll-behavior: contain;' },
  { name: 'a name covers a mark', file: S, from: '&& !covers(i, x, y, wide, tall, more, level) &&', to: '&&' },
  { name: 'a name jumps to its other side', file: S, from: 'const rest = b.still && !held ? 0 : REST;', to: 'const rest = 0;' },
  { name: 'a name that went never comes back', file: S, from: 'if (now - gone < long) return waits = true;', to: 'return waits = true;' },
  { name: 'a name reads as that of another mark', file: S, from: 'Math.max(marks[k + 3], own + clear)', to: 'marks[k + 3]' },
  { name: 'a line goes through a name with no ground', file: S, from: 'if (!w.open) return false;', to: 'return false;' },
  { name: 'a row does not say if it is in view', file: T, from: 'views.observe(r); ', to: '' },
  { name: 'a year that is not drawn yet is held too high', file: TC, from: 'contain-intrinsic-size: auto var(--thread-high);', to: 'contain-intrinsic-size: auto 112px;' },
  { name: 'the name of what is chosen blinks on its way', file: S, from: '? w.flight.part < ARRIVED :', to: '? false :' },
];

const run = n => new Promise(done => {
  const spec = FAULTS[n - 1].file.includes('sphere') ? 'lib-sphere' : 'lib-thread', out = [], child = spawn('npx', ['playwright', 'test', spec, '--project', 'chromium', '--grep-invert', 'all looks', '--workers', '1', '--max-failures', '1', '--timeout', '20000', '--trace', 'off', '--reporter', 'json', '--output', `/tmp/i7-fault-${n}`], { cwd: fileURLToPath(new URL('../../../ui/', import.meta.url)), env: { ...process.env, FORCE_COLOR: '0', FAULT: String(n) } });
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
