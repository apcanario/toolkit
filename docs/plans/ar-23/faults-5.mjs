#!/usr/bin/env node
// Planted faults in page strip and in signature: each must make a test of ui/tests/lib-page-strip.spec.ts or lib-signature.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-23/faults-5.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const strip = (name, from, to, test, file = 'page-strip.js') => ({ name, in: 'lib-page-strip', file, from, to, test }), sign = (name, from, to, test, file = 'signature.js') => ({ name, in: 'lib-signature', file, from, to, test });
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  strip('later is one too far', 'before(last + 1 + by)', 'before(last + 2 + by)', 'by single presses'),
  strip('a place that is typed is one off', 'Math.round(n) - 1', 'Math.round(n)', 'by single presses'),
  strip('the way back does nothing to the turns', 'turnTo(page, next.turned.get(value) ?? 0);', 'if (next.turned.get(value)) turnTo(page, next.turned.get(value));', 'by single presses'),
  strip('undo is a step of its own', "what === 'undo' ? w.undo.pop() : null", "null", 'by single presses'),
  strip('a move is not said', "values.length, { from, at: to + 1, end: to + values.length })", "0 / 0, {})", 'by single presses'),
  strip('the old words stay when one ticks', 'w.count = ticks.length; w.said = null;', 'w.count = ticks.length;', 'ticks: a press'),
  strip('the numbers stay', 'number.textContent = i + 1;', '', 'the numbers and the names'),
  strip('the name of the tick stays', "if (name) set(tickOf(page), 'aria-label', name);", '', 'the numbers and the names'),
  strip('later is on at the end', 'whole && first + ticks.length === total', 'false', 'the numbers and the names'),
  strip('two that do not stand together count as at the front', 'pages.indexOf(ticks.at(-1)) - first === ticks.length - 1', 'true', 'the numbers and the names'),
  strip('what goes together keeps no order', 'filter(page => isFree(page) && tickOf(page).checked).map(valueOf)', 'filter(page => isFree(page) && tickOf(page).checked).map(valueOf).reverse()', 'what is ticked goes together'),
  strip('a deleted page stays ticked', 'if (gone && tickOf(page)) tickOf(page).checked = false;', '', 'what is ticked goes together'),
  strip('Shift is not heard', 'w.shift ||= e.shiftKey;', '', 'ticks: a press'),
  strip('Shift stays for the next press', 'w.shift = false; w.last', 'w.last', 'ticks: a press'),
  strip('all never takes the ticks away', '!pages.every(page => tickOf(page).checked)', 'true', 'ticks: a press'),
  strip('down goes one page on', 'ArrowDown: () => across(pages)', 'ArrowDown: () => 1', 'by key'),
  strip('a page that is not ticked brings those that are', 'isFree(page) && tickOf(page).checked ? ticked(el) : [valueOf(page)]', 'ticked(el).length ? ticked(el) : [valueOf(page)]', 'by key'),
  strip('the focus is lost with a move by key', 'if (!isControlled(el)) focusOn(el, page);', 'if (!isControlled(el)) document.activeElement.blur();', 'by key'),
  strip('the focus is lost with a delete', 'if (rest) focusOn(el, rest); else', 'if (rest) document.activeElement.blur(); else', 'by key'),
  strip('R and Shift with it turn the same way', 'e.shiftKey ? -90 : 90', '90', 'by key'),
  strip('Escape keeps the ticks', "e.preventDefault(); pick(el, pages, false); }", "e.preventDefault(); }", 'by key'),
  strip('nobody says that no page is left', 'none.hidden = total > 0;', '', 'by key'),
  strip('each page is a stop', 'page === stop ? 0 : -1', '0', 'one stop of the Tab key'),
  strip('the stop is always the first page', "w.stop = valueOf(page); w.at = pagesOf(el).indexOf(page); draw(el);\n    },", 'draw(el);\n    },', 'one stop of the Tab key'),
  strip('a page goes behind the one under the pointer', 'at.x < b.x + b.w / 2 : at.x > b.x + b.w / 2', 'at.x < b.x + b.w / 2 : at.x > b.x + b.w', 'by mouse'),
  strip('no line says where', "if (drag.mark && drag.mark.dataset.drop !== side) drag.mark.setAttribute('data-drop', side);", '', 'by mouse'),
  strip('the end of a drag is a press', "over = null; skip = true;", 'over = null;', 'by mouse'),
  strip('the marks of the hand stay', 'one.page.removeAttribute(name);', '0;', 'by mouse'),
  strip('the page is not under the pointer', 'page.style.translate = ', 'page.dataset.x = ', 'by mouse'),
  strip('Escape does not end a drag', "if (drag?.on && key === 'Escape') { e.preventDefault(); return end(false); }", '', 'by mouse'),
  strip('at its own place a line is there', "drag.mark = drag.at === null ? null : mark.page;", 'drag.mark = mark.page;', 'by mouse'),
  strip('the page does not scroll at the edge', 'if (by) box.scrollTop += by * PACE;', '', 'near the edge'),
  strip('the line stays where it was when the page scrolls', 'drag.was = box.scrollTop; follow();', 'drag.was = box.scrollTop;', 'near the edge'),
  strip('a finger takes a page anywhere', " || e.pointerType !== 'mouse' && !e.target.closest(GRIP)", '', 'by finger'),
  strip('the grip scrolls the page', 'touch-action: none;', '', 'by finger', 'page-strip.css'),
  strip('a turn spins back', '(((to - from) % 360) + 540) % 360 - 180', '(to - from)', 'a turn goes on'),
  strip('a no of the app is not heard', '  if (!go) return false;\n', '', 'an app that says no'),
  strip('a write that fails stays', 'Promise.resolve(detail.until).then(kept => { if (kept === false) refuse(); }, refuse);', 'Promise.resolve(detail.until).catch(() => {});', 'an app that says no'),
  strip('what failed can be taken back', 'w.undo = w.undo.filter(other => other !== one); tickAgain();', 'tickAgain();', 'an app that says no'),
  strip('a no to the way back takes the way back', 'one.undone = false; w.undo.push(one); }', '}', 'a no that comes late'),
  strip('a late no takes back a move that came after it', 'for (const value of step.values) if (moving.has(value)) later.add(value);', '', 'two steps on one page'),
  strip('a later step remembers the place that was refused', 'step.was = placed(step.was, values.filter(value => !later.has(value)), one.was);', '', 'two steps on one page'),
  strip('a refused step is taken back two times', "!el.isConnected || one.undone !== !!back", '!el.isConnected', 'two steps on one page'),
  strip('a page that is off has the stop', 'const free = pages.filter(isFree)', 'const free = pages', 'a page that nobody can tick'),
  strip('the arrows go to a page that is off', 'while (pages[to] && !isFree(pages[to])) to += on;', '', 'a page that nobody can tick'),
  strip('the place keeps its number', "place.value = '';", '', 'in a form'),
  strip('a page that is back has lost its tick', 'if (back) tickAgain(); else', 'if (!back)', 'in a form'),
  strip('the way back of an app is off', '...!isControlled(el) && { undo: !w.undo.length }', 'undo: !w.undo.length', 'draws the state itself'),
  strip('the focus is lost when the app draws', 'if (page) focusOn(here, page);', '', 'draws the state itself'),
  sign('two in one page share a choice', 'own(el);', '', 'two in one page'),
  sign('a path that is none counts', "/^M[\\d.]+ [\\d.]+[MLQ\\d .-]*$/.test(path ?? '') ? path : ''", "path ?? ''", 'two in one page'),
  sign('a stroke comes back after clear', 'leave(el); // a stroke that', '// a stroke that', 'two in one page'),
  strip('the way back stays for other pages', 'w.known = known; w.undo = [];', 'w.known = known;', 'takes the deleted pages out'),
  strip('drawn again, the focus is lost', 'if (page) tickOf(page).focus({ preventScroll: true }); }\n  },', '}\n  },', 'takes the deleted pages out'),
  strip('the library writes where the app draws', 'if (isControlled(el)) { // the app draws it', 'if (false) { // the app draws it', 'draws the state itself'),
  strip('from right to left the arrows are wrong', "=== 'rtl' ? -1 : 1;\n  return { ArrowRight", "=== 'rtl' ? 1 : 1;\n  return { ArrowRight", 'from right to left'),
  strip('from right to left the drag is wrong', 'rtl ? at.x < b.x + b.w / 2', 'rtl ? at.x > b.x + b.w / 2', 'from right to left'),
  strip('all pages leave the page for one that moves', '!at.matches(PAGE) || moving.has(valueOf(at))', '!at.matches(PAGE)', '200 pages'),
  strip('the tools scroll away', 'position: sticky;', '', '200 pages', 'page-strip.css'),
  strip('with no script the tools lie there', 'display: none !important;', '', 'with no script', 'page-strip.css'),
  sign('a second stroke takes the first away', "now: `${d}M${from.join(' ')}`", "now: `M${from.join(' ')}`", 'drawn: each stroke'),
  sign('the last point is lost', "`${now}L${from.join(' ')}`", 'now', 'drawn: each stroke'),
  sign('each stroke is said', 'if (first) say(el);', 'say(el); named(el, "told").textContent += "!";', 'drawn: each stroke'),
  sign('the app hears nothing of a stroke', 'if (first) say(el); tell(el);', 'if (first) say(el);', 'drawn: each stroke'),
  sign('the line has corners', "`Q${px} ${py} ${hand.mid.join(' ')}`", '`L${x} ${y}`', 'drawn: each stroke'),
  sign('the paper has no name', "if (name) set(paper, 'aria-label', name);", '', 'typed, with the keyboard'),
  sign('long words go out of the paper', 'Math.min(SIZE, Math.floor(SIZE * FULL / Math.max(1, pen.measureText(words).width)))', 'SIZE', 'typed, with the keyboard'),
  sign('clear is not said', 'draw(el); say(el); tell(el);\n    },\n    reset', 'draw(el); tell(el);\n    },\n    reset', 'typed, with the keyboard'),
  sign('clear takes both', "if (input) input.value = ''; } else lineOf(el).setAttribute('d', '');", "if (input) input.value = ''; } lineOf(el).setAttribute('d', '');", 'loses neither'),
  sign('one draws while one types', " || wayOf(el) === 'type' || isOut(el)) return;\n      const d", " || isOut(el)) return;\n      const d", 'loses neither'),
  sign('the drawing stands under the words', '[data-el="line"] { visibility: hidden; }', '[data-el="line"] { }', 'loses neither', 'signature.css'),
  sign('the paper moves with the way', 'grid-area: 1 / 1; align-self: start;', 'align-self: start;', 'loses neither', 'signature.css'),
  sign('the ink is that of the page', "strokeStyle: ink, fillStyle: ink", 'strokeStyle: getComputedStyle(el).color, fillStyle: getComputedStyle(el).color', 'the picture of a drawing'),
  sign('the picture is not cut', 'box = [Math.min(...x) - line / 2, Math.min(...y) - line / 2, Math.max(...x) + line / 2, Math.max(...y) + line / 2];', 'box = [0, 0, WIDE, HIGH];', 'the picture of a drawing'),
  sign('no ground', 'if (ground) {', 'if (false) {', 'the picture of a drawing'),
  sign('the letters are cut at the side', '-m.actualBoundingBoxLeft', 'm.actualBoundingBoxLeft + 20', 'the picture of typed words'),
  sign('the page scrolls under a finger that draws', 'touch-action: none;', '', 'by finger', 'signature.css'),
  sign('a finger that is taken away leaves its line', ' : d);\n  draw(el);', ' : now);\n  draw(el);', 'by finger'),
  sign('a reset keeps the drawing', "leave(el); lineOf(el).setAttribute('d', ''); for", 'leave(el); for', 'put() brings one back'),
  sign('one signs where it is off', " || isOut(el)) return;\n      const d", ') return;\n      const d', 'put() brings one back'),
  sign('put() is told to the app', "what is no path of ours is none\n  draw(el);", "what is no path of ours is none\n  draw(el); tell(el);", 'put() brings one back'),
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test.replace(/[()]/g, '\\$&')], { cwd: UI, env: { ...process.env, FAULT: `235.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
