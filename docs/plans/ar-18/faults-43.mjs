#!/usr/bin/env node
// Planted faults in a chart: each must make a test of ui/tests/lib-chart.spec.ts red. The scale alone is tested in ui/scale.test.mjs, and the faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-43.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHART = 'lib-chart';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a line goes over the gap", in: CHART, file: "chart.js", from: "has(n - 1) ? 'L' : 'M'", to: "n ? 'L' : 'M'", test: "the picture has the numbers" },
  { name: "an empty cell is 0", in: CHART, file: "scale.js", from: "  return null;\n}\n/** The table", to: "  return 0;\n}\n/** The table", test: "the picture has the numbers" },
  { name: "the plot is upside down", in: CHART, file: "chart.js", from: "placeOf(scale.from, scale.to, foot, top)", to: "placeOf(scale.from, scale.to, top, foot)", test: "the picture has the numbers" },
  { name: "a change of the table is not seen", in: CHART, file: "chart.js", from: "was === v.was && named(el, 'frame')", to: "v.was && named(el, 'frame')", test: "a number that changes" },
  { name: "a new row takes the person to the end", in: CHART, file: "chart.js", from: "v.rest ? -1 : rowOf(v, data.rows)", to: "-1", test: "a number that changes" },
  { name: "at the end one does not stay at the end", in: CHART, file: "chart.js", from: "v.rest ? -1 : rowOf(v, data.rows)", to: "rowOf(v, data.rows)", test: "a number that changes" },
  { name: "it draws each time", in: CHART, file: "chart.js", from: "was === v.was && named(el, 'frame')", to: "false && named(el, 'frame')", test: "it draws one time" },
  { name: "no word about the scale", in: CHART, file: "chart.js", from: "says = scale.from > 0", to: "says = false", test: "the scale: from 0" },
  { name: "the foot is always whole", in: CHART, file: "chart.js", from: "...n === scale.from && n > 0 && { 'data-broken': '' }, ", to: "", test: "the scale: from 0" },
  { name: "data-from is not read", in: CHART, file: "chart.js", from: "least = parseFloat(el.dataset.from)", to: "least = NaN", test: "the scale: from 0" },
  { name: "0 has no line of its own", in: CHART, file: "chart.js", from: "base = n === 0 || n === scale.from", to: "base = n === scale.from", test: "the scale: from 0" },
  { name: "the other minus is no number", in: CHART, file: "scale.js", from: "text.replace('−', '-')", to: "text", test: "the scale: from 0" },
  { name: "data with a value is not read", in: CHART, file: "scale.js", from: "cell?.querySelector('data')?.getAttribute('value') ?? ", to: "", test: "other ways" },
  { name: "data-value is not read", in: CHART, file: "scale.js", from: " ?? cell?.dataset.value", to: "", test: "other ways" },
  { name: "nothing says that a number cannot be read", in: CHART, file: "scale.js", from: "if (/\\d/.test(text)) console.error", to: "if (false) console.error", test: "other ways" },
  { name: "a lone number has no point", in: CHART, file: "chart.js", from: "(points || !has(n - 1) && !has(n + 1))", to: "points", test: "a number that stands alone" },
  { name: "points where they have no room", in: CHART, file: "chart.js", from: "points: (end - start) / rows.length >= POINT", to: "points: true", test: "a number that stands alone" },
  { name: "the time is not read", in: CHART, file: "scale.js", from: "time ? Date.parse(time) : ", to: "", test: "with a time" },
  { name: "the rows are not put in order", in: CHART, file: "scale.js", from: " else rows.sort((a, b) => a.at - b.at);", to: "", test: "with a time" },
  { name: "the line is not there with the focus", in: CHART, file: "chart.js", from: " || hand === el.getRootNode().activeElement", to: "", test: "all by key" },
  { name: "the line stays when the focus is gone", in: CHART, file: "chart.js", from: "if (el.isConnected && views.get(el)?.data) read(el);", to: "", test: "all by key" },
  { name: "the keys are not heard", in: CHART, file: "chart.js", from: "go(el, +e.target.value, 'key'); }", to: "}", test: "all by key" },
  { name: "the wrong number to the app", in: CHART, file: "chart.js", from: "{ at: n + 1, item", to: "{ at: n, item", test: "all by key" },
  { name: "no Escape", in: CHART, file: "chart.js", from: "e.preventDefault(); go(el, v.data.rows.length - 1, 'key');", to: "", test: "all by key" },
  { name: "what is heard stays", in: CHART, file: "chart.js", from: "set(hand, 'aria-valuetext',", to: "give(hand, 'aria-valuetext',", test: "all by key" },
  { name: "Escape is always taken", in: CHART, file: "chart.js", from: " || v.rest) return;", to: ") return;", test: "Escape at the last" },
  { name: "the mouse is not heard", in: CHART, file: "chart.js", from: "if (n !== v.hover) { v.hover = n; read(el); }", to: "", test: "a mouse reads" },
  { name: "what a mouse read stays", in: CHART, file: "chart.js", from: "{ v.hover = null; read(el); } },\n    pointerdown", to: "{ } },\n    pointerdown", test: "a mouse reads" },
  { name: "a press keeps nothing", in: CHART, file: "chart.js", from: "go(el, same &&", to: "if (0) go(el, same &&", test: "a mouse reads" },
  { name: "a second press does nothing", in: CHART, file: "chart.js", from: "same && v.data.rows[n] === v.row ? v.data.rows.length - 1 : n", to: "n", test: "a mouse reads" },
  { name: "a gap has a point under the mouse", in: CHART, file: "chart.js", from: "rows[n].cells[i].value == null ? [] : ", to: "", test: "a mouse reads" },
  { name: "a gap has no word", in: CHART, file: "chart.js", from: "key.dataset.none ?? '–', words", to: "'', words", test: "a mouse reads" },
  { name: "a finger does not go along", in: CHART, file: "chart.js", from: "go(el, under(el, e), 'finger'); return;", to: "return;", test: "a finger goes" },
  { name: "a finger that only scrolls counts", in: CHART, file: "chart.js", from: "(v.down.goes ||= Math.abs(e.clientX - v.down.x) > SLIDE)", to: "true", test: "a finger goes" },
  { name: "a finger that went away still counts", in: CHART, file: "chart.js", from: "if (el) viewOf(el).down = null;", to: "", test: "a finger goes" },
  { name: "the page cannot be scrolled", in: CHART, file: "chart.css", from: "touch-action: pan-y;", to: "touch-action: none;", test: "a finger goes" },
  { name: "the app cannot keep the hand", in: CHART, file: "chart.js", from: "{ hand.value = v.data.rows.indexOf(v.row); read(el); return false; }", to: "{ }", test: "the app hears it" },
  { name: "show() is sent", in: CHART, file: "chart.js", from: "if (n >= 0) { stay", to: "if (n >= 0) { send(el, { at: n + 1 }); stay", test: "the app hears it" },
  { name: "show() knows no name", in: CHART, file: "chart.js", from: "r.el === row || r.name === row", to: "r.el === row", test: "the app hears it" },
  { name: "show() knows no tr", in: CHART, file: "chart.js", from: "r.el === row || r.name === row", to: "r.name === row", test: "the app hears it" },
  { name: "controlled draws nothing", in: CHART, file: "chart.js", from: "if (isControlled(el)) draw(el);", to: "", test: "the app hears it" },
  { name: "nothing is turned round", in: CHART, file: "chart.js", from: "{ rtl } = v, text = (name, words, more)", to: "rtl = false, text = (name, words, more)", test: "from right to left it is" },
  { name: "the words under it are not turned round", in: CHART, file: "chart.js", from: "rtl ? wide - left - widths[i] : left", to: "left", test: "from right to left" },
  { name: "all words of the axis stand", in: CHART, file: "chart.js", from: "if (i % every) return day.remove();", to: "", test: "the words of the axes" },
  { name: "the short name is not read", in: CHART, file: "scale.js", from: "head.getAttribute('abbr') || ", to: "", test: "the words of the axes" },
  { name: "the names never stand at the ends", in: CHART, file: "chart.js", from: "wide >= BESIDE && lines", to: "false && lines", test: "the words of the axes" },
  { name: "the names stand on each other", in: CHART, file: "chart.js", from: "moved = apart(heights, tall, foot + tall / 2)", to: "moved = heights", test: "the words of the axes" },
  { name: "no line leads to a name that moved", in: CHART, file: "chart.js", from: "> 3) svg.append", to: "> 9999) svg.append", test: "the words of the axes" },
  { name: "another width is not seen", in: CHART, file: "chart.js", from: "v.near = true; sizes.observe(plot);", to: "v.near = true;", test: "the words of the axes" },
  { name: "larger letters are not seen", in: CHART, file: "chart.js", from: " sizes.observe(named(el, 'tick'));", to: "", test: "larger letters" },
  { name: "larger letters change nothing", in: CHART, file: "chart.js", from: " && letterOf(el) === v.letter", to: "", test: "larger letters" },
  { name: "all points are alike", in: CHART, file: "chart.js", from: "d: FORMS[i % FORMS.length], transform", to: "d: FORMS[0], transform", test: "the lines differ" },
  { name: "the main one is under the others", in: CHART, file: "chart.js", from: ".sort((a, b) => lines[a].main - lines[b].main)", to: "", test: "the lines differ" },
  { name: "the main one is always the first", in: CHART, file: "scale.js", from: "h.dataset.kind === 'main'", to: "false", test: "the lines differ" },
  { name: "a fifth looks as the first", in: CHART, file: "scale.js", from: "all.slice(0, most)", to: "all", test: "the lines differ" },
  { name: "no numbers and no word", in: CHART, file: "chart.js", from: "hideIt(named(el, 'none'), !bare ||", to: "hideIt(named(el, 'none'), true ||", test: "with no number at all" },
  { name: "no numbers, also on their way", in: CHART, file: "chart.js", from: " || ['work', 'failed'].includes(el.dataset.is)", to: "", test: "with no number at all" },
  { name: "an empty picture stands there", in: CHART, file: "chart.js", from: "hideIt(stage, empty);", to: "hideIt(stage, false);", test: "with no number at all" },
  { name: "nothing is said", in: CHART, file: "chart.js", from: "  say(el, WAIT);\n", to: "", test: "new numbers on their way" },
  { name: "it is said at once", in: CHART, file: "chart.js", from: "say(el, WAIT)", to: "say(el, 0)", test: "new numbers on their way" },
  { name: "the table stays open", in: CHART, file: "chart.js", from: "numbers.open = numbers.hasAttribute('data-open')", to: "void 0", test: "with no script" },
  { name: "the table is closed again each time", in: CHART, file: "chart.js", from: "v.first = false; if (numbers)", to: "if (numbers)", test: "with no script" },
  { name: "data-open is not read", in: CHART, file: "chart.js", from: "numbers.open = numbers.hasAttribute('data-open')", to: "numbers.open = false", test: "with no script" },
  { name: "no key reaches the rest of the table", in: CHART, file: "chart.js", from: "if (!box.hasAttribute('tabindex')) box.tabIndex = 0;", to: "", test: "a long table" },
  { name: "each table is a stop", in: CHART, file: "chart.js", from: "if (box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1)", to: "if (true)", test: "a long table" },
  { name: "on paper a part of the table", in: CHART, file: "chart.css", from: "{ max-height: none; overflow: visible; }", to: "{ }", test: "a long table" },
  { name: "on paper no table", in: CHART, file: "chart.css", from: "::details-content { display: block; content-visibility: visible; height: auto; }", to: "::details-content { }", test: "a long table" },
  { name: "the picture is read aloud", in: CHART, file: "chart.js", from: "'data-el': 'frame', 'aria-hidden': 'true'", to: "'data-el': 'frame'", test: "what a screen reader" },
  { name: "the main one is cut away", in: CHART, file: "scale.js", from: "i === main ? loud : i", to: "i", test: "the lines differ" },
  { name: "a wrong language stops the page", in: CHART, file: "scale.js", from: "try { known = Intl.getCanonicalLocales(lang || [])[0]; } catch { known = undefined; }", to: "known = lang || undefined;", test: "a language that" },
  { name: "the language of the page is not seen in a shadow root", in: CHART, file: "chart.js", from: " || document.documentElement.lang", to: "", test: "a language that" },
  { name: "words are no numbers, so there are none", in: CHART, file: "chart.js", from: "empty && !data.rows.some(r => [...r.el.cells].slice(1).some(c => c.textContent.trim()))", to: "empty", test: "numbers that cannot" },
  { name: "the table is closed with no picture", in: CHART, file: "chart.js", from: "numbers.open = v.first = true;", to: "numbers.open = v.first = false;", test: "numbers that cannot" },
  { name: "the table opens again each time", in: CHART, file: "chart.js", from: "words && !v.words && numbers", to: "words && numbers", test: "numbers that cannot" },
  { name: "the first of two rows with one name", in: CHART, file: "chart.js", from: "[r => r.el === v.row?.el && r.name === v.row.name, r => r.name === v.row?.name && r.at === v.row.at, ", to: "[", test: "two rows with one name" },
  { name: "a refused step goes to the first of one name", in: CHART, file: "chart.js", from: "before = rows.indexOf(v.row);", to: "before = rows.findIndex(r => r.name === v.row.name);", test: "two rows with one name" },
  { name: "a long name goes out", in: CHART, file: "chart.js", from: "day.style.maxWidth = `${room}px`", to: "void 0", test: "a long name" },
  { name: "a reset takes the hand to the middle", in: CHART, file: "chart.js", from: "set(hand, 'value', n); ", to: "", test: "a long name" },
  { name: "a press leaves the keys behind", in: CHART, file: "chart.js", from: "named(el, 'hand').focus({ preventScroll: true, focusVisible: false });", to: "", test: "a long name" },
  { name: "a word with no size stops the page", in: CHART, file: "chart.js", from: " || e.offsetWidth", to: "", test: "the style sheet" },
  { name: "a tr that is used again is the same row", in: CHART, file: "chart.js", from: "r => r.el === v.row?.el && r.name === v.row.name, ", to: "r => r.el === v.row?.el, ", test: "uses its rows again" },
  { name: "the app gets a tr that is gone", in: CHART, file: "chart.js", from: "v.letter) { data.rows.forEach((r, i) => { v.data.rows[i].el = r.el; }); ", to: "v.letter) { ", test: "uses its rows again" },
  { name: "a table that changed in a listener is not seen", in: CHART, file: "chart.js", from: "now === rows ? n : rowOf({ row: rows[n] }, now);\n  if (there >= 0) stay(v, hand, now, there);", to: "n;\n  stay(v, hand, rows, n);", test: "a listener" },
  { name: "it measures when nobody is near", in: CHART, file: "chart.js", from: "if (!v.near && !empty &&", to: "if (false && !empty &&", test: "far out of view" },
  { name: "what waited is never drawn", in: CHART, file: "chart.js", from: "if (v.near && v.late && !isControlled(el)) draw(el);", to: "", test: "far out of view" },
  { name: "new numbers wait too", in: CHART, file: "chart.js", from: " && told === v.told) {", to: ") {", test: "far out of view" },
  { name: "each word of the scale is measured by itself", in: CHART, file: "chart.js", from: "const [w, h] = tickSizes[i], at", to: "const [w, h] = size(ticks[i]), at", test: "other letters" },
  { name: "the same, for lying bars", in: CHART, file: "chart.js", from: "[w] = tickSizes[i], left", to: "[w] = size(ticks[i]), left", test: "other letters" },
  { name: "the scale is made for the wrong height", in: CHART, file: "chart.js", from: "if (stepsOf(foot - top) !== axis.many)", to: "if (false)", test: "the first guess" },
  { name: "each mark goes into the page by itself", in: CHART, file: "chart.js", from: "layer = lay(el, ...days,", to: "layer = lay(el, svg, ...days,", test: "other letters" },
  { name: "the key is made again for other letters", in: CHART, file: "chart.js", from: "v.key !== key || v.keyed !== keyed", to: "true", test: "other letters" },
  { name: "the key stays when the names are others", in: CHART, file: "chart.js", from: "v.key !== key || v.keyed !== keyed", to: "v.key !== key", test: "the key is made again when" },
  { name: "a wide picture is cut on paper", in: CHART, file: "chart.css", from: "{ contain: none; }", to: "{ }", test: "on paper the plot" },
  { name: "a closed table is laid out", in: CHART, file: "chart.js", from: "box.closest('details:not([open])') || ", to: "", test: "a table that is closed" },
  { name: "a table that opens is not asked", in: CHART, file: "chart.js", from: "'numbers' && partOf(e, PART); if (el) reach(el);", to: "'numbers' && partOf(e, PART);", test: "a table that is closed" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `43.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 6 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
