#!/usr/bin/env node
// Planted faults in the ticks of the rows and the line for many: each must make a test of ui/tests/lib-pick-rows.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-10.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "the number is not written", file: "pick-rows.js", from: "set(bar, 'data-count', count);", to: "", test: "one, some with Shift" },
  { name: "the words are not written", file: "act-on-many.js", from: "if (text !== undefined) write(said, text);", to: "", test: "live region" },
  { name: "the words are no live region", file: "act-on-many.js", from: "give(said, 'role', 'status');", to: "", test: "live region" },
  { name: "one has the words of many", file: "act-on-many.js", from: "el.dataset[form] ?? el.dataset.text", to: "el.dataset.text", test: "live region" },
  { name: "none has the words of many", file: "act-on-many.js", from: "count ? el.dataset[form] ?? el.dataset.text : el.dataset.none", to: "el.dataset[form] ?? el.dataset.text", test: "live region" },
  { name: "the digits of no language", file: "act-on-many.js", from: "digits = count.toLocaleString(own);", to: "digits = String(count);", test: "all of the list" },
  { name: "a language that the browser cannot read stops it", file: "act-on-many.js", from: "catch { form = 'other'; digits = String(count); }", to: "finally {}", test: "the line alone" },
  { name: "tools with nothing ticked", file: "act-on-many.js", from: "for (const one of [clear, bar]) hideIt(one, !count);", to: "", test: "live region" },
  { name: "the whole list is always on offer", file: "act-on-many.js", from: "!count || !el.hasAttribute('data-offer')", to: "!count", test: "all of the list" },
  { name: "a frame with tools that have no room", file: "act-on-many.js", from: "if (count && bar) sync(bar);", to: "", test: "no frame" },
  { name: "the focus goes with the button", file: "act-on-many.js", from: "if (count && clear) return clear.focus({ preventScroll: true });", to: "return;", test: "all of the list" },
  { name: "the focus is not in the words", file: "act-on-many.js", from: "said.focus({ preventScroll: true });", to: "", test: "the line alone" },
  { name: "a tool that is off does its work", file: "act-on-many.js", from: " || isOff(one)", to: "", test: "what to do" },
  { name: "a tool that opens a menu does its work at once", file: "act-on-many.js", from: " || e.defaultPrevented", to: "", test: "the line alone" },
  { name: "the whole list and its exceptions are one", file: "pick-rows.js", from: "!== state.all &&", to: "&&", test: "all of the list" },
  { name: "a row that is off is ticked with all of the list", file: "pick-rows.js", from: " && !(state.all && tick.disabled)", to: "", test: "a row that is off" },
  { name: "a row that is off is ticked with the page", file: "pick-rows.js", from: "!tick.disabled && ", to: "", test: "a row that is off" },
  { name: "a hidden row is ticked with the page", file: "pick-rows.js", from: " && !tick.closest('tr').hidden", to: "", test: "a sort, a filter" },
  { name: "no mixed box in the head", file: "pick-rows.js", from: "one.indeterminate = on > 0 && on < ticks.length;", to: "", test: "one, some with Shift" },
  { name: "the head says all when some are", file: "pick-rows.js", from: "one.checked = on > 0 && on === ticks.length;", to: "one.checked = on > 0;", test: "the app says no" },
  { name: "each tick is a stop", file: "pick-rows.js", from: "tick === w.stop ? 0 : -1", to: "0", test: "by key" },
  { name: "the same row, drawn again, is not found", file: "pick-rows.js", from: "old && ticks.find(tick => tick.value === old.value) || ", to: "", test: "the focus stays" },
  { name: "the focus of a row that went is lost", file: "pick-rows.js", from: "if (w.stop) return w.stop.focus();", to: "", test: "the focus stays" },
  { name: "the focus stays in a hidden row", file: "pick-rows.js", from: " && !(at?.matches(`tbody ${TICK}`) && el.contains(at) && !ticks.includes(at))", to: "", test: "the focus stays" },
  { name: "no row is left, and the focus is nowhere", file: "pick-rows.js", from: "give(none, 'tabindex', -1); none.focus({ preventScroll: true });", to: "", test: "the focus stays" },
  { name: "who went on is called back", file: "pick-rows.js", from: "if (nowhere(root)) holder = null;", to: "", test: "the focus stays" },
  { name: "the work is done, and the focus is not at the rows", file: "pick-rows.js", from: "if (!count && bar.contains(root.activeElement)) worldOf(el).stop?.focus();", to: "", test: "what to do" },
  { name: "the page of the whole list has it on offer", file: "pick-rows.js", from: "page && !!named(el, 'entire') && Number(el.dataset.total) > count", to: "page", test: "all of the list" },
  { name: "the list is on offer with one row", file: "pick-rows.js", from: "page && !!named(el, 'entire')", to: "!!named(el, 'entire')", test: "all of the list" },
  { name: "the state of the list is not kept", file: "pick-rows.js", from: "if (entire) entire.checked = all;", to: "", test: "all of the list" },
  { name: "all but all is a number", file: "pick-rows.js", from: "if (next.all && next.listed.size >= Number(el.dataset.total)) next = { all: false, listed: new Set() };", to: "", test: "all of the list" },
  { name: "the app is not asked", file: "pick-rows.js", from: "if (send(el, { ...told(el, next), ...detail })) write(el, next);", to: "send(el, { ...told(el, next), ...detail }); write(el, next);", test: "the app says no" },
  { name: "nothing new is told", file: "pick-rows.js", from: "if (listed.size !== was) change", to: "change", test: "by key" },
  { name: "code sends an event", file: "pick-rows.js", from: "{ write(el, { all, listed: new Set(values) }); }", to: "{ change(el, { all, listed: new Set(values) }, {}); }", test: "what to do" },
  { name: "the arrow down stays", file: "pick-rows.js", from: "ArrowDown: at + 1", to: "ArrowDown: at", test: "by key" },
  { name: "the arrow up stays", file: "pick-rows.js", from: "ArrowUp: at - 1", to: "ArrowUp: at", test: "by key" },
  { name: "page down goes one row", file: "pick-rows.js", from: "PageDown: at + PAGE", to: "PageDown: at + 1", test: "by key" },
  { name: "page up goes one row", file: "pick-rows.js", from: "PageUp: at - PAGE", to: "PageUp: at - 1", test: "by key" },
  { name: "End goes nowhere", file: "pick-rows.js", from: ", End: ticks.length - 1", to: "", test: "by key" },
  { name: "Home goes nowhere", file: "pick-rows.js", from: "Home: 0, ", to: "", test: "by key" },
  { name: "Shift and an arrow tick one row", file: "pick-rows.js", from: "take(el, [tick, goal], true, goal.value);", to: "take(el, [goal], true, goal.value);", test: "by key" },
  { name: "Shift and an arrow tick nothing", file: "pick-rows.js", from: "if (shiftKey) { w.last = goal.value; take(el, [tick, goal], true, goal.value); }", to: "", test: "by key" },
  { name: "Shift and Space is Space", file: "pick-rows.js", from: "if (key === ' ') w.shift = shiftKey;", to: "if (key === ' ') ;", test: "by key" },
  { name: "Control and A are the browser's", file: "pick-rows.js", from: "key.toLowerCase() === 'a'", to: "key === 'none'", test: "by key" },
  { name: "Escape does nothing", file: "pick-rows.js", from: "{ e.preventDefault(); none(el); } }", to: "{} }", test: "by key" },
  { name: "Escape closes the dialog too", file: "pick-rows.js", from: "{ e.preventDefault(); none(el); } }", to: "none(el); }", test: "Escape with nothing" },
  { name: "Escape is never the dialog's", file: "pick-rows.js", from: "if (some(el)) { e.preventDefault(); none(el); }", to: "e.preventDefault(); none(el);", test: "Escape with nothing" },
  { name: "Shift and a click tick one row", file: "pick-rows.js", from: "w.shift = e.shiftKey || !e.detail && w.shift;", to: "w.shift = !e.detail && w.shift;", test: "one, some with Shift" },
  { name: "Shift stays", file: "pick-rows.js", from: "      w.shift = false;\n", to: "", test: "by key" },
  { name: "some with Shift only go down", file: "pick-rows.js", from: "ticks.slice(Math.min(from, at), Math.max(from, at) + 1)", to: "ticks.slice(from, at + 1)", test: "one, some with Shift" },
  { name: "a refused tick stays", file: "pick-rows.js", from: "tick.checked = !on; lead(el);", to: "", test: "the app says no" },
  { name: "the box in the head is alone", file: "pick-rows.js", from: "if (at < 0) return take(el, ticks, on);", to: "", test: "one, some with Shift" },
  { name: "the last row is not known", file: "pick-rows.js", from: "      w.last = tick.value;\n", to: "", test: "one, some with Shift" },
  { name: "the line takes nothing away", file: "pick-rows.js", from: "if (clear) none(el);\n      else if", to: "if", test: "one, some with Shift" },
  { name: "the whole list is not taken", file: "pick-rows.js", from: "else if (every && named(el, 'entire')) change(el, { all: true, listed: new Set() }, { on: true, row: null });", to: "", test: "all of the list" },
  { name: "the app does not hear what to do", file: "pick-rows.js", from: "else if (tool) send(el, { act, tool, ...picksOf(el) });", to: "", test: "what to do" },
  { name: "the button of the row does not follow its tick", file: "work-table.js", from: "act ?? e.target.closest('[data-tick]')?.parentElement.querySelector(ACT)", to: "act", test: "by key" },
  { name: "the tick of the row does not follow its button", file: "pick-rows.js", from: "own ?? e.target.closest?.('[data-act], [data-tick]')?.parentElement.querySelector(`tbody ${TICK}`)", to: "own", test: "by key" },
  { name: "the table takes the focus of a tick", file: "work-table.js", from: " && !at.closest('tbody [data-tick], tbody [data-more]')", to: "", test: "the focus stays" },
  { name: "the names go under the ticks", file: "work-table.js", from: "tell('--held-tick', tick);", to: "", test: "stay at their side" },
  { name: "the ticks are not counted in what stays", file: "work-table.js", from: "first = tick + wide(heads[0])", to: "first = wide(heads[0])", test: "stay at their side" },
  { name: "the names go with the rows", file: "work-table.css", from: ":where([data-part=\"work-table\"]) :where(tr > [data-tick] + *) { position: sticky; inset-inline-start: var(--held-tick, 0px); }", to: "", test: "stay at their side" },
  { name: "the second column goes with the rows", file: "work-table.css", from: ":where([data-part=\"work-table\"][data-two]) :where(tr > [data-tick] + * + *) { position: sticky; inset-inline-start: var(--held-first); }", to: "", test: "stay at their side" },
  { name: "the rows go to the side for a tick", file: "work-table.css", from: ":where([data-part=\"work-table\"]) :where([data-tick] input) {", to: ":where([data-part=\"none\"]) :where([data-tick] input) {", test: "stay at their side" },
  { name: "the tools have no room of their own", file: "act-on-many.css", from: "{ flex: 1; min-width: 0; }\n:where([data-part=\"act-on-many\"] > [data-el=\"said\"])", to: "{ flex: none; }\n:where([data-part=\"act-on-many\"] > [data-el=\"said\"])", test: "what to do" },
  { name: "what was taken out is ticked when the list has no number", file: "pick-rows.js", from: "all: !!named(el, 'entire')?.checked,", to: "all: !!named(el, 'entire')?.checked && Number(el.dataset.total) > 0,", test: "never the ticked one" },
  { name: "the whole list is on offer, and nothing carries it", file: "pick-rows.js", from: "!!named(el, 'entire') && ", to: "", test: "never the ticked one" },
  { name: "all of the list with nothing that carries it takes the ticks away", file: "pick-rows.js", from: "  if (all && !entire) return;", to: "  ", test: "never the ticked one" },
  { name: "all of a list with no number cannot be taken away", file: "pick-rows.js", from: "return all || listed.size > 0;", to: "return listed.size > 0 && picksOf(el).count > 0;", test: "never the ticked one" },
  { name: "the focus of the tick in the head is lost", file: "work-table.js", from: "!at.closest('tbody [data-tick], tbody [data-more]')", to: "!at.closest('[data-tick]')", test: "the focus stays" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', 'lib-pick-rows', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `10.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
