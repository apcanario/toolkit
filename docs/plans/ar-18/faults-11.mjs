#!/usr/bin/env node
// Planted faults in the bar over a table and in the facts of a record: each must make a test of ui/tests/lib-table-bar.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-11.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "one press tells nothing", file: "table-bar.js", from: "if (send(el, { clear: true", to: "if (true || send(el, { clear: true", test: "all filters go" },
  { name: "the app cannot refuse", file: "table-bar.js", from: "item: off })) for", to: "item: off }) || true) for", test: "all filters go" },
  { name: "the filters stay", file: "table-bar.js", from: "for (const tag of tags) tag.remove();", to: ";", test: "all filters go" },
  { name: "the button for all is always there", file: "table-bar.js", from: "off.hidden = few;", to: ";", test: "all filters go" },
  { name: "the button for all is there for one filter", file: "table-bar.js", from: "few = many < 2", to: "few = many < 1", test: "all filters go" },
  { name: "how many there are is not said", file: "table-bar.js", from: "if (count) give(count, 'role', 'status');", to: "", test: "all filters go" },
  { name: "the bar is no group", file: "table-bar.js", from: "give(el, 'role', 'group');", to: "", test: "all filters go" },
  { name: "the focus is lost with the button", file: "table-bar.js", from: "one.focus({ preventScroll: true });", to: "", test: "all filters go" },
  { name: "the count cannot take the focus", file: "table-bar.js", from: "give(one, 'tabindex', -1);", to: "", test: "by key" },
  { name: "the count is a stop", file: "table-bar.js", from: "give(one, 'tabindex', -1);", to: "give(one, 'tabindex', 0);", test: "by key" },
  { name: "the focus stays on an empty set", file: "table-bar.js", from: "(at === tags ? many : isSeen(at))", to: "isSeen(at)", test: "by key" },
  { name: "a filter that is off is taken away", file: "table-bar.js", from: "button && !isOff(button)", to: "button", test: "cannot go" },
  { name: "a filter with no button is taken away", file: "table-bar.js", from: "return button && !isOff(button)", to: "return !(button && isOff(button))", test: "cannot go" },
  { name: "a filter with no value has no name", file: "table-bar.js", from: "?? (named(tag, 'words') ?? tag).textContent.trim()", to: "", test: "cannot go" },
  { name: "the focus stays under the actions", file: "table-bar.js", from: "isSeen(at)))", to: "true))", test: "take the place" },
  { name: "the focus goes past the actions", file: "table-bar.js", from: "take(instead && !instead.hidden && own(el, 'upper')?.contains(at) ? instead : count ?? tags);", to: "take(count ?? tags);", test: "take the place" },
  { name: "the count of the actions is taken for that of the bar", file: "table-bar.js", from: "closest('[data-part], [data-el=\"instead\"]') === el", to: "closest('[data-part]') === el", test: "take the place" },
  { name: "with no count the focus is lost", file: "table-bar.js", from: "instead : count ?? tags", to: "instead : count", test: "no tools" },
  { name: "the tools are seen under the actions", file: "table-bar.css", from: "{ visibility: hidden; }", to: "{ }", test: "take the place" },
  { name: "the actions stand in a line of their own", file: "table-bar.css", from: ":where([data-part=\"table-bar\"]) :where([data-el=\"upper\"] > *) { grid-area: 1 / 1; min-width: 0; }", to: "", test: "take the place" },
  { name: "on a phone the actions have the first line only", file: "table-bar.css", from: "grid-row: 1 / span 2; }", to: "grid-row: 1; }", test: "take the place" },
  { name: "in a wide bar the actions are as wide as the search", file: "table-bar.css", from: "grid-area: 1 / 1 / 2 / -1;", to: "grid-area: 1 / 1;", test: "take the place" },
  { name: "the tools stand over the search", file: "table-bar.css", from: "{ grid-row: 2; }", to: "{ }", test: "layout" },
  { name: "never beside each other", file: "table-bar.css", from: "(min-width: 600px)", to: "(min-width: 6000px)", test: "layout" },
  { name: "beside each other on a phone", file: "table-bar.css", from: "(min-width: 600px)", to: "(min-width: 100px)", test: "layout" },
  { name: "the tools stand at the start", file: "table-bar.css", from: " justify-content: end;", to: "", test: "layout" },
  { name: "the search takes the whole line", file: "table-bar.css", from: "minmax(0, 20em) minmax(0, 1fr)", to: "minmax(0, 1fr) 0", test: "layout" },
  { name: "controlled, and the library writes", file: "table-bar.js", from: "  sync(el, root) {", to: "  strokes(el) { this.sync(el, el.getRootNode()); },\n  sync(el, root) {", test: "data-controlled" },
  { name: "the facts in one column", file: "record-facts.css", from: "repeat(auto-fill, minmax(min(100%, max(9.5em, 22%)), 1fr))", to: "1fr", test: "as many columns" },
  { name: "five columns", file: "record-facts.css", from: "max(9.5em, 22%)", to: "9.5em", test: "as many columns" },
  { name: "a wide fact is narrow", file: "record-facts.css", from: "{ grid-column: 1 / -1; }", to: "{ }", test: "as many columns" },
  { name: "a long value stands out", file: "record-facts.css", from: " overflow-wrap: anywhere;", to: "", test: "as many columns" },
  { name: "the browser moves the values in", file: "record-facts.css", from: "min-width: 0; margin: 0;", to: "min-width: 0;", test: "as many columns" },
  { name: "the names at the side: too many columns", file: "record-facts.css", from: "max(7em, 11%)", to: "4em", test: "at the side" },
  { name: "the names stay over the values", file: "record-facts.css", from: "grid-column: span 2; display: grid;", to: "grid-column: span 2;", test: "at the side" },
  { name: "the tags of another list go too", file: "table-bar.js", from: "all(tags, '[data-part=\"tag\"]')", to: "all(el, '[data-part=\"tag\"]')", test: "another list" },
  { name: "a filter that the app takes out loses the focus", file: "table-bar.js", from: "!held.tag.isConnected && nowhere(root)", to: "false", test: "takes a filter away itself" },
  { name: "drawn again: the place and not the filter", file: "table-bar.js", from: "left.find(tag => valueOf(tag) === value) ??", to: "", test: "takes a filter away itself" },
  { name: "a person who let go is called back", file: "table-bar.js", from: "if (held?.tag.isConnected && nowhere(root)) held = null;", to: "", test: "takes a filter away itself" },
  { name: "the focus is taken from the app", file: "table-bar.js", from: "!held.tag.isConnected && nowhere(root)", to: "!held.tag.isConnected", test: "in a shadow root: the app" },
  { name: "the app takes the last filter, and with no count the focus is lost", file: "table-bar.js", from: "take(count ?? tags)", to: "take(count)", test: "in a shadow root: the app" },
  { name: "the value of a wide fact stands beside the others", file: "record-facts.css", from: "{ grid-column: 2 / -1; }", to: "{ grid-column: 3 / -1; }", test: "at the side" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', 'lib-table-bar', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `11.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
