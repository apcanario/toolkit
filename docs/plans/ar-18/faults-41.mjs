#!/usr/bin/env node
// Planted faults in the text editor: each must make a test of ui/tests/lib-text-editor.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-41.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const IN = 'lib-text-editor';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "a script comes in with its words", file: "rich-text.js", from: "const NONE = new Set('script style", to: "const NONE = new Set('style", test: "a paste brings" },
  { name: "a style comes in as words", file: "rich-text.js", from: "'script style template", to: "'script template", test: "a paste brings" },
  { name: "javascript: is an address", file: "rich-text.js", from: "WAYS = ['http:',", to: "WAYS = ['javascript:', 'http:',", test: "a paste brings" },
  { name: "data: is an address", file: "rich-text.js", from: "WAYS = ['http:',", to: "WAYS = ['data:', 'http:',", test: "a paste brings" },
  { name: "an address of the page where it was copied counts", file: "rich-text.js", from: "url = new URL(String(text ?? '').trim());", to: "url = new URL(String(text ?? '').trim(), document.baseURI);", test: "a paste brings" },
  { name: "a paste goes in as it came", file: "text-editor.js", from: "paste(e) { const el = inArea(e); if (!el ||", to: "paste(e) { const el = inArea(e); if (el) { e.preventDefault(); areaOf(el).innerHTML = e.clipboardData.getData('text/html'); } if (!el ||", test: "a paste brings" },
  { name: "the browser drops it too", file: "text-editor.js", from: "      e.preventDefault();\n      const area = areaOf(el), { blocks, points: [at] }", to: "      areaOf(el).innerHTML = e.dataTransfer.getData('text/html');\n      const area = areaOf(el), { blocks, points: [at] }", test: "a drop brings" },
  { name: "a keyboard puts in what it wants", file: "text-editor.js", from: "if (/^insertFrom(Paste|Drop|Yank)|^insertLink$/.test(type)) { e.preventDefault();", to: "if (/^insertFrom(Paste|Drop|Yank)|^insertLink$/.test(type)) {", test: "a keyboard that" },
  { name: "a saved text goes in as it is", file: "text-editor.js", from: "{ blocks } = readHtml(inputOf(el).value, { saved: true });", to: "{ blocks } = (areaOf(el).innerHTML = inputOf(el).value, readHtml(inputOf(el).value, { saved: true }));", test: "a saved text brings" },
  { name: "words that were hidden come in", file: "rich-text.js", from: "attr(node, 'hidden') !== null || style &&", to: "style &&", test: "a paste brings" },
  { name: "the browser pastes beside it", file: "text-editor.js", from: "if (!el || e.defaultPrevented || !e.clipboardData) return; e.preventDefault();", to: "if (!el || e.defaultPrevented || !e.clipboardData) return;", test: "a real copy" },
  { name: "bold of a style is lost", file: "rich-text.js", from: "if (style?.fontWeight)", to: "if (false)", test: "what a paste keeps" },
  { name: "the sign of an item in Word is a word", file: "rich-text.js", from: "|| /mso-list:\\s*ignore/i.test(raw)", to: "", test: "what a paste keeps" },
  { name: "two lines of an item are two items", file: "rich-text.js", from: "if (ctx.item.block) now = ctx.item.block;", to: "now = null;", test: "what a paste keeps" },
  { name: "pasted paragraphs end a list", file: "rich-text.js", from: "one.type === 'p' && a.type === 'li' ?", to: "false ?", test: "a paste in the middle" },
  { name: "a space at the end of a paste is lost", file: "text-editor.js", from: "runs.push({ text: ' ' });", to: "", test: "a paste in the middle" },
  { name: "nobody hears of a picture", file: "text-editor.js", from: "hideIt(named(el, 'lost'), !lost);", to: "", test: "a picture is left out" },
  { name: "the app cannot refuse a paste", file: "text-editor.js", from: "|| !send(el, { html: htmlOfBlocks(got.blocks, levelOf(el)), lost, files })", to: "|| (send(el, { html: htmlOfBlocks(got.blocks, levelOf(el)), lost, files }), false)", test: "a picture is left out" },
  { name: "bold with nothing marked does nothing", file: "text-editor.js", from: "w.waits = { at: from, look: { ...waits(w, from), [look_]: !next[look_] } };", to: "", test: "by key, in the document" },
  { name: "bold ends at a new line", file: "text-editor.js", from: "w.waits = { at: end, look: looks };", to: "{}", test: "by key, in the document" },
  { name: "after a heading comes a heading", file: "rich-text.js", from: "!after.length ? [block, { type: 'p', list: [] }] :", to: "", test: "by key, in the document" },
  { name: "the caret is lost on the way to the bar", file: "text-editor.js", from: "if (!w.finger && w.from) choose(el, w.from, w.to);", to: "choose(el, { at: 0, n: 0 }, { at: 0, n: 0 });", test: "by key, in the document" },
  { name: "a press leaves the focus in the bar", file: "text-editor.js", from: "if (!e.target.closest('[popover]') && holds(el)) e.preventDefault();", to: "worldOf(el).hand = false;", test: "by key, in the document" },
  { name: "an empty item goes on", file: "rich-text.js", from: "if (block.type !== 'p' && !lengthOf(block))", to: "if (false)", test: "by key, in the document" },
  { name: "the bar does not follow the caret", file: "text-editor.js", from: "if (w.from && same(now.from, w.from) && same(now.to, w.to)) return;", to: "return;", test: "the bar says" },
  { name: "a tool is on before one was there", file: "text-editor.js", from: "if (!w.went) { for", to: "if (false) { for", test: "the bar says" },
  { name: "a tool does not turn off again", file: "text-editor.js", from: "!letters.every(run => run[look_])", to: "true", test: "marked words" },
  { name: "Backspace leaves the item", file: "text-editor.js", from: "if (blocks[from.at].type !== 'p') change(", to: "if (false) change(", test: "Backspace and Delete" },
  { name: "a word is many steps", file: "text-editor.js", from: "goes = kind && kind === w.kind", to: "goes = false && kind === w.kind", test: "the way back" },
  { name: "a new letter keeps the way forth", file: "text-editor.js", from: "{ now, next: [], kind, time }", to: "{ now, kind, time }", test: "the way back" },
  { name: "a wrong address is taken", file: "text-editor.js", from: "if (!href && !away) {", to: "if (false) {", test: "a link: Ctrl K" },
  { name: "Enter in the address sends the form", file: "text-editor.js", from: "if (e.key === 'Enter') { e.preventDefault();", to: "if (e.key === 'Enter') {", test: "a link: Ctrl K" },
  { name: "the words of a link are not marked", file: "text-editor.js", from: "CSS.highlights.set(LIT,", to: "CSS.highlights.set('no',", test: "a link: Ctrl K" },
  { name: "a reset leaves the text of one outside its form", file: "text-editor.js", from: "for (const el of outside(target, MINE)) load(el);", to: "", test: "a reset of a form" },
  { name: "the focus stays on what nobody sees", file: "text-editor.js", from: "if (e.target === inputOf(el)) return areaOf(el).focus();", to: "", test: "in a form" },
  { name: "no change is told", file: "text-editor.js", from: "inputOf(el).dispatchEvent(new Event('change', { bubbles: true }));", to: "", test: "in a form" },
  { name: "the heading has always one level", file: "text-editor.js", from: "/^[2-6]$/.test(el.dataset.heading) ? +el.dataset.heading : 3", to: "3", test: "what the app writes" },
  { name: "read only can be written in", file: "text-editor.js", from: "!input.matches(':disabled') && !input.readOnly", to: "!input.matches(':disabled')", test: "off and read only" },
  { name: "the look of letters put together is lost", file: "text-editor.js", from: "if (!mine) { if (!w.start) begin(el, now); return; }", to: "if (!mine) return;", test: "letters that are put" },
  { name: "the text has no name", file: "text-editor.js", from: "give(area, 'aria-labelledby', idOf(label, root));", to: "{}", test: "what a screen reader" },
  { name: "the caret goes out of view", file: "text-editor.js", from: "  reveal(area, to);\n}", to: "}", test: "a long text" },
  { name: "each letter waits for a value that nobody sees", file: "text-editor.css", from: "white-space: pre; content-visibility: hidden;", to: "", test: "1,000 lines" },
  { name: "a field in a form crashes the reader", file: "rich-text.js", from: "for (const node of kidsOf(el))", to: "for (const node of el.childNodes)", test: "a paste brings" },
  { name: "an area that the app drew anew is an empty text", file: "text-editor.js", from: "else if (lost) carry(el, w.now, paint(el, w.now));", to: "", test: "draws the area anew" },
  { name: "one leaves through the bar and nobody hears it", file: "text-editor.js", from: "const el = partOf(e, PART);\n      if (!el || !worldOf(el).dirty", to: "const el = inArea(e);\n      if (!el || !worldOf(el).dirty", test: "leaves through the bar" },
  { name: "the next line gets the look too", file: "text-editor.js", from: "now = trimmed(look(el))", to: "now = look(el)", test: "a whole line" },
  { name: "two spaces come back as one", file: "rich-text.js", from: "foreign ? /[ \\t\\r\\n\\f]+/g :", to: "true ? /[ \\t\\r\\n\\f]+/g :", test: "spaces stay" },
  { name: "the text of an app is drawn anew", file: "text-editor.js", from: "!el || isControlled(el) || worldOf(el).quiet", to: "!el || worldOf(el).quiet", test: "with data-controlled" },
  { name: "a list stays when all of it is cut", file: "text-editor.js", from: "if (kind === 'deleteByCut' &&", to: "if (false &&", test: "a paste of a button" },
  { name: "a tap goes to the old caret", file: "text-editor.js", from: "if (el) worldOf(el).finger = true; }", to: "}", test: "a tap in a text" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', IN, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `41.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
