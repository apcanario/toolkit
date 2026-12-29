#!/usr/bin/env node
// Planted faults in stage, and in the zoom that it shares: each must make a test of ui/tests/lib-stage.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-23/faults-3.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a work is stretched or cut", in: 'lib-stage', file: "stage.js", from: "Math.min(W / wide, H / high)", to: "Math.max(W / wide, H / high)", test: "all of the work lies" },
  { name: "a small work stays small", in: 'lib-stage', file: "stage.js", from: "fit = Math.min(W / wide, H / high)", to: "fit = Math.min(1, W / wide, H / high)", test: "all of the work lies" },
  { name: "the place is higher than its frame", in: 'lib-stage', file: "stage.css", from: "height: calc(var(--stage-high, var(--stage-own)) - 2 * var(--stage-room, 10px));", to: "", test: "all of the work lies" },
  { name: "left is right", in: 'lib-stage', file: "stage.js", from: "left: by(.25, 0)", to: "left: by(-.25, 0)", test: "by single presses" },
  { name: "it goes past its edge", in: 'lib-stage', file: "zoom.js", from: "v.x = between(-farX, v.x, farX);", to: "", test: "by single presses" },
  { name: "a button at its end is not off", in: 'lib-stage', file: "stage.js", from: "if (button) set(button, 'aria-disabled', off);", to: "if (button) set(button, 'aria-disabled', false);", test: "by single presses" },
  { name: "a key takes the scroll of the page at the end", in: 'lib-stage', file: "stage.js", from: "way ? goes(el, way[0], way[1]) && way[2]", to: "way ? way[2]", test: "all by key" },
  { name: "the keys with Ctrl are taken from the browser", in: 'lib-stage', file: "stage.js", from: "e.ctrlKey || e.metaKey || e.altKey || !(", to: "e.altKey || !(", test: "all by key" },
  { name: "the keys work in the place alone", in: 'lib-stage', file: "stage.js", from: " || e.target.closest('button')))", to: " ))", test: "all by key" },
  { name: "its width begins in the middle", in: 'lib-stage', file: "stage.js", from: "top ? v.high * v.zoom : 0", to: "0", test: "its width" },
  { name: "its width is lost with the window", in: 'lib-stage', file: "stage.js", from: "if (v.full) zoomed(v, widest(v, view));", to: "", test: "its width" },
  { name: "another size counts as its width", in: 'lib-stage', file: "stage.js", from: "const v = viewOf(el); v.full = false; if (zoomed", to: "const v = viewOf(el); if (zoomed", test: "its width" },
  { name: "two clicks do nothing", in: 'lib-stage', file: "zoom.js", from: "last = at && !is ? { ...at, time } : null;", to: "last = null;", test: "by mouse" },
  { name: "it is held for ever", in: 'lib-stage', file: "stage.js", from: "gone: () => view.removeAttribute('data-held'),", to: "", test: "by mouse" },
  { name: "the words of the size never come", in: 'lib-stage', file: "stage.js", from: "thing.removeAttribute('data-nears'); draw(el);", to: "thing.removeAttribute('data-nears');", test: "by mouse" },
  { name: "it stays a blown up sheet", in: 'lib-stage', file: "stage.js", from: "thing.removeAttribute('data-nears'); draw(el);", to: "draw(el);", test: "by mouse" },
  { name: "it comes nearer in the middle alone", in: 'lib-stage', file: "zoom.js", from: "v.x = x - (x - v.x) * by;", to: "v.x *= by;", test: "by mouse" },
  { name: "the wheel never moves the work", in: 'lib-stage', file: "stage.js", from: "if (own) { e.preventDefault(); move(el, x, y); }", to: "", test: "the wheel alone" },
  { name: "the wheel holds the page at the end of the work", in: 'lib-stage', file: "stage.js", from: "own = e.timeStamp - scrolled > REST && goes(el, x, y);", to: "own = e.timeStamp - scrolled > REST;", test: "the wheel alone" },
  { name: "a turn that began on the page is taken", in: 'lib-stage', file: "stage.js", from: "own = e.timeStamp - scrolled > REST && ", to: "own = ", test: "the wheel alone" },
  { name: "a finger holds the page over a whole work", in: 'lib-stage', file: "stage.js", from: "mine ??= !!came && goes(el, one.clientX - came.clientX, one.clientY - came.clientY);", to: "mine ??= true;", test: "by finger" },
  { name: "a finger never moves the work", in: 'lib-stage', file: "stage.js", from: "mine ??= !!came && goes(el, one.clientX - came.clientX, one.clientY - came.clientY);", to: "mine ??= false;", test: "by finger" },
  { name: "the page scrolls and the work moves", in: 'lib-stage', file: "stage.js", from: "if (mine && e.cancelable) e.preventDefault();", to: "", test: "by finger" },
  { name: "two fingers do not come nearer", in: 'lib-stage', file: "zoom.js", from: "to(next.far / two.far", to: "to(1", test: "by finger" },
  { name: "one finger is no way out for the browser", in: 'lib-stage', file: "stage.css", from: "touch-action: pan-x pan-y;", to: "touch-action: none;", test: "by finger" },
  { name: "the app hears nothing", in: 'lib-stage', file: "stage.js", from: "send(el, placeOf(el));", to: "", test: "the app hears" },
  { name: "the app hears its own place()", in: 'lib-stage', file: "stage.js", from: "draw(el); quiet(el); }", to: "draw(el); }", test: "the app hears" },
  { name: "the app hears each step", in: 'lib-stage', file: "stage.js", from: "}, REST);\n}\n\n/** The work", to: "}, 0);\n}\n\n/** The work", test: "the app hears" },
  { name: "the middle is lost when the room changes", in: 'lib-stage', file: "stage.js", from: "if (was) { v.x *= wide * fit / was; v.y *= high * fit / v.high; }", to: "if (was) { v.x = 0; v.y = 0; }", test: "the app hears" },
  { name: "another work keeps the size of the old one", in: 'lib-stage', file: "stage.js", from: "sizes.observe(work); // a picture", to: "0; // a picture", test: "the app hears" },
  { name: "the size of a part in the work is written", in: 'lib-stage', file: "stage.js", from: "el.querySelector(`:scope > [data-el=\"foot\"] [data-el=\"${name}\"]`)", to: "el.querySelector(`[data-el=\"${name}\"]`)", test: "keeps its names" },
  { name: "the work loses its own layout", in: 'lib-stage', file: "stage.css", from: ":is(img, svg, canvas, picture) { display: block; }", to: "* { display: block; }", test: "its own layout" },
  { name: "the lines are there when all is in view", in: 'lib-stage', file: "stage.js", from: "seen.toggleAttribute('data-across', farX > .5);", to: "seen.toggleAttribute('data-across', true);", test: "the two lines" },
  { name: "the lines stand at the wrong end", in: 'lib-stage', file: "stage.js", from: "(farY - v.y) / (v.high * v.zoom)", to: "(farY + v.y) / (v.high * v.zoom)", test: "the two lines" },
  { name: "each word hears of a hand on the place", in: 'lib-stage', file: "stage.css", from: "[data-el=\"seen\"] + [data-el=\"view\"] {", to: "[data-el=\"view\"]:is([data-part=\"stage\"]:has(> [data-el=\"seen\"]) > *) {", test: "6,000 words" },
  { name: "each word hears of a glide", in: 'lib-stage', file: "stage.css", from: "/* the work is of the app", to: "[data-part=\"stage\"]:has(> [data-held]) * { cursor: grabbing; } /* the work is of the app", test: "6,000 words" },
  { name: "the closed hand goes down to each word", in: 'lib-stage', file: "stage.css", from: " cursor: default; }", to: " }", test: "6,000 words" },
  { name: "the names of the zoom go down to each word", in: 'lib-stage', file: "stage.js", from: "v.wide, v.high, [])", to: "v.wide, v.high, [work])", test: "6,000 words" },
  { name: "the browser scrolls the place away", in: 'lib-stage', file: "stage.js", from: "if (scrollLeft || scrollTop) {", to: "if (false) {", test: "the browser scrolls" },
  { name: "a link with the focus is not seen", in: 'lib-stage', file: "stage.js", from: "v.x -= scrollLeft; v.y -= scrollTop;", to: "", test: "the browser scrolls" },
  { name: "a margin goes out of the work", in: 'lib-stage', file: "stage.css", from: "display: grid; place-items: start; width: max-content;", to: "width: max-content;", test: "the browser scrolls" },
  { name: "the app hears of a place that waited", in: 'lib-stage', file: "stage.js", from: "|| !was || put)", to: "|| !was)", test: "that is not seen" },
  { name: "place() glides", in: 'lib-stage', file: "stage.js", from: "v.full = false; glide(el, false);", to: "v.full = false;", test: "that is not seen" },
  { name: "each box that scrolls holds the wheel", in: 'lib-stage', file: "stage.js", from: "if (e.target === document) scrolled", to: "scrolled", test: "that is not seen" },
  { name: "no script, and the work is cut", in: 'lib-stage', file: "stage.css", from: "overflow: auto; }", to: "overflow: hidden; }", test: "with no script" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `233.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
