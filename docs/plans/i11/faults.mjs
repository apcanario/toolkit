// The planted faults of the five parts of step I11: each one is a small mistake in a file, and a test of ui/tests/lib-{trail,find,cited,line,worksteps,reading}.spec.ts must be red with it.
//   node docs/plans/i11/faults.mjs [from] [to]        runs the tests one time for each fault, three at a time, and prints which test found it. A run ends at its first red test
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const at = name => `lib/instruments/${name}`, TRAIL = at('trail-reader.js'), FIND = at('find-all.js'), CITED = at('cited-answer.js'), CITED_CSS = at('cited-answer.css'), LINE = at('line-in-place.js'), STEPS = at('work-steps.js'), PLACE = at('place.js'), PAGE = 'page';
export const FAULTS = [
  { name: 'Back begins at the top of the page', file: TRAIL, from: 'body.scrollTop = top;', to: 'body.scrollTop = 0;' },
  { name: 'Back forgets the link that led away', file: TRAIL, from: 'const goal = left ?? head', to: 'const goal = head' },
  { name: 'Back loses the focus of its button', file: TRAIL, from: 'if (button || !ours)', to: 'if (!ours)' },
  { name: 'the first page has a button that is disabled', file: TRAIL, from: "set(button, 'aria-disabled', off)", to: 'button.disabled = off' },
  { name: 'an old page comes over a new one', file: TRAIL, from: 'if (turn !== w.turn) return;', to: '' },
  { name: 'a late page takes the focus from a person who went on', file: TRAIL, from: 'const ours = held === from ||', to: 'const ours = true ||' },
  { name: 'the way is kept after the close', file: TRAIL, from: 'Object.assign(w, { way: [], at: null,', to: 'Object.assign(w, { at: null,' },
  { name: 'the close leaves the focus nowhere', file: TRAIL, from: "to.focus({ preventScroll: true });\n  look(part);", to: 'void 0;\n  look(part);' },
  { name: 'at the first page the browser goes back', file: TRAIL, from: '{ e.preventDefault(); back(part); }', to: '{ if (back(part)) e.preventDefault(); }' },
  { name: 'the way has no end', file: TRAIL, from: 'if (w.way.length > STEPS) w.way.shift();', to: '' },
  { name: 'a tap for a new tab stays in the reader', file: TRAIL, from: 'if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;', to: '' },
  { name: 'Escape in a source over the page closes the reader', file: TRAIL, from: 'if (own && part.contains(own)) return;', to: '' },
  { name: 'a page that never came is a step of the way', file: TRAIL, from: 'was !== to && w.here', to: 'was !== to' },
  { name: 'each letter is looked for', file: FIND, from: 'w.late = setTimeout(changed, TYPING,', to: 'w.late = setTimeout(changed, 0,' },
  { name: 'words in quotes are single words', file: FIND, from: '["“”„«»]([^"“”„«»]*)["“”„«»]?|', to: '' },
  { name: 'an answer for older words is shown', file: FIND, from: 'const now = () => turn === w.turn &&', to: 'const now = () => true ||' },
  { name: 'the counts are said at once', file: FIND, from: "tell(named(part, 'count'), told), REST)", to: "tell(named(part, 'count'), told), 0)" },
  { name: 'the arrow up from the first row goes nowhere', file: FIND, from: '(to < 0 ? input :', to: '(to < 0 ? list[0] :' },
  { name: 'Escape closes at once', file: FIND, from: 'if (input.value) { e.preventDefault();', to: 'if (!input) { e.preventDefault();' },
  { name: 'the way back is to the top of the list', file: FIND, from: 'scroller(row).scrollTop = opened.top;', to: 'scroller(row).scrollTop = 0;' },
  { name: 'there are more than 100 rows', file: FIND, from: 'MOST = 100', to: 'MOST = 400' },
  { name: 'more draws all rows again', file: FIND, from: 'row(old.get(String(r.id)), r,', to: 'row(undefined, r,' },
  { name: 'the first group takes all places', file: FIND, from: 'EACH = 5, ALONE', to: 'EACH = 0, ALONE' },
  { name: 'more that does not come takes the rows away', file: FIND, from: 'if (more) return trouble(w);', to: '' },
  { name: 'the arrow goes to a row of older words', file: FIND, from: "if (field && named(part, 'list').getAttribute('aria-busy') === 'true')", to: 'if (false)' },
  { name: 'the filters go when the words change', file: FIND, from: 'w.find(text, filters, more || w.limit)', to: 'w.find(text, text ? {} : filters, more || w.limit)' },
  { name: 'nothing says what one word alone finds', file: FIND, from: 'alone.length < 2 ||', to: 'alone.length < 99 ||' },
  { name: 'a part that did not load is not named', file: FIND, from: "for (const name of lost) texts.push(said(there.length ? words.lost : words.rest, { name }));", to: '' },
  { name: 'a number that the app does not know becomes a mark', file: CITED, from: 'if (!known.length) continue;', to: 'if (!known.length) known.push(...all.filter(n => w.by.set(n, { n, id: n, name: n })));' },
  { name: 'a screen reader hears only the number', file: CITED, from: "b.setAttribute('aria-label', said(w.words.mark, { n, name }));", to: '' },
  { name: 'a source that is gone has a button', file: CITED, from: 'if (gone) {', to: 'if (false) {' },
  { name: 'the source opens at its top and not at the place', file: CITED, from: 'if (place) page.scrollTop =', to: 'if (false) page.scrollTop =' },
  { name: 'a late source comes under the name of another', file: CITED, from: 'Object.assign(worlds.get(part) ?? { part, turn: 0, from: null },', to: 'Object.assign({ part, turn: 0, from: null },' },
  { name: 'the last mark takes the finger, not the nearest', file: CITED, from: 'const at = meant(e, hit, root),', to: 'const at = hit,' },
  { name: 'a comma begins a line', file: CITED, from: "/^[.,;:!?)\\]»”’\"'…]+/.exec(out[i + 1])?.[0] ?? ''", to: "''" },
  { name: 'numbers in code become marks', file: CITED, from: "'pre, code, a, button,", to: "'pre, button," },
  { name: 'the box of 44 px pushes the lines apart', file: CITED_CSS, from: 'margin-block: -14px;', to: 'margin-block: 0;' },
  { name: 'the words after a number take the finger', file: CITED_CSS, from: 'position: relative; z-index: 1; box-sizing', to: 'box-sizing' },
  { name: 'two marks of one fact lie over each other', file: CITED_CSS, from: ':not(:last-child) { margin-inline-end: 0; }', to: ':not(:last-child) { margin-inline-end: -12px; }' },
  { name: 'the found line is pushed down', file: LINE, from: 'else hold(part, w.line, add);', to: 'else add();' },
  { name: 'the place is moved to a part of a dot', file: PLACE, from: 'top: whole(box.scrollTop + off)', to: 'top: Math.floor(box.scrollTop + off - 1)' },
  { name: 'the side that is at its end asks for more', file: LINE, from: 'before: w.before + (w.first ? 0 : MORE)', to: 'before: w.before + MORE' },
  { name: 'the button that goes takes the focus with it', file: LINE, from: '  if (had) { give(w.line,', to: '  if (false) { give(w.line,' },
  { name: 'two taps ask two times', file: LINE, from: "if (button) set(button, 'aria-disabled', true);", to: '' },
  { name: 'nobody hears how many lines came', file: LINE, from: "tell(named(part, 'told'), start ? '' :", to: "tell(named(part, 'told'), true ? '' :" },
  { name: 'a screen reader hears each step', file: STEPS, from: 'EACH = 5000', to: 'EACH = 0' },
  { name: 'the last step is said after the answer', file: STEPS, from: "had = stop && part.getRootNode().activeElement === stop;\n  clearTimeout(w.late);", to: 'had = stop && part.getRootNode().activeElement === stop;' },
  { name: 'a late step begins the work again after a stop', file: STEPS, from: "if (w.is === 'stopped') return;", to: '' },
  { name: 'a step that failed has no word', file: STEPS, from: "make('b', { word: '' }, w.words.bad),", to: '' },
  { name: 'new work begins with the last step of the old one', file: STEPS, from: '  write(part, w.words.begins);', to: '' },
  { name: 'the answer does not say that it waits', file: STEPS, from: "set(answer, 'aria-busy', true);", to: '' },
  { name: 'the button to stop leaves the focus nowhere', file: STEPS, from: 'if (!fold.hidden) head.focus({ preventScroll: true }); else', to: 'if (!fold.hidden) ; else' },
  { name: 'the last row of the list stays behind the reader', file: PAGE, from: '{ scroll-padding-block-end: var(--reader-high); &::after', to: '{ &::after' },
  { name: 'the cross of the reader is a small target', file: PAGE, from: 'width: 44px; height: 44px; cursor: pointer; touch-action: manipulation; } [data-part="trail-reader"] [data-el="back"]', to: 'width: 30px; height: 30px; cursor: pointer; touch-action: manipulation; } [data-part="trail-reader"] [data-el="back"]' },
  { name: 'minimal: the found line has no line at its side', file: PAGE, from: '{ width: var(--bar); background: var(--ink); }', to: '{ width: var(--bar); }' },
  { name: 'rdr: where a thing is, is too pale to read', file: PAGE, from: '> span { color: var(--soft); font-size: 13px; line-height: 18px; }', to: '> span { color: var(--tick); font-size: 13px; line-height: 18px; }' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [from = 1, to = FAULTS.length] = process.argv.slice(2).map(Number), all = FAULTS.map((f, i) => [i + 1, f]).slice(from - 1, to), out = [];
  const specOf = f => ({ [TRAIL]: 'lib-trail', [FIND]: 'lib-find', [CITED]: 'lib-cited', [CITED_CSS]: 'lib-cited', [LINE]: 'lib-line', [PLACE]: 'lib-line', [STEPS]: 'lib-worksteps', [PAGE]: 'lib-reading' }[f.file]);
  const run = async () => { for (let job; (job = all.shift());) { const [n, f] = job, text = await new Promise(done => {
    const child = spawn('npx', ['playwright', 'test', specOf(f), '--project', 'chromium', '--workers', '1', '--max-failures', '1', '--output', `test-results/fault-${n}`], { cwd: fileURLToPath(new URL('../../../ui', import.meta.url)), env: { ...process.env, FAULT: String(n) } });
    let said = ''; child.stdout.on('data', d => { said += d; }); child.on('close', () => done(said));
  }); const red = /✘.*?› tests\/(lib-[\w]+)\.spec\.ts:\d+:\d+ › (.*?)(?: \([\d.]+m?s\))?$/m.exec(text); out[n] = `${red ? 'found' : 'NOT FOUND'}  ${f.name}\n       ${red ? `${red[1]}: ${red[2].slice(0, 150)}` : text.slice(-300).trim()}`; } };
  await Promise.all([run(), run(), run()]);
  for (const line of out.filter(Boolean)) console.log(line);
  const lost = out.filter(l => l?.startsWith('NOT')).length;
  console.log(`${out.filter(Boolean).length - lost} of ${out.filter(Boolean).length} found`);
  process.exitCode = lost ? 1 : 0;
}
