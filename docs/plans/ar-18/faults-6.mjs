#!/usr/bin/env node
// Planted faults in many tabs and in the pages of a list: each must make a test of ui/tests/lib-many-tabs.spec.ts or lib-pagination.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-6.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "an app's word is not heard: the item chooses nothing", file: "many-tabs.js", from: "tab.click();", to: ";", test: "ten tabs at 700" },
  { name: "the focus stays at the button", file: "many-tabs.js", from: "there.focus({ preventScroll: true });", to: "", test: "ten tabs at 700" },
  { name: "the chosen tab goes with the others", file: "many-tabs.js", from: "tab === on || tab === at", to: "tab === at", test: "at each width" },
  { name: "who has the focus is not seen", file: "many-tabs.js", from: "tab === on || tab === at", to: "tab === on", test: "the app says no" },
  { name: "the focus on a tab that is away asks nothing", file: "many-tabs.js", from: "if (el && e.target.closest(`[data-part=\"tabs\"] [${AWAY}]`)) fit(el);", to: "", test: "the app says no" },
  { name: "from right to left it measures from the wrong side", file: "many-tabs.js", from: "rtl = s.direction === 'rtl'", to: "rtl = false", test: "ten tabs at 700" },
  { name: "the menu has the tabs of the row too", file: "many-tabs.js", from: "if (item.hidden !== off) item.hidden = off;", to: "", test: "ten tabs at 700" },
  { name: "a new width is not heard", file: "many-tabs.js", from: "sizes.observe(one);", to: "", test: "ten tabs at 700" },
  { name: "the button is there with all tabs in the row", file: "many-tabs.js", from: "put(more, AWAY, !some);", to: "put(more, AWAY, false);", test: "ten tabs at 700" },
  { name: "the room of the button is forgotten", file: "many-tabs.js", from: "left = room - (end - spans.at(-1)?.[1])", to: "left = room", test: "at each width" },
  { name: "one tab too few in the row", file: "many-tabs.js", from: "for (first--; first > 0 && needs(first) > left + .02;) first--;", to: "for (first--; first > 0 && needs(first + 1) > left + .02;) first--;", test: "at each width" },
  { name: "a tab with no item goes", file: "many-tabs.js", from: "tab === at || !pair.has(tab)", to: "tab === at", test: "a name that is wider" },
  { name: "a new name is not heard", file: "many-tabs.js", from: "for (const one of [el, ...all(el, `${TAB}, [data-el=\"more\"]`)])", to: "for (const one of [el])", test: "a name that is wider" },
  { name: "the app says no and the focus goes", file: "many-tabs.js", from: "if (there?.getAttribute(STATE) !== 'true') return;", to: "", test: "the app says no" },
  { name: "an item does not say that its tab is off", file: "many-tabs.js", from: "if (isOff(tab)) set(item, 'aria-disabled', true); else item", to: "item", test: "the app says no" },
  { name: "a tab that is gone stays in the menu", file: "many-tabs.js", from: "const off = tab.hidden || !tab", to: "const off = !tab", test: "the app says no" },
  { name: "the focus is lost with the button", file: "many-tabs.js", from: "if (held && !some) on?.focus({ preventScroll: true });", to: "", test: "the focus is not lost" },
  { name: "an open menu stays while its items change", file: "many-tabs.js", from: "hide(menu);", to: ";", test: "the focus is not lost" },
  { name: "controlled, and the library puts tabs away", file: "many-tabs.js", from: "|| isControlled(el) ", to: "", test: "data-controlled" },
  { name: "the row takes the width of its tabs", file: "many-tabs.css", from: "contain: inline-size;", to: "", test: "a name that is wider" },
  { name: "a tab that is away cannot have the focus", file: "many-tabs.css", from: "[data-el=\"tab\"][data-away] {", to: "[data-el=\"tab\"][data-away] { display: none;", test: "by key" },
  { name: "with no script the row stands out", file: "many-tabs.css", from: "flex-wrap: wrap; ", to: "", test: "data-controlled" },
  { name: "with no script the button is there", file: "many-tabs.css", from: "[data-part=\"many-tabs\"] [data-el=\"more\"][data-away] { display: none !important; }", to: "", test: "data-controlled" },
  { name: "a long name pushes the button out", file: "many-tabs.css", from: "overflow: hidden; text-overflow: ellipsis;", to: "text-overflow: ellipsis;", test: "a name that is wider" },
  { name: "one page has its steps", file: "pagination.js", from: "el.toggleAttribute('data-one', count === 1);", to: "", test: "1 page, 7" },
  { name: "an empty list has no page at all", file: "pagination.js", from: "Math.max(1, +el.dataset.count || 1)", to: "+el.dataset.count", test: "1 page, 7" },
  { name: "seven pages with a gap", file: "pagination.js", from: "if (count <= n) return", to: "if (count < n) return", test: "1 page, 7" },
  { name: "a gap for one page alone at the start", file: "pagination.js", from: "if (at <= half)", to: "if (at < half)", test: "1 page, 7" },
  { name: "a gap for one page alone at the end", file: "pagination.js", from: "if (at > count - half)", to: "if (at > count - half + 1)", test: "1 page, 7" },
  { name: "no known end, and nothing says that it goes on", file: "pagination.js", from: "[...run(1, at), null]", to: "[...run(1, at)]", test: "1 page, 7" },
  { name: "a field with no known end", file: "pagination.js", from: "show(go, count < Infinity && list.includes(null));", to: "show(go, list.includes(null));", test: "1 page, 7" },
  { name: "a step at the end is not off", file: "pagination.js", from: "to < 1 || to > count", to: "to < 1", test: "1 page, 7" },
  { name: "no page is said to be the current one", file: "pagination.js", from: "set(slot, 'aria-current', 'page')", to: "0", test: "1 page, 7" },
  { name: "a number has no word", file: "pagination.js", from: "if (text) set(slot, 'aria-label', text.replace('{at}', to[i]));", to: "", test: "a press on a number" },
  { name: "the focus stays at the place and not at the number", file: "pagination.js", from: "if (held !== null)", to: "if (false)", test: "a press on a number" },
  { name: "a wrong number goes to the app", file: "pagination.js", from: "if (!field.reportValidity()) return;", to: "", test: "a press on a number" },
  { name: "the field has no last page", file: "pagination.js", from: "if (count < Infinity) set(field, 'max', count); else", to: "", test: "a press on a number" },
  { name: "the field keeps its number", file: "pagination.js", from: "|| turn(el, +field.value, from, root)) field.value = '';", to: "|| turn(el, +field.value, from, root)) ;", test: "a press on a number" },
  { name: "the open page is asked for again", file: "pagination.js", from: "if (to !== at) turn", to: "turn", test: "a press on a number" },
  { name: "with other rows it stays at the number of the page", file: "pagination.js", from: "Math.floor(first / rows) + 1", to: "place(el).at", test: "other rows" },
  { name: "the app says no and the select stays", file: "pagination.js", from: "size.value = was;", to: ";", test: "other rows" },
  { name: "seven places where they have no room", file: "pagination.js", from: "&& !fits(el)", to: "&& false", test: "five places" },
  { name: "a new width asks nothing", file: "pagination.js", from: "sizes.observe(one);", to: "", test: "five places" },
  { name: "it asks again and again", file: "pagination.js", from: "if (key) asked.set(el, [key, few]);", to: "", test: "it comes to rest" },
  { name: "the focus is lost when one page is left", file: "pagination.js", from: "if (inside && !now.getClientRects().length)", to: "if (false)", test: "the focus is not lost" },
  { name: "a page that is not there any more", file: "pagination.js", from: "Math.min(Math.max(Math.trunc(+el.dataset.at) || 1, 1), count)", to: "Math.max(Math.trunc(+el.dataset.at) || 1, 1)", test: "the focus is not lost" },
  { name: "Enter sends the form round it", file: "pagination.js", from: "e.preventDefault(); // a form", to: "// a form", test: "data-controlled" },
  { name: "the rest is not under the row", file: "pagination.css", from: "flex-wrap: wrap; ", to: "", test: "five places" },
  { name: "the numbers of one page are seen", file: "pagination.css", from: "[data-part=\"pagination\"][data-one] :is([data-el=\"step\"], [data-el=\"pages\"], [data-el=\"go\"]) { display: none !important; }", to: "", test: "1 page, 7" },
  { name: "the listener takes the tabs for a menu", file: "many-tabs.js", from: " || menu.dataset.part !== 'menu' || !menu.isConnected", to: "", test: "the app draws" },
  { name: "the focus is not at the new tab", file: "many-tabs.js", from: "el.isConnected ? el : id && root.getElementById(id)", to: "el", test: "the app draws" },
  { name: "a tab that is off later is on in the menu", file: "many-tabs.js", from: "menuOf(el) === menu) same(pairs(el, menu));", to: "menuOf(el) === menu) ;", test: "the app says no" },
  { name: "a number that nobody sees stops the form", file: "pagination.js", from: "go.hidden || ", to: "", test: "a number that stays" },
  { name: "the field keeps the page that is open", file: "pagination.js", from: " || +field.value === at", to: "", test: "a number that stays" },
  { name: "the words of the page before stay", file: "pagination.js", from: "count === Infinity && text.includes('{count}') ? ''", to: "false ? ''", test: "the focus is not lost" },
  { name: "five places stay five", file: "pagination.css", from: " inline-size: 100%;", to: "", test: "in a flex box" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.file.startsWith('many-tabs') ? 'lib-many-tabs' : 'lib-pagination', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `6.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
