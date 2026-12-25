// The planted faults of the four parts of step I9: each one is a small mistake in a file, and a test of ui/tests/lib-{tasks,facets,ladder,handbook}.spec.ts must be red with it.
//   node docs/plans/i9/faults.mjs [from] [to]        runs the tests one time for each fault, four at a time, and prints which test found it. A run ends at its first red test
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const at = name => `lib/instruments/${name}`, PLACE = at('place.js'), ROWS = at('role-rows.js'), MAKE = at('make.js'), CARDS = at('task-cards.js'), FACETS = at('facets.js'), LADDER = at('ladder.js'), PAGE = 'page';
export const FAULTS = [
  { name: 'a card moves away from the finger when the page gets shorter', file: PLACE, from: 'if (low > 0.5) {', to: 'if (low > 1e9) {' },
  { name: 'what closes over the finger moves it', file: PLACE, from: 'const off = topOf(el) - goal, to', to: 'const off = 0, to' },
  { name: 'in Safari a head stays a pixel away', file: PLACE, from: 'go(Math.round(to))', to: 'go(to)' },
  { name: 'a head that is stuck to the top jumps when its card closes', file: PLACE, from: "part.dataset.holding = '';", to: '' },
  { name: 'two changes in one moment leave the page without its own hold', file: PLACE, from: 'if (--on.by) return;', to: 'on.was = el.style.overflowAnchor;' },
  { name: 'a box that is not full gets too little room', file: PLACE, from: 'low + box.clientHeight', to: 'low' },
  { name: 'the empty room stays for ever', file: PLACE, from: "from.addEventListener('scroll', less, { passive: true });", to: '' },
  { name: 'only the page can scroll', file: PLACE, from: 'overflowY)) return at;', to: 'overflowY)) break;' },
  { name: 'an address opens nothing at the start', file: PLACE, from: 'if (part.isConnected) ask(part, opens);', to: '' },
  { name: 'a new address is not heard', file: PLACE, from: "addEventListener('hashchange'", to: "addEventListener('hashchang'" },
  { name: 'print leaves the cards closed', file: PLACE, from: 'for (const d of shut) d.open = true;', to: '' },
  { name: 'after the print all stay open', file: PLACE, from: 'return () => { for (const d of shut) d.open = false; };', to: 'return () => {};' },
  { name: 'a step of the scale is one too high', file: ROWS, from: 'on: i < at', to: 'on: i <= at' },
  { name: 'a screen reader hears no step', file: ROWS, from: "  el.setAttribute('aria-label', said(words.step", to: "  void ('aria-label', said(words.step" },
  { name: 'a step that the scale does not have is taken', file: ROWS, from: '!Number.isInteger(at) || at < 1 || at > of', to: 'false' },
  { name: 'the event of the disclosure goes on to the app', file: MAKE, from: 'e.stopPropagation(); e.preventDefault(); //', to: 'e.preventDefault(); //' },
  { name: 'a key is told as a hand', file: MAKE, from: 'hand = e.detail > 0', to: 'hand = true' },
  { name: 'a card that opens closes the others', file: CARDS, from: '  fold.open = on;', to: '  for (const li of fold.parentElement.parentElement.children) li.firstElementChild.open = false;\n  fold.open = on;' },
  { name: 'the app cannot refuse a card', file: CARDS, from: "if (!send(part, { phase: 'open', id, on, by })) return;", to: "send(part, { phase: 'open', id, on, by });" },
  { name: 'the warning is not a note for a screen reader', file: CARDS, from: "p.setAttribute('role', 'note'); ", to: '' },
  { name: 'the steps stand in the wrong order', file: CARDS, from: '...t.steps.map((s, i)', to: '...[...t.steps].reverse().map((s, i)' },
  { name: 'a closed card does not say its level', file: CARDS, from: "level?.getAttribute('aria-label'), ...tags", to: '...tags' },
  { name: 'new data closes what was open', file: CARDS, from: '...was ? opened(part) : []', to: '...[]' },
  { name: 'the roles in a card tell the app of the cards', file: CARDS, from: "named(part, 'cards').addEventListener('partchange', e => e.stopPropagation());", to: '' },
  { name: 'show() leaves all in the list', file: CARDS, from: 'li.hidden = away;', to: 'li.hidden = false;' },
  { name: 'a count does not know the other groups', file: FACETS, from: '    if (missed > 1) continue;', to: '    missed = Math.min(missed, 1);' },
  { name: 'a group with `every` takes one of them', file: FACETS, from: 'g.every ? want.every(', to: 'g.every ? want.some(' },
  { name: 'a choice that leads to nothing looks like the others', file: FACETS, from: 'none = n === 0 && !chosen', to: 'none = n === -1 && !chosen' },
  { name: 'a choice that is on and leads to nothing cannot go', file: FACETS, from: 'none = n === 0 && !chosen && !!b.value', to: 'none = n === 0 && !!b.value' },
  { name: 'a chip that goes takes the focus with it', file: FACETS, from: 'if (had) (next', to: 'if (!w) (next' },
  { name: 'the chips stand in the order of the taps', file: FACETS, from: "own = g.choices.map(c => String(c.id)).filter(id => on.has(id))", to: "own = [...on].filter(id => g.choices.some(c => String(c.id) === id))" },
  { name: 'an address can bring a choice that is not there', file: FACETS, from: "own = g.choices.map(c => String(c.id)).filter(id => on.has(id))", to: 'own = [...on]' },
  { name: 'each letter is an event', file: FACETS, from: 'w.late = setTimeout(typed, TYPING, w,', to: 'w.late = setTimeout(typed, 0, w,' },
  { name: 'a search knows accents', file: FACETS, from: ".replace(/\\p{M}/gu, '')", to: '' },
  { name: 'the groups stay in the sheet in a wide place', file: FACETS, from: 'side.append(box);', to: '' },
  { name: 'the line does not say that the app counts', file: FACETS, from: "if (waits) set(line, 'aria-busy', true); else", to: 'if (!waits)' },
  { name: 'the app gets the state itself and can change it', file: FACETS, from: 'export const state = part => structuredClone(worldOf(part).state)', to: 'export const state = part => worldOf(part).state' },
  { name: 'the groups move inside the call of the size watcher', file: FACETS, from: 'requestAnimationFrame(() => { for (const { target, contentRect }', to: '(run => run())(() => { for (const { target, contentRect }' },
  { name: 'the choice inside tells the app too', file: FACETS, from: "    e.stopPropagation(); e.preventDefault();\n    toggle(", to: '    e.preventDefault();\n    toggle(' },
  { name: 'where one stands is one too far', file: LADDER, from: "i === at ? 'now' : i === at + 1", to: "i === at + 1 ? 'now' : i === at" },
  { name: 'two stages are open', file: LADDER, from: 'other.firstElementChild.open = on && other === li;', to: 'if (other === li) other.firstElementChild.open = on;' },
  { name: 'the way to the next leaves the focus behind', file: LADDER, from: "      headOf(li).focus({ preventScroll: true });\n    },", to: '    },' },
  { name: 'the next stage does not open where the old one was', file: LADDER, from: 'if (inView(old)) hold(', to: 'if (!inView(old)) hold(' },
  { name: 'the arrows do nothing', file: LADDER, from: '      if (to) headOf(to).focus();', to: '' },
  { name: 'a thing that is done is not heard as done', file: LADDER, from: 'met ? w.words.ready : w.words.open', to: 'w.words.open' },
  { name: 'the way to the next stage is a small target', file: PAGE, from: '[data-part="ladder"] [data-to] {', to: '[data-part="ladder"] [data-to] { height: 36px; min-height: 0 !important;' },
  { name: 'wado: quiet words are too pale', file: PAGE, from: '.tk [data-state] { font: 400 13px/18px var(--mono); color: var(--text-secondary); }', to: '.tk [data-state] { font: 400 13px/18px var(--mono); color: var(--border-active); }' },
  { name: 'minimal: a full mark and an empty one are the same', file: PAGE, from: '.tk [data-pip][data-on] { background: var(--ink); }', to: '' },
  { name: 'rcl: the next stage looks as the later ones', file: PAGE, from: '.tk [data-is="next"] [data-rung] { width: 22px; height: 22px; }', to: '.tk [data-is="next"] [data-rung] { width: 9px; height: 9px; }' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [from = 1, to = FAULTS.length] = process.argv.slice(2).map(Number), all = FAULTS.map((f, i) => [i + 1, f]).slice(from - 1, to), out = [];
  const specOf = f => f.file === PAGE ? ['lib-handbook'] : { [CARDS]: ['lib-tasks'], [ROWS]: ['lib-tasks'], [MAKE]: ['lib-tasks'], [FACETS]: ['lib-facets'], [LADDER]: ['lib-ladder'], [PLACE]: ['lib-tasks', 'lib-ladder'] }[f.file];
  const run = async () => { for (let job; (job = all.shift());) { const [n, f] = job, text = await new Promise(done => {
    const child = spawn('npx', ['playwright', 'test', ...specOf(f), '--project', 'chromium', '--workers', '1', '--max-failures', '1', '--grep-invert', '300 cards', '--output', `test-results/fault-${n}`], { cwd: fileURLToPath(new URL('../../../ui', import.meta.url)), env: { ...process.env, FAULT: String(n) } });
    let said = ''; child.stdout.on('data', d => { said += d; }); child.on('close', () => done(said));
  }); const red = /✘.*?› tests\/(lib-[\w]+)\.spec\.ts:\d+:\d+ › (.*?)(?: \([\d.]+m?s\))?$/m.exec(text); out[n] = `${red ? 'found' : 'NOT FOUND'}  ${f.name}\n       ${red ? `${red[1]}: ${red[2].slice(0, 150)}` : text.slice(-300).trim()}`; } };
  await Promise.all([run(), run(), run(), run()]);
  for (const line of out.filter(Boolean)) console.log(line);
  const lost = out.filter(l => l?.startsWith('NOT')).length;
  console.log(`${out.filter(Boolean).length - lost} of ${out.filter(Boolean).length} found`);
  process.exitCode = lost ? 1 : 0;
}
