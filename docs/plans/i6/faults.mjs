// The planted faults of the step grid and the queued switch: each one is a small mistake in a file, and a test of ui/tests/lib-steps.spec.ts must be red with it.
//   node docs/plans/i6/faults.mjs        runs the tests one time for each fault, four at a time, and prints which test found it. A run ends at its first red test
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const GRID = 'lib/instruments/step-grid.js', LAYOUT = 'lib/instruments/step-grid.css', QUEUE = 'lib/instruments/queued-switch.js', PAGE = 'page', LOOKS = 'all looks', AT = '.sg-row { --c: var(--work); }';
export const FAULTS = [
  { name: 'a fast stroke leaves steps out', file: GRID, from: 'const REACH = 12', to: 'const REACH = 4000' },
  { name: 'a stroke turns each step the other way', file: GRID, from: "put(stroke.part, own, stroke.on, 'draw');", to: "put(stroke.part, own, !isOn(own), 'draw');" },
  { name: 'the way back takes away again', file: GRID, from: ' || stroke.done.has(own)', to: '' },
  { name: 'a finger that is up is still seen', file: GRID, from: '    pointerup: lift,\n', to: '' },
  { name: 'the click after a touch is a second tap', file: GRID, from: ' || e.timeStamp - last > CLICK', to: ' || true' },
  { name: 'a screen reader cannot turn a step', file: GRID, from: "put(part, step, !isOn(step), 'click');", to: 'void 0;' },
  { name: 'the event leaves in a later task', file: GRID, from: "put(part, step, stroke.on, 'hand');", to: "setTimeout(() => put(part, step, stroke.on, 'hand'));" },
  { name: 'the app cannot refuse a step', file: GRID, from: "by, item: step })) set(", to: "by, item: step }) || true) set(" },
  { name: 'a step that is off is drawn over', file: GRID, from: 'if (isOn(step) === on || offStep(part, step)) return;', to: 'if (isOn(step) === on) return;' },
  { name: 'the arrows go round at the end', file: GRID, from: "if (!to || to === step) return;", to: 'to ??= lists[r][0];' },
  { name: 'up and down go to the next step', file: GRID, from: 'ArrowDown: [1, 0]', to: 'ArrowDown: [0, 1]' },
  { name: 'Shift draws nothing', file: GRID, from: "put(part, to, isOn(step), 'key');", to: 'void 0;' },
  { name: 'each step is a tab stop', file: GRID, from: "    rove(steps, steps.find(s => s.getAttribute('tabindex') === '0'));\n", to: '' },
  { name: 'the name of the row is not heard', file: GRID, from: "words.replace('{row}', name?.textContent.trim() ?? '')", to: "words.replace('{row}', '')" },
  { name: 'a name of the app is written over', file: GRID, from: "if (step.hasAttribute('aria-label') && step.getAttribute('aria-label') !== given.get(step)) return;", to: '' },
  { name: 'the old step of now stays marked', file: GRID, from: "if (!next.includes(el)) el.removeAttribute('data-now');", to: '' },
  { name: 'now is written again and again', file: GRID, from: "set(el, 'data-now', '');", to: "el.setAttribute('data-now', '');" },
  { name: 'an app that draws the state itself is written to', file: GRID, from: '  if (isControlled(stroke.part)) return;\n', to: '' },
  { name: 'a stroke scrolls the page', file: LAYOUT, from: 'touch-action: none;', to: 'touch-action: auto;' },
  { name: 'a step is 40 px high', file: LAYOUT, from: 'clamp(44px, (100cqh', to: 'clamp(40px, .7 * (100cqh' },
  { name: 'there is a hole between two steps', file: LAYOUT, from: 'width: calc(var(--step-wide) - .02px);', to: 'width: calc(var(--step-wide) - 4px); margin-right: 4px;' },
  { name: 'a row breaks in the middle of a beat', file: LAYOUT, from: '--step-half: round(up, var(--steps, 8) / 2, var(--step-beat));', to: '--step-half: 5;' },
  { name: 'a week does not fit in one line', file: LAYOUT, from: '--step-names: 0px; --step-side: 8px;', to: '--step-names: 0px; --step-side: 40px;' },
  { name: 'a tap turns before the bar', file: QUEUE, from: 'wait(part, item, back ? null : on);', to: "{ set(switchOf(item), 'aria-checked', on); wait(part, item, null); }" },
  { name: 'a second tap does not take it back', file: QUEUE, from: 'const back = waits(item)', to: 'const back = false' },
  { name: 'at the bar nothing turns', file: QUEUE, from: "if (go) set(switchOf(item), 'aria-checked', on);", to: '' },
  { name: 'a switch that the app turned waits on', file: QUEUE, from: "item.dataset.waiting === (isOn(item) ? 'on' : 'off')", to: 'false' },
  { name: 'nobody hears that it waits', file: QUEUE, from: "waits(item) ? set(button, 'aria-describedby', idOf(state, part.getRootNode())) :", to: 'if (true)' },
  { name: 'the words of the wait are not said with the name', file: QUEUE, from: "give(words, 'aria-atomic', true);", to: '' },
  { name: 'one look has a smaller step', file: PAGE, in: LOOKS, from: AT, to: AT + '.sg-step{width:40px!important}' },
  { name: 'one look has its names in another place', file: PAGE, in: LOOKS, from: AT, to: AT + '.sg-name.sg-name.sg-name.sg-name{left:12px}' },
  { name: 'a step grows under the finger', file: PAGE, in: LOOKS, from: AT, to: AT + '.sg-step[data-down]{height:60px!important}' },
  { name: 'the show is loud', file: PAGE, in: LOOKS, from: AT, to: AT + '.sg-step[data-down]{box-shadow:0 0 0 30px red!important;z-index:9}' },
  { name: 'now is seen by its colour alone', file: PAGE, in: LOOKS, from: AT, to: AT + '.sg-step[data-now]::before{border-color:transparent!important;box-shadow:none!important}' },
  { name: 'waiting looks as it did before the tap', file: PAGE, in: LOOKS, from: AT, to: AT + '.qs [data-waiting] *,.qs [data-waiting] *::before,.qs [data-waiting] *::after{border-style:solid!important;outline:none!important}.qs [data-waiting]>.qs-key::before,.qs [data-waiting="on"]>.qs-key>.qs-lamp::after{display:none!important}' },
  { name: 'a look has no mark of the focus', file: PAGE, in: LOOKS, from: AT, to: AT + '.sg-step:focus-visible{outline:none!important}' },
  { name: 'the first of a beat has no mark', file: PAGE, in: LOOKS, from: '.sg-step[data-first]::before { box-shadow: inset 0 0 0 1px var(--thin), inset 3px 0 0 var(--ink); }', to: '.sg-step{color:transparent!important}' },
  { name: 'Tab goes only to the first switch', file: 'lib/instruments/queued-switch.js', from: "give(button, 'role', 'switch');", to: "give(button, 'role', 'switch'); give(button, 'tabindex', item === items[0] ? 0 : -1);" },
  { name: 'Enter does nothing on a switch', file: 'lib/instruments/queued-switch.js', from: '    click(e) {', to: "    keydown(e) { if (e.key === 'Enter' && partOf(e, PART)) e.preventDefault(); },\n    click(e) {" },
  { name: 'two fingers whose first px goes up take the next tap', file: 'lib/strokes.js', from: 'at.pair !== false && lead', to: 'at.pair && lead' },
  { name: 'two fingers that go up are held to the end', file: 'lib/strokes.js', from: 'at.pair !== false && lead > -5', to: 'true' },
  { name: 'a pinch of two fingers is held', file: 'lib/strokes.js', in: 'scroll are as with no library', from: "const goes = side => ", to: "const goes = side => two || " },
];

const run = n => new Promise(done => {
  const where = FAULTS[n - 1].in, out = [], child = spawn('npx', ['playwright', 'test', 'lib-steps', '--project', 'chromium', where ? '--grep' : '--grep-invert', LOOKS, '--workers', '1', '--max-failures', '1', '--timeout', '15000', '--reporter', 'json', '--output', `/tmp/step-fault-${n}`], { cwd: fileURLToPath(new URL('../../../ui/', import.meta.url)), env: { ...process.env, FORCE_COLOR: '0', FAULT: String(n) } });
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
