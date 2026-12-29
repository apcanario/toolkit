#!/usr/bin/env node
// Planted faults in a plan with bars: each must make a test of ui/tests/lib-plan.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-46.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PLAN = 'lib-plan';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "the last day is not in the bar", in: PLAN, file: "plan.js", from: "(is.point ? .5 : 1)));\n}", to: "(is.point ? .5 : 0)));\n}", test: "days of the list: a phone" },
  { name: "a point stands at the beginning of its day", in: PLAN, file: "plan.js", from: "part(v.axis, is.from + (is.point ? .5 : 0))", to: "part(v.axis, is.from)", test: "days of the list: a phone" },
  { name: "the line of today is at midnight", in: PLAN, file: "plan.js", from: "part(v.axis, today + .5)", to: "part(v.axis, today)", test: "days of the list: a phone" },
  { name: "the days of the list are not written", in: PLAN, file: "plan.js", from: "put(named(work.li, 'days'), whenOf(el, work));", to: "", test: "days that cannot be read" },
  { name: "the first one is read, and not what goes on", in: PLAN, file: "plan.js", from: "works.find(w => w.to >= today && w.is !== 'done') ?? works[0]", to: "works[0]", test: "days of the list: a phone" },
  { name: "each bar is a stop", in: PLAN, file: "plan.js", from: "set(bar, 'tabindex', k === v.at ? 0 : -1)", to: "set(bar, 'tabindex', 0)", test: "all by key" },
  { name: "an arrow goes round at the end", in: PLAN, file: "plan.js", from: "if (keys[to] !== undefined) v.bars", to: "v.bars", test: "all by key" },
  { name: "a step is not said", in: PLAN, file: "plan.js", from: "if (move(hand.from + (long ? 0 : days), hand.to + days)) say(hand.el, 'text', seenOf(hand.el, workOf(hand.el, hand.key)));", to: "move(hand.from + (long ? 0 : days), hand.to + days);", test: "all by key" },
  { name: "Shift moves the whole bar", in: PLAN, file: "plan.js", from: "step(days, e.shiftKey)", to: "step(days)", test: "all by key" },
  { name: "a page key is a day", in: PLAN, file: "plan.js", from: "PageDown: WEEK", to: "PageDown: 1", test: "all by key" },
  { name: "Escape puts it down", in: PLAN, file: "plan.js", from: "if (held && e.key === 'Escape') { e.preventDefault(); return putDown(false); }", to: "if (held && e.key === 'Escape') { e.preventDefault(); return putDown(true); }", test: "all by key" },
  { name: "the app hears nothing of who moved it", in: PLAN, file: "plan.js", from: "{ from: textOf(was.from), to: textOf(was.to) }, item: work.li, by }", to: "{ from: textOf(was.from), to: textOf(was.to) }, item: work.li }", test: "all by key" },
  { name: "the list keeps the old days", in: PLAN, file: "plan.js", from: "li.dataset.from = textOf(from);", to: "", test: "all by key" },
  { name: "a held key takes and puts it", in: PLAN, file: "plan.js", from: "if (e.key === 'Enter' && e.repeat) return e.preventDefault();", to: "", test: "a key that is held" },
  { name: "a key with Ctrl moves it", in: PLAN, file: "plan.js", from: "|| e.ctrlKey ", to: "", test: "a key that is held" },
  { name: "Escape is taken from the dialog", in: PLAN, file: "plan.js", from: "if (held && e.key === 'Escape')", to: "if (e.key === 'Escape')", test: "Escape goes on" },
  { name: "Escape closes the dialog too", in: PLAN, file: "plan.js", from: "{ e.preventDefault(); return putDown(false); }", to: "{ return putDown(false); }", test: "Escape goes on" },
  { name: "the focus goes with the buttons", in: PLAN, file: "plan.js", from: "if (tools?.contains(root.activeElement)) v.bars", to: "if (false) v.bars", test: "all by key" },
  { name: "shorter than a day", in: PLAN, file: "plan.js", from: "to = Math.max(from, Math.min(to, most));", to: "to = Math.min(to, most);", test: "six buttons" },
  { name: "the buttons stay", in: PLAN, file: "plan.js", from: "hideIt(tools, !held);", to: "hideIt(tools, false);", test: "six buttons" },
  { name: "a button says it was a key", in: PLAN, file: "plan.js", from: "hand.by = 'button';", to: "", test: "six buttons" },
  { name: "the end drags the whole bar", in: PLAN, file: "plan.js", from: "return !point && right - left >= 3 * NEAR && Math.abs(x - end) <= NEAR ? 'end' : 'bar';", to: "return 'bar';", test: "a mouse drags a bar, and its end" },
  { name: "a drag goes the wrong way from right to left", in: PLAN, file: "plan.js", from: "/ day) * (rtl ? -1 : 1)", to: "/ day)", test: "its end, right to left" },
  { name: "the click after a drag takes it again", in: PLAN, file: "plan.js", from: "skip = true; setTimeout(() => { skip = false; });", to: "", test: "a mouse drags a bar, and its end" },
  { name: "the click after Escape in a drag takes it", in: PLAN, file: "plan.js", from: "if (drag?.on) over = drag.id; ", to: "", test: "a mouse drags a bar, and its end" },
  { name: "a drag goes out of the plan", in: PLAN, file: "plan.js", from: "Math.max(least, Math.min(by, axis.to - 1 - to))", to: "by", test: "a mouse drags a bar, and its end" },
  { name: "a tremble is a drag", in: PLAN, file: "plan.js", from: "Math.abs(e.clientX - drag.x) <= STILL", to: "false", test: "a press that trembles" },
  { name: "a drag begins at the name", in: PLAN, file: "plan.js", from: "if (x < left - NEAR || x > right + NEAR) return '';", to: "", test: "a press that trembles" },
  { name: "a mouse reads nothing", in: PLAN, file: "plan.js", from: "at.v.hover = at.key; if", to: "if", test: "a mouse over a row" },
  { name: "what was read is lost", in: PLAN, file: "plan.js", from: "at.v.hover = null; tell(at.el, at.v); } },\n  },", to: "} },\n  },", test: "a mouse over a row" },
  { name: "a finger is a mouse", in: PLAN, file: "plan.js", from: "e.pointerType === 'touch' ? 'finger' : 'mouse'", to: "'mouse'", test: "a finger to the side" },
  { name: "the arrows do not turn", in: PLAN, file: "plan.js", from: "on = isRtl(bar) ? -1 : 1", to: "on = 1", test: "to the side the arrows" },
  { name: "one that is fixed is taken", in: PLAN, file: "plan.js", from: "if (!canMove(el) || work.fixed) {", to: "if (!canMove(el)) {", test: "one that is fixed" },
  { name: "a plan with no buttons is moved", in: PLAN, file: "plan.js", from: "if (!canMove(el) || work.fixed) {", to: "if (work.fixed) {", test: "one that is fixed" },
  { name: "a point gets a length", in: PLAN, file: "plan.js", from: "long && workOf(hand.el, hand.key).point || ", to: "", test: "a point in time" },
  { name: "a point gets a last day", in: PLAN, file: "plan.js", from: "if (li.dataset.to !== undefined) li.dataset.to", to: "li.dataset.to", test: "a point in time" },
  { name: "past the last day", in: PLAN, file: "plan.js", from: "from = Math.max(least, Math.min(from, most - long)); ", to: "from = Math.max(least, from); ", test: "the first and the last day" },
  { name: "before the first day", in: PLAN, file: "plan.js", from: "from = Math.max(least, Math.min(from, most - long)); ", to: "from = Math.min(from, most - long); ", test: "the first and the last day" },
  { name: "the plan jumps when it is put down", in: PLAN, file: "plan.js", from: "v.told = JSON.stringify(worksOf(el).map(w => [w.key, w.from, w.to])); draw(el);", to: "draw(el);", test: "the days go on" },
  { name: "a no is not heard", in: PLAN, file: "plan.js", from: "if (!send(el, detail)) {", to: "if (send(el, detail), false) {", test: "the app says no" },
  { name: "a write that fails stays", in: PLAN, file: "plan.js", from: "() => end(true));", to: "() => end(false));", test: "the app says no" },
  { name: "a write that says false stays", in: PLAN, file: "plan.js", from: "end(kept === false)", to: "end(false)", test: "the app says no" },
  { name: "a bar is made again with its li", in: PLAN, file: "plan.js", from: "if (!v.bars.has(key)) {", to: "if (!v.bars.has(key) || v.bars.get(key).li !== works.find(w => w.key === key).li) { v.bars.get(key)?.remove();", test: "the app writes its list again" },
  { name: "the bar of work that is gone stays", in: PLAN, file: "plan.js", from: "{ bar.remove(); v.bars.delete(key); }", to: "{ }", test: "work comes and goes" },
  { name: "the hand holds what is gone", in: PLAN, file: "plan.js", from: "lost = hand.key; letGo();", to: "lost = hand.key;", test: "work comes and goes" },
  { name: "the focus is lost with its bar", in: PLAN, file: "plan.js", from: "if (focused >= 0) v.bars.get(v.at).focus({ preventScroll: true });", to: "", test: "work comes and goes" },
  { name: "the days may be turned", in: PLAN, file: "plan.js", from: "if (!(to >= from)) {", to: "if (Number.isNaN(to - from)) {", test: "days that cannot be read" },
  { name: "it is said at each look", in: PLAN, file: "plan.js", from: "if (wrongs.get(li) !== wrong) {", to: "{", test: "days that cannot be read" },
  { name: "days that cannot be read are no work", in: PLAN, file: "plan.js", from: "bare = !named(el, 'item')", to: "bare = empty", test: "days that cannot be read" },
  { name: "the words lie on each other", in: PLAN, file: "plan.js", from: "wide, AIR) > 1) continue;", to: "wide, AIR) > 99) continue;", test: "the words over the plan: a week" },
  { name: "a word goes out at the end", in: PLAN, file: "plan.js", from: "if (!there.includes(i)) put(m, '');", to: "", test: "some years" },
  { name: "the year is not said", in: PLAN, file: "plan.js", from: "(month % 12 === 0 || !out.length) &&", to: "false &&", test: "the words over the plan: a month" },
  { name: "another width changes nothing", in: PLAN, file: "plan.js", from: "(v.plot === target || v.tick === target)) scale(el, v);", to: "false) scale(el, v);", test: "the words over the plan: a week" },
  { name: "the language of a box is not heard", in: PLAN, file: "plan.js", from: "el.closest('[lang]')?.lang || document.documentElement.lang, key", to: "document.documentElement.lang, key", test: "the words of the page" },
  { name: "a wrong language stops the page", in: PLAN, file: "plan.js", from: "catch { made = new Intl.DateTimeFormat(undefined, all); }", to: "catch (e) { throw e; }", test: "the words of the page" },
  { name: "two years and no year", in: PLAN, file: "plan.js", from: "&& { year: 'numeric' } });", to: "&& {} });", test: "the words of the page" },
  { name: "the library writes for a controlled one", in: PLAN, file: "plan.js", from: "if (!send(el, detail)) { if (isControlled(el)) return;", to: "if (!send(el, detail) && !isControlled(el)) {", test: "data-controlled" },
  { name: "two of one name are one", in: PLAN, file: "plan.js", from: "key: n ? `${value} ${n}` : value", to: "key: value", test: "two of one name" },
  { name: "a name is read as a place for words", in: PLAN, file: "plan.js", from: "text.replace(/\\{(\\w+)\\}/g, (all, name) => is[name] ?? all)", to: "text.replace('{name}', is.name).replace(/\\{(\\w+)\\}/g, (all, name) => is[name] ?? all)", test: "two of one name" },
  { name: "how it stands is not heard", in: PLAN, file: "plan.js", from: "[is.name, is.state, ", to: "[is.name, ", test: "what a screen reader hears" },
  { name: "the list stays open", in: PLAN, file: "plan.js", from: "facts.open = facts.hasAttribute('data-open');", to: "", test: "what a screen reader hears" },
  { name: "a copy has the bars of the first", in: PLAN, file: "plan.js", from: "all(plot, '[data-el=\"bar\"]').forEach(b => b.remove()); }", to: "}", test: "a listener in another part" },
  { name: "a bar begins at the edge", in: PLAN, file: "plan.css", from: "inset-inline-start: calc(var(--from, 0) * 100%); width", to: "inset-inline-start: 0; width", test: "days of the list: a phone" },
  { name: "the scale begins at the names", in: PLAN, file: "plan.css", from: "inset-inline: var(--side) 0; pointer", to: "inset-inline: 0; pointer", test: "days of the list: a wide page" },
  { name: "a press on a button empties the hand", in: PLAN, file: "plan.js", from: "e.target.closest('[data-el=\"bar\"], [data-el=\"tools\"]')) e.preventDefault();", to: "false) e.preventDefault();", test: "gives a button no focus" },
  { name: "back to the last move and not to what was kept", in: PLAN, file: "plan.js", from: "w = { base: was,", to: "w = { base: { from, to },", test: "writes that fail" },
  { name: "the first answer decides", in: PLAN, file: "plan.js", from: "w.all.findLast(o => !o.no)?.days ?? w.base", to: "w.base", test: "writes that fail" },
  { name: "Escape goes back to days that were refused", in: PLAN, file: "plan.js", from: "hand.was = to;", to: "{ }", test: "writes that fail" },
  { name: "a hand on work that is gone", in: PLAN, file: "plan.js", from: "if (!el.isConnected || !work || work.fixed) return false;", to: "", test: "takes the work away" },
  { name: "the days of somebody else are lost", in: PLAN, file: "plan.js", from: " && w.from === hand.was.from && w.to === hand.was.to)) { lost", to: ")) { lost", test: "takes the work away" },
  { name: "past the last day it goes on the other way", in: PLAN, file: "plan.js", from: "(days > 0 ? hand.to >= most : !long && hand.from <= least)", to: "(days < 0 && !long && hand.from <= least)", test: "lies past" },
  { name: "before the first day it goes on the other way", in: PLAN, file: "plan.js", from: "!long && hand.from <= least)", to: "false)", test: "lies past" },
  { name: "a finger that is taken empties the hand", in: PLAN, file: "plan.js", from: "if (on && !keep && mine.had)", to: "if (false)", test: "takes a finger away" },
  { name: "days that the app wrote meanwhile are lost", in: PLAN, file: "plan.js", from: "if (!w || !alike(w.now, was))", to: "if (!w)", test: "an answer that never" },
  { name: "a hand that is emptied says nothing", in: PLAN, file: "plan.js", from: "if (lost !== null && workOf(el, lost)) say", to: "if (false) say", test: "takes the work away" },
  { name: "the finger stays the one who moved it", in: PLAN, file: "plan.js", from: ", by: mine.by })", to: " })", test: "takes a finger away" },
  { name: "the rows have no lines", in: PLAN, file: "plan.js", from: "plot.style.setProperty('--lines',", to: "void (", test: "the lines of the days" },
  { name: "the line of today is at midnight in the rows", in: PLAN, file: "plan.js", from: "[line(part(v.axis, today + .5), '--now', 2)]", to: "[line(part(v.axis, today), '--now', 2)]", test: "the lines of the days" },
  { name: "the lines do not turn round", in: PLAN, file: "plan.css", from: "::after { scale: -1 1; }", to: "::after { scale: 1 1; }", test: "the lines of the days" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `46.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 6 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
