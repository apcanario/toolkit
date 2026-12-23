// The planted faults of the handpan: each one is a small mistake in a file, and a test of ui/tests/lib-handpan.spec.ts must be red with it.
//   node docs/plans/i1/faults.mjs        runs the behaviour tests one time for each fault, four at a time, and prints which test found it
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const JS = 'lib/instruments/handpan.js', FRAMES = 'lib/instruments/frames.js', CSS = 'lib/instruments/instruments.css', HTML = 'lib/instruments/handpan.html';
export const FAULTS = [
  { name: 'the event leaves in a later task', file: JS, from: "if (send(part, { value: valueOf(field), strength, at, by, item: field })) show(part, field, { strength, at, by });", to: "setTimeout(() => { if (send(part, { value: valueOf(field), strength, at, by, item: field })) show(part, field, { strength, at, by }); });" },
  { name: 'a second finger is not heard', file: JS, from: 'if (!part || e.button) return;', to: 'if (!part || e.button || !e.isPrimary) return;' },
  { name: 'a slide does not hit the next field', file: JS, from: "strike(finger.part, own, 'slide', SLIDE, p);", to: '' },
  { name: 'a slide hits the same field again when it comes back', file: JS, from: 'if (own && own !== finger.last)', to: 'if (own)' },
  { name: 'the click after a touch is a second hit', file: JS, from: 'if (last === undefined || e.timeStamp - last > 700)', to: 'if (true)' },
  { name: 'the click of a screen reader is lost', file: JS, from: "strike(part, field, 'click', HAND);", to: 'return;' },
  { name: 'a key that is held hits again and again', file: JS, from: 'if (e.repeat || keys.has(e.code)) return;', to: '' },
  { name: 'an arrow plays', file: JS, from: 'return free.at(to % free.length)?.focus();', to: "free.at(to % free.length)?.focus(); return strike(part, free.at(to % free.length), 'key', HAND);" },
  { name: 'each field is a tab stop', file: JS, from: "rove(fields, fields.find(f => f.getAttribute('tabindex') === '0'));", to: '' },
  { name: 'a field that is off plays', file: JS, from: 'if (isOff(field)) return;\n  const r', to: 'const r' },
  { name: 'the app cannot refuse', file: JS, from: 'at, by, item: field })) show(', to: 'at, by, item: field }) || true) show(' },
  { name: 'less motion is not told to the look', file: FRAMES, from: 'low.matches || ', to: '' },
  { name: 'the place is from the corner', file: JS, from: '/ r.width * 2 - 1)', to: '/ r.width)' },
  { name: 'a hit never ends', file: JS, from: "field.removeAttribute('data-hit');", to: '' },
  { name: 'a note of the app sends an event', file: JS, from: "if (field) show(part, field, { strength,", to: "if (field) send(part, { value: valueOf(field) }), show(part, field, { strength," },
  { name: 'the frames go on at rest', file: JS, from: 'if (fields.some(f => f.level > 0) || on.late && on.late < 60) paint(part);', to: 'paint(part);' },
  { name: 'a finger that is up still holds the field', file: JS, from: 'over(finger, null);\n}', to: '}' },
  { name: 'a finger on a field scrolls the page', file: CSS, from: 'touch-action: none;', to: '' },
  { name: 'a field has no name', file: HTML, from: '<span data-el="note">F</span><span data-el="octave">4</span>', to: '' },
  { name: 'the part has no role', file: JS, from: "give(part, 'role', 'group');", to: '' },
];

const run = n => new Promise(done => {
  const out = [], child = spawn('npx', ['playwright', 'test', 'lib-handpan', '--project', 'chromium', '--grep-invert', 'all looks', '--workers', '1', '--reporter', 'json', '--output', `/tmp/handpan-fault-${n}`], { cwd: fileURLToPath(new URL('../../../ui/', import.meta.url)), env: { ...process.env, FAULT: String(n) } });
  child.stdout.on('data', d => out.push(d));
  child.on('close', () => {
    const red = []; let green = 0; const walk = s => { for (const x of s.specs ?? []) if (x.ok) green++; else if (!x.ok && x.tests.some(t => t.results.some(r => r.status === 'failed' || r.status === 'timedOut'))) red.push([x.title, x.tests[0].results.find(r => r.error)?.error.message.split('\n')[0]]); (s.suites ?? []).forEach(walk); };
    try { walk(JSON.parse(Buffer.concat(out).toString())); } catch (e) { red.push(['the tests did not run', String(e)]); done([n, red[0]]); return; }
    // a page that does not start makes each test red: that is no proof
    done([n, green ? red[0] : ['the tests did not run', '']]);
  });
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).map(Number), list = FAULTS.map((_, i) => i + 1).filter(n => !only.length || only.includes(n)), found = [];
  await Promise.all(Array.from({ length: 4 }, async () => { while (list.length) found.push(await run(list.shift())); }));
  for (const [n, red] of found.sort((a, b) => a[0] - b[0])) console.log(`${String(n).padStart(2)} ${red && red[0] !== 'the tests did not run' ? 'found' : 'NOT FOUND'}  ${FAULTS[n - 1].name}${red ? `\n     by: ${red[0]}` : ''}`);
  const good = found.filter(f => f[1] && f[1][0] !== 'the tests did not run').length;
  console.log(`${good} of ${found.length} found`);
  process.exitCode = good === found.length ? 0 : 1;
}
