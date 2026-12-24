// The planted faults of step I10: each one is a small mistake in a file, and a test of ui/tests/lib-glossary, lib-pictures, lib-film or lib-language must be red with it.
//   node docs/plans/i10/faults.mjs [numbers]     runs the tests of that part one time for each fault, four at a time, and prints which test found it. A run ends at its first red test
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const at = name => `lib/instruments/${name}`, S = at('finder.js'), G = at('glossary.js'), P = at('picture-dictionary.js'), F = at('film.js'), L = at('language.js');
export const FAULTS = [
  // the search and the strip
  { name: 'an accent hides a word', file: S, from: ".replace(/[\\u0300-\\u036f]/g, '').toLowerCase()) {", to: '.toLowerCase()) {' },
  { name: 'a space too few hides a name', file: S, from: ' || words.length > 0 && own.tight.includes(words.join(\'\'))', to: '' },
  { name: 'a mark leaves the accent behind its letter out', file: S, from: "one[1]++;", to: 'break;' },
  { name: 'one word of the search is enough', file: S, from: 'words.every(w => own.wide', to: 'words.some(w => own.wide' },
  { name: 'only the first word is marked', file: S, from: 'for (const w of words) look(wide, w);', to: 'look(wide, words[0]);' },
  { name: 'a jump goes to its section with the head over it', file: S, from: '(h.right > l.left + 1 ? h.height : 0)', to: '0' },
  { name: 'the last section is never on in the strip', file: S, from: 'const id = s.pinned?.id ?? on?.dataset.section', to: 'const id = on?.dataset.section' },
  { name: 'the strip does not follow a scroll by hand', file: S, from: 'if (s.pinned && (Math', to: 'if (false && (Math' },
  { name: 'a section with nothing in it is not off', file: S, from: "else set(b, 'aria-disabled', true);", to: '' },
  { name: 'the arrows stop at a name that is off', file: S, from: 'itemsOf(part).filter(b => !isOff(b)), i =', to: 'itemsOf(part), i =' },
  { name: 'a jump leaves the focus on the strip', file: S, from: "if (focus) to.querySelector", to: "if (!focus) to.querySelector" },
  { name: 'Escape in the field goes on to what is round the part', file: S, from: 'e.preventDefault(); e.stopPropagation(); input', to: 'e.preventDefault(); input' },
  { name: 'what one reads is the term above it', file: S, from: 'seen.find(r => r.top >= from - 4) ?? seen[0]', to: 'seen[0]' },
  // the glossary
  { name: 'nothing found is not said', file: G, from: "none && own.length ? said(words.none, { text: text.trim() }) : ", to: '' },
  { name: 'a term with a reading stands under its own first sign', file: G, from: 'key: String(t.reading ?? t.term)', to: 'key: String(t.term)' },
  { name: 'the other order goes to the start of the list', file: G, from: 'if (kept) bring(part, w.rows.find(r => r.id === kept.id).el, kept.gap);', to: 'toStart(part);' },
  { name: 'new data forget the search', file: G, from: 'text ?? was?.text', to: 'text' },
  { name: 'new data forget the place', file: G, from: 'if (at) bring(part, at.el, kept.gap);\n  else if (was)', to: 'if (was)' },
  { name: 'a refused word stays in the field', file: G, from: 'if (books.get(part) === w) input.value = w.text;', to: '' },
  { name: 'a term has no language of its own', file: G, from: 'dt.lang = t.lang ?? termLang;', to: ';' },
  { name: 'a term that a search hides cannot be shown', file: G, from: "if (row.el.hidden) {", to: 'if (false) {' },
  { name: 'two terms can have one id', file: G, from: 'if (twice.has(id))', to: 'if (false)' },
  // the picture dictionary
  { name: 'the large view goes through all signs, not through what was found', file: P, from: 'const shown = w => w.signs.filter(s => !s.el.hidden);', to: 'const shown = w => w.signs;' },
  { name: 'closed, the focus is on the sign that was opened first', file: P, from: 'if (sign && !sign.el.hidden) {', to: 'if (false) {' },
  { name: 'the last sign goes on to nothing', file: P, from: "set(named(part, 'after'), 'aria-disabled', at >= list.length - 1);", to: "set(named(part, 'after'), 'aria-disabled', false);" },
  { name: 'what one sees is not looked for', file: P, from: '[s.meaning, s.looks, all', to: '[s.meaning, all' },
  { name: 'a finger brings the wrong one', file: P, from: 'Math.sign(dx) * dir', to: '-Math.sign(dx) * dir' },
  { name: 'a finger that goes down brings the next one', file: P, from: ' && Math.abs(dx) > 1.5 * Math.abs(e.clientY - y)', to: '' },
  { name: 'two fingers bring the next one', file: P, from: "if (hold && e.pointerId !== hold.id) {", to: 'if (false) {' },
  { name: 'all pictures are loaded at once', file: P, from: "if (!now) img.loading = 'lazy';", to: '' },
  { name: 'the next picture is not there before the tap', file: P, from: 'new Image().src = src;', to: ';' },
  { name: 'the pictures of a sign have no order for a screen reader', file: P, from: 'of > 1 ? said(words.step', to: 'of > 9 ? said(words.step' },
  { name: 'in another language the large view closes', file: P, from: 'if (again) view(w, again); else if (held)', to: 'if (held)' },
  { name: 'down goes to the first of the next line', file: P, from: '.sort((a, b) => Math.abs(a[1].left - r.left) - Math.abs(b[1].left - r.left))', to: '' },
  { name: 'a long meaning moves the buttons', file: at('picture-dictionary.css'), from: 'max-height: 38dvh;', to: '' },
  // the film
  { name: 'the player is there before the tap', file: F, from: "    frame.replaceChildren(...still", to: "    const early = document.createElement('iframe'); early.src = url.href; part.append(early); frame.replaceChildren(...still" },
  { name: 'the host is asked for a connection when the page opens', file: F, from: "  show(part, w);\n}\nconst ratioOf", to: "  document.head.append(Object.assign(document.createElement('link'), { rel: 'preconnect', href: url.origin })); show(part, w);\n}\nconst ratioOf" },
  { name: 'a still of another host loads', file: F, from: 'if (still && !isOwn(still))', to: 'if (false)' },
  { name: 'with no network the place goes', file: at('film.css'), from: 'aspect-ratio: var(--film-ratio, 16 / 9);', to: 'min-height: 60px;' },
  { name: 'no network is not said', file: F, from: "if (!navigator.onLine", to: 'if (false' },
  { name: 'the film plays by itself when the network is back', file: F, from: "to(part, w, 'back');", to: 'start(part, \'app\');' },
  { name: 'a player that does not answer is waited for for ever', file: F, from: "fail(part, w.holds, 'late'); }, LATE)", to: '; }, LATE)' },
  { name: 'two films play at the same time', file: F, from: '{ out(other);', to: '{ continue; out(other);' },
  { name: 'words in another language stop the film', file: F, from: 'const same = was && was.data.src === data.src', to: 'const same = false' },
  { name: 'after Stop the focus is nowhere', file: F, from: "  if (had) named(part, 'frame').querySelector('[data-play]').focus({ preventScroll: true });\n  return true;", to: '  return true;' },
  { name: 'the text moves when the words change', file: at('film.css'), from: 'min-height: 2lh;', to: '' },
  // the language switch
  { name: 'lang of the page stays', file: L, from: "  set(page, 'lang', lang);", to: '' },
  { name: 'nothing holds the place', file: L, from: 'for (const [box, back] of all) if (box.isConnected) back();', to: '' },
  { name: 'the line that is half gone is held', file: L, from: 'if (o.top >= top - 1) {', to: 'if (el) break; if (false) {' },
  { name: 'what is under the bar is taken for the line', file: L, from: 'cover.width > cover.height ? cover.bottom : from', to: 'false ? cover.bottom : from' },
  { name: 'nodes that are drawn again are not found', file: L, from: ' || had && follow(path, scope)', to: '' },
  { name: 'a switch in the text goes away from the finger', file: L, from: "if (inside && !fixed && own.bottom > top", to: 'if (false && own.bottom > top' },
  { name: 'a word that is missing has the wrong language', file: L, from: "if (other) { el.lang = other;", to: "if (other) {" },
  { name: 'a screen reader hears the new words with the old voice', file: L, from: '  said.lang = lang;\n', to: '' },
  { name: 'words that come late change the page although another language was tapped', file: L, from: '    if (!live()) return false;\n    const again', to: '    const again' },
  { name: 'the switch says the new language before the words are here', file: L, from: 'paint(part, w, lang);\n    let words;', to: 'w.at = lang; paint(part, w, lang);\n    let words;' },
  { name: 'a word is markup', file: L, from: 'if (el.textContent !== text) el.textContent = text;\n      if (other)', to: 'el.innerHTML = text;\n      if (other)' },
  { name: 'an address goes in as a word', file: L, from: "if (!/^(aria-label", to: "if (false && !/^(aria-label" },
  { name: 'the languages have no voice of their own', file: L, from: 'b.lang = l.id;', to: ';' },
];

/** The test file of a fault. A fault of the search and the strip is looked for in both parts that have them. */
const specs = ({ file }) => file.includes('film') ? ['lib-film.spec'] : file.includes('language') ? ['lib-language.spec'] : file.includes('picture') ? ['lib-pictures.spec'] : file.includes('finder') ? ['lib-glossary.spec', 'lib-pictures.spec'] : ['lib-glossary.spec'];
const run = n => new Promise(done => {
  const out = [], child = spawn('npx', ['playwright', 'test', ...specs(FAULTS[n - 1]), '--project', 'chromium', '--workers', '1', '--max-failures', '1', '--timeout', '20000', '--trace', 'off', '--reporter', 'json', '--output', `/tmp/i10-fault-${n}`], { cwd: fileURLToPath(new URL('../../../ui/', import.meta.url)), env: { ...process.env, FORCE_COLOR: '0', FAULT: String(n) } });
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
