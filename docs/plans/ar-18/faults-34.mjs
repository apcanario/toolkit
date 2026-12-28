#!/usr/bin/env node
// Planted faults in the table in levels, and in filter rules: each must make a test of ui/tests/lib-table-in-levels.spec.ts or lib-filter-rules.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-34.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LEVELS = "lib-table-in-levels", RULES = "lib-filter-rules";
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "Right goes in at once", in: LEVELS, file: "table-in-levels.js", from: "if (on && isBranch(row) && !isOpen(row)) turn(el, row, true, root); else across", to: "across", test: "the rows by key" },
  { name: "Left stays on a closed row", in: LEVELS, file: "table-in-levels.js", from: "else above(row)?.focus(); }", to: "}", test: "the rows by key" },
  { name: "a cell cannot take the focus", in: LEVELS, file: "table-in-levels.js", from: "if (!isControlled(el)) give(goal, 'tabindex', -1);", to: "", test: "the cells by key" },
  { name: "up and down lose the column", in: LEVELS, file: "table-in-levels.js", from: "to.cells[Math.min(n, to.cells.length - 1)]", to: "to.cells[0]", test: "the cells by key" },
  { name: "the arrows do not turn round", in: LEVELS, file: "table-in-levels.js", from: "=== 'rtl' ? ['ArrowLeft', 'ArrowRight'] :", to: "=== 'no' ? ['ArrowLeft', 'ArrowRight'] :", test: "from right to left the arrows" },
  { name: "a cell stays a stop", in: LEVELS, file: "table-in-levels.js", from: "else cell.removeAttribute('tabindex');", to: "", test: "the cells by key" },
  { name: "each button is a stop", in: LEVELS, file: "table-in-levels.js", from: "set(control, 'tabindex', one === row ? 0 : -1);", to: "", test: "one stop" },
  { name: "a held key opens and closes", in: LEVELS, file: "table-in-levels.js", from: "if (!e.repeat) turn(el, row, !isOpen(row), root);", to: "turn(el, row, !isOpen(row), root);", test: "Enter and Space open" },
  { name: "Enter on a button opens the row", in: LEVELS, file: "table-in-levels.js", from: "if (control || !isBranch(row)", to: "if (!isBranch(row)", test: "Enter and Space open" },
  { name: "a press on any cell opens", in: LEVELS, file: "table-in-levels.js", from: "`${ROW} > :first-child`", to: "`${ROW} > *`", test: "a press on the name" },
  { name: "what closes round the focus loses it", in: LEVELS, file: "table-in-levels.js", from: "if (to && to !== from)", to: "if (false)", test: "a row that closes round" },
  { name: "a row in a closed one is there", in: LEVELS, file: "table-in-levels.js", from: "up.hidden || !isOpen(up)", to: "!isOpen(up)", test: "a press on the name" },
  { name: "the stop goes to the first row", in: LEVELS, file: "table-in-levels.js", from: "view[Math.min(w.at, view.length - 1)]", to: "view[0]", test: "a row that goes gives" },
  { name: "nobody hears which one of how many", in: LEVELS, file: "table-in-levels.js", from: "set(row, 'aria-posinset', i + 1);", to: "", test: "a screen reader hears" },
  { name: "nobody hears that they are on the way", in: LEVELS, file: "table-in-levels.js", from: "  tell(now(), named(row, 'waits')?.textContent);\n", to: "", test: "rows that come later" },
  { name: "a promise that gives false is a good end", in: LEVELS, file: "table-in-levels.js", from: "end(v !== false)", to: "end(true)", test: "gives false" },
  { name: "rows that did not come leave the row open", in: LEVELS, file: "table-in-levels.js", from: "set(one, 'aria-expanded', false); set(one, 'data-failed', '');", to: "set(one, 'data-failed', '');", test: "the promise fails" },
  { name: "the fault stays while it asks again", in: LEVELS, file: "table-in-levels.js", from: "  if (open) row.removeAttribute('data-failed');\n", to: "", test: "the promise fails" },
  { name: "the head lies over the focus", in: LEVELS, file: "table-in-levels.js", from: "if (over < 0) box.scrollTop += over;", to: "", test: "never lies under" },
  { name: "the names lie over the focus", in: LEVELS, file: "table-in-levels.js", from: "if (under > 0) box.scrollLeft", to: "if (false) box.scrollLeft", test: "never lies under" },
  { name: "the minus goes to the other side", in: LEVELS, file: "table-in-levels.css", from: " unicode-bidi: plaintext;", to: "", test: "a minus stands" },
  { name: "the focus stays at the button", in: RULES, file: "filter-rules.js", from: "  named(rule, 'what').focus();\n", to: "", test: "all by key" },
  { name: "the focus is lost with the rule", in: RULES, file: "filter-rules.js", from: "  (next ? named(next, 'remove') : named(el, 'first'))?.focus();\n", to: "", test: "all by key" },
  { name: "a rule with no value counts", in: RULES, file: "filter-rules.js", from: "rule !== without && isDone(rule)", to: "rule !== without", test: "all by key" },
  { name: "or is said as and", in: RULES, file: "filter-rules.js", from: "`, ${word('or')} `", to: "` ${word('and')} `", test: "all by key" },
  { name: "an empty group stays", in: RULES, file: "filter-rules.js", from: "if (rulesIn(group).length > 1) rule.remove(); else group.remove();", to: "rule.remove();", test: "the last rule goes" },
  { name: "or stands over the first group", in: RULES, file: "filter-rules.js", from: "hideIt(named(group, 'or'), i === 0);", to: "", test: "the words between" },
  { name: "the old tests stay", in: RULES, file: "filter-rules.js", from: "if (!isControlled(el)) kindOf(el, rule);", to: "", test: "another thing brings" },
  { name: "the field stays with no need", in: RULES, file: "filter-rules.js", from: "      if (value) hideIt(value, !asks(rule));\n", to: "", test: "a test that asks for no value" },
  { name: "each letter is told", in: RULES, file: "filter-rules.js", from: "commit(el, root), LATER)", to: "commit(el, root), 0)", test: "letters count one time" },
  { name: "the same rules are told twice", in: RULES, file: "filter-rules.js", from: "if (now !== told.get(el))", to: "if (true)", test: "letters count one time" },
  { name: "a value that the browser refuses counts", in: RULES, file: "filter-rules.js", from: " && named(rule, 'value').validity.valid", to: "", test: "letters count one time" },
  { name: "a day is a number of the machine", in: RULES, file: "filter-rules.js", from: "control.type === 'date' && control.value", to: "false", test: "a day is written" },
  { name: "which rule goes is not said", in: RULES, file: "filter-rules.js", from: "if (remove) set(remove, 'aria-describedby', idOf(rule, root));", to: "", test: "what a screen reader hears" },
  { name: "a held key takes all away", in: RULES, file: "filter-rules.js", from: "if (e.repeat && ['Enter'", to: "if (false && ['Enter'", test: "a held key" },
  { name: "fill tells the app", in: RULES, file: "filter-rules.js", from: "  told.set(el, JSON.stringify(read(el)));\n  draw(el, root);\n  return lost;", to: "  commit(el, root);\n  return lost;", test: "fill" },
  { name: "one line on a phone", in: RULES, file: "filter-rules.css", from: "\"word what what cross\" \"test test value value\" / 3.5em minmax(0, 1fr) minmax(0, 1fr) auto", to: "\"word what test value cross\" / 3.5em repeat(3, minmax(0, 1fr)) auto", test: "two lines on a phone" },
  { name: "nobody says that it is asked for already", in: LEVELS, file: "table-in-levels.js", from: ", ...isBusy(row) && { late: true }", to: "", test: "closed and opened again" },
  { name: "a closed row says that they are there", in: LEVELS, file: "table-in-levels.js", from: "if (!good || isOpen(one)) tell", to: "tell", test: "closed and opened again" },
  { name: "drawn again, and the promise is lost", in: LEVELS, file: "table-in-levels.js", from: "if (yes && open && detail.until) wait(el, value, detail.until, root); ", to: "", test: "and gives a promise" },
  { name: "a tick opens the row", in: LEVELS, file: "table-in-levels.js", from: "`${CONTROL}, ${FIELD}`", to: "CONTROL", test: "a field in the first cell" },
  { name: "after a reset the tests are those of before", in: RULES, file: "filter-rules.js", from: "if (!fits(el, rule)) kindOf(el, rule);", to: "", test: "a form that is reset" },
  { name: "nobody hears of a reset", in: RULES, file: "filter-rules.js", from: "draw(el, root); commit(el, root); } }); }", to: "draw(el, root); } }); }", test: "a form that is reset" },
  { name: "a saved rule goes and nobody knows", in: RULES, file: "filter-rules.js", from: "      lost.push(data);\n", to: "", test: "leaves out what" },
  { name: "the app that draws hears nothing of a new thing", in: RULES, file: "filter-rules.js", from: "send(el, { does: 'what',", to: "void ({ does: 'what',", test: "with data-controlled the app hears" },
  { name: "a rule that comes again is not told", in: RULES, file: "filter-rules.js", from: "if (isControlled(el)) told.set(el, JSON.stringify(rules)); ", to: "", test: "with data-controlled the app hears" },
  { name: "what code wrote is taken away", in: RULES, file: "filter-rules.js", from: "formOf(rule) === formOf(from.content)", to: "false", test: "code of the app wrote" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `34.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
