#!/usr/bin/env node
// Planted faults in a choice that a form sends and in the tags of a field: each must make a test of ui/tests/lib-choice-form.spec.ts or lib-tag-field.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-16.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHOICE = 'lib-choice-form', TAGS = 'lib-tag-field';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it; `spec`: its file. */
export const FAULTS = [
  { spec: CHOICE, name: "some of many go out as one entry", file: "choice.js", from: "    formdata(e, root) {", to: "    nothing(e, root) {", test: "it sends what radios" },
  { spec: CHOICE, name: "none chosen goes out as an empty one", file: "choice.js", from: "linesOf = carrier => carrier.value.split('\\n').filter(Boolean)", to: "linesOf = carrier => carrier.value.split('\\n')", test: "it sends what radios" },
  { spec: CHOICE, name: "a fieldset that is off is not heard", file: "choice.js", from: "        if (at < 0) continue;\n", to: "", test: "it sends what radios" },
  { spec: CHOICE, name: "the value stays behind the state", file: "choice.js", from: "if (carrier.value !== on()) carrier.value = on();", to: "", test: "by key: an arrow chooses" },
  { spec: CHOICE, name: "a reset brings the value back and not the state", file: "choice.js", from: "else if (carrier.value !== had) {", to: "else if (false) {", test: "it sends what radios" },
  { spec: CHOICE, name: "the form hears no change", file: "choice.js", from: "carrier.dispatchEvent(new Event('change', { bubbles: true }))", to: "0", test: "by key: an arrow chooses" },
  { spec: CHOICE, name: "a change with nothing changed", file: "choice.js", from: " && carrier.value !== had) carrier.dispatchEvent", to: ") carrier.dispatchEvent", test: "the app says no" },
  { spec: CHOICE, name: "a value that has two makes two of one", file: "choice.js", from: "many ? now.includes(item) : item === now[0]", to: "now.includes(item)", test: "the app writes" },
  { spec: CHOICE, name: "the state at the start is lost with a reset", file: "choice.js", from: "carrier.defaultValue = on();", to: "carrier.value = on();", test: "the state at the start" },
  { spec: CHOICE, name: "outside its form it is not reset", file: "choice.js", from: "!target.contains(el)) sync(el)", to: "!target.contains(el)) {}", test: "a choice outside its form" },
  { spec: CHOICE, name: "a second field with the name loses its value", file: "choice.js", from: "...had.slice(0, at), ...linesOf(carrier), ...had.slice(at + 1)", to: "...linesOf(carrier)", test: "two parts with one name" },
  { spec: TAGS, name: "each tag shows", file: "tag-field.js", from: "    hideIt(tag, !values.has(value));\n", to: "", test: "all by key: type, pick" },
  { spec: TAGS, name: "Backspace takes no tag", file: "tag-field.js", from: "key === 'Backspace' && !input.value", to: "false", test: "all by key: type, pick" },
  { spec: TAGS, name: "Backspace takes a tag and not a letter", file: "tag-field.js", from: "key === 'Backspace' && !input.value", to: "key === 'Backspace'", test: "Backspace with words" },
  { spec: TAGS, name: "a key that is held goes on into the tags", file: "tag-field.js", from: "last && !e.repeat", to: "last", test: "Backspace with words" },
  { spec: TAGS, name: "a key with Ctrl takes a tag", file: "tag-field.js", from: "e.ctrlKey || ", to: "", test: "Backspace with words" },
  { spec: TAGS, name: "tag.js takes the tag out of the page", file: "tag-field.js", from: "holders.set(PART, { ready: tell, take: away });", to: "", test: "a reset brings the first tags" },
  { spec: TAGS, name: "each tag is a stop of the Tab key", file: "tag-field.js", from: "tag === on ? 0 : -1", to: "0", test: "all by key: the tags are one stop" },
  { spec: TAGS, name: "the stop does not go along with the focus", file: "tag-field.js", from: "stops(el, seen(el).find(tag => tag.contains(el.getRootNode().activeElement)));", to: "stops(el);", test: "all by key: the tags are one stop" },
  { spec: TAGS, name: "the arrows do not leave the tags", file: "tag-field.js", from: "to < tags.length ? buttonOf(tags[to]) : input", to: "buttonOf(tags[Math.min(to, tags.length - 1)])", test: "all by key: the tags are one stop" },
  { spec: TAGS, name: "the focus is lost when a tag is gone", file: "tag-field.js", from: "  goTo(buttonOf(left.get(next)));\n", to: "", test: "all by key: the tags are one stop" },
  { spec: TAGS, name: "with none left the focus is lost", file: "tag-field.js", from: "if (next === undefined) return goTo(inputOf(el));", to: "if (next === undefined) return;", test: "all by key: the tags are one stop" },
  { spec: TAGS, name: "nobody hears what is gone", file: "tag-field.js", from: "  say(el, words);\n", to: "", test: "what one hears" },
  { spec: TAGS, name: "the same words are not said again", file: "tag-field.js", from: "  if (back) say(el, '');\n", to: "", test: "what one hears" },
  { spec: TAGS, name: "one sees the words for the ear", file: "tag-field.css", from: "clip-path: inset(50%);", to: "width: auto;", test: "what one hears" },
  { spec: TAGS, name: "an arrow in the words leaves them", file: "tag-field.js", from: " && input.selectionStart === 0 && input.selectionEnd === 0", to: "", test: "an arrow in the words" },
  { spec: TAGS, name: "marked words at the start are left", file: "tag-field.js", from: " && input.selectionEnd === 0", to: "", test: "an arrow in the words" },
  { spec: TAGS, name: "right to left is not known", file: "tag-field.js", from: "=== 'rtl'", to: "=== 'none'", test: "from right to left" },
  { spec: TAGS, name: "a mouse on the cross closes the list", file: "tag-field.js", from: "if (e.target !== inputOf(el)) e.preventDefault();", to: "", test: "a mouse on the cross" },
  { spec: TAGS, name: "the ground of the field does nothing", file: "tag-field.js", from: "goTo(inputOf(el)); open(fieldOf(el));", to: "", test: "a mouse on the cross" },
  { spec: TAGS, name: "the list hangs on the piece for the letters", file: "pick-list.js", from: "named(el, 'tag-field') ?? input)) return", to: "input)) return", test: "the list hangs on the whole field" },
  { spec: TAGS, name: "one that is off goes", file: "multiselect.js", from: " || heldOf(el).includes(value)) return false;", to: ") return false;", test: "one that is off stays" },
  { spec: TAGS, name: "a read-only field loses a tag", file: "multiselect.js", from: "input.matches(':disabled') || input.readOnly || !had", to: "!had", test: "one that is off stays" },
  { spec: TAGS, name: "Backspace stops at one that is off", file: "tag-field.js", from: "tags.filter(tag => !isOff(buttonOf(tag))).at(-1)", to: "tags.at(-1)", test: "one that is off stays" },
  { spec: TAGS, name: "a tag that is off does not say so", file: "tag-field.js", from: "off || held.has(value)", to: "false", test: "one that is off stays" },
  { spec: TAGS, name: "the no of the app at the tag is not heard", file: "tag.js", from: "if (go && holder)", to: "if (holder)", test: "the app says no" },
  { spec: TAGS, name: "outside its form the tags are not reset", file: "multiselect.js", from: "unasked(el); worldOf(el).used = undefined; sync(el);", to: "unasked(el);", test: "a reset brings the first tags" },
  { spec: TAGS, name: "the app draws the state, and the library writes it", file: "tag-field.js", from: "isControlled(el) || !fieldOf(el) || isControlled(fieldOf(el))", to: "!fieldOf(el)", test: "the app draws the state" },
  { spec: TAGS, name: "an empty list of tags stays in the page", file: "tag-field.js", from: "  hideIt(named(el, 'tags'), !all(el, TAG).some(tag => !tag.hidden));\n", to: "", test: "all by key: type, pick" },
  { spec: TAGS, name: "what goes on again is not heard", file: "tag-field.js", from: "      tell(el);\n      const tags", to: "      const tags", test: "a fieldset that goes on" },
  { spec: TAGS, name: "the words that one types are lost with a tag", file: "multiselect.js", from: "  w.used = used;", to: "  w.used = inputOf(el).value;", test: "words that one is typing" },
  { spec: TAGS, name: "Delete empties the field", file: "multiselect.js", from: " && !named(el, 'tag-field')", to: "", test: "Delete in the empty input" },
  { spec: CHOICE, name: "a tap is undone by an older value", file: "choice.js", from: "  if (!isControlled(el)) agree(el, all(el, ITEMS), kind(el));\n", to: "", test: "a tap wins" },
  { spec: CHOICE, name: "a value is lost before its items come", file: "choice.js", from: " || !items.length", to: "", test: "a tap wins" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.spec, '--project', 'chromium', '--workers', '1', '--timeout', '10000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `16.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
