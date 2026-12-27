#!/usr/bin/env node
// Planted faults in the menu at the side and in the way back up: each must make a test of ui/tests/lib-side-nav.spec.ts or lib-breadcrumbs.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-5.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "the media query is not heard", file: "side-nav.js", from: "matchMedia(media).addEventListener('change'", to: "matchMedia(media).addEventListener('none'", test: "right at 1440" },
  { name: "a phone gets the rail", file: "side-nav.js", from: "el.hasAttribute(RAIL) && !el.hasAttribute('popover')", to: "el.hasAttribute(RAIL)", test: "right at 1440" },
  { name: "a closed group says nothing of the current page", file: "side-nav.js", from: "set(head, 'aria-current', 'true');", to: ";", test: "right at 1440" },
  { name: "the mark stays at the head of an open group", file: "side-nav.js", from: "head.removeAttribute('aria-current');", to: ";", test: "right at 1440" },
  { name: "the rail button does not say what it is", file: "side-nav.js", from: "if (button) set(button, 'aria-expanded', !rail);", to: "", test: "right at 1440" },
  { name: "a group in the rail says that it is open", file: "side-nav.js", from: "if (rail) set(head, 'aria-expanded', isOpen(body)); else", to: "", test: "right at 1440" },
  { name: "the box of a group opens under its head", file: "side-nav.js", from: "give(body, 'data-side', 'beside'); ", to: "", test: "right at 1440" },
  { name: "the picture has no name", file: "side-nav.js", from: "set(row, 'aria-labelledby', idOf(words, el.getRootNode()));", to: "", test: "right at 1440" },
  { name: "the menu opens and the focus is not in it", file: "side-nav.js", from: "if (e.newState === 'open' && on && !el.contains(at)) startOf(el)?.focus();", to: "if (false) ;", test: "right at 1440" },
  { name: "the opener does not say that it is open", file: "side-nav.js", from: "if (!isControlled(el)) for (const button of openersOf(el, root)) set(button, 'aria-expanded', open);", to: "", test: "right at 1440" },
  { name: "the title of the box is seen in full too", file: "side-nav.css", from: "[data-part=\"side-nav\"] [data-el=\"body\"]:not([popover]) > [data-el=\"title\"] { display: none !important; }", to: "", test: "right at 1440" },
  { name: "the words stay in the rail", file: "side-nav.js", from: "  names(el, rail);\n", to: "", test: "in the rail the words" },
  { name: "the menu lies at the wrong side", file: "side-nav.css", from: "inset-inline: 0 auto;", to: "left: 0; right: auto;", test: "right at 1440" },
  { name: "the menu is as high as its rows", file: "side-nav.css", from: "inset-block: 0; ", to: "top: 0; bottom: auto; ", test: "right at 1440" },
  { name: "the opener is there with a menu beside it", file: "side-nav.css", from: ", [data-el=\"opener\"][data-away] {", to: " {", test: "right at 1440" },
  { name: "the rail button is there over the page", file: "side-nav.css", from: "[data-part=\"side-nav\"][popover] [data-el=\"rail\"], ", to: "", test: "right at 1440" },
  { name: "a closed group shows its links", file: "side-nav.css", from: ") ~ [data-el=\"body\"]:not([popover]), ", to: ") ~ [data-none], ", test: "right at 1440" },
  { name: "after the rail all groups are closed", file: "side-nav.js", from: "set(head, 'aria-expanded', !!kept.get(head));", to: "set(head, 'aria-expanded', false);", test: "by key: Tab goes" },
  { name: "a trace of the rail stays on the heads", file: "side-nav.js", from: "drop(head, 'popovertarget');", to: "", test: "by key: Tab goes" },
  { name: "the words are a tooltip in full too", file: "side-nav.js", from: "drop(words, 'data-part', 'role', 'popover', 'data-side');", to: "", test: "by key: Tab goes" },
  { name: "the words lie on the box of the group", file: "side-nav.js", from: "[data-el=\"head\"][aria-expanded=\"true\"]`)) e.preventDefault();", to: "[data-el=\"head\"][aria-expanded=\"true\"]`)) ;", test: "in the rail the words" },
  { name: "the words lie on the next row", file: "side-nav.js", from: "give(words, 'data-side', 'beside');", to: "", test: "in the rail the words" },
  { name: "the app cannot refuse the rail", file: "side-nav.js", from: "if (send(el, { rail })) el.toggleAttribute", to: "send(el, { rail }); el.toggleAttribute", test: "the state is kept" },
  { name: "the app cannot refuse a group", file: "side-nav.js", from: "if (send(body, { open }) && !isControlled(el)) {", to: "send(body, { open }); {", test: "the state is kept" },
  { name: "the app cannot refuse the menu", file: "side-nav.js", from: "return e.preventDefault();\n      if (!isControlled", to: "0;\n      if (!isControlled", test: "the state is kept" },
  { name: "a rail that the app writes later does nothing", file: "side-nav.js", from: "attributeFilter: ['aria-current', RAIL]", to: "attributeFilter: ['aria-current']", test: "the state is kept" },
  { name: "the button in it does not close it", file: "side-nav.js", from: "hide(el);\n      // in the rail", to: ";\n      // in the rail", test: "over the page: Escape" },
  { name: "a router leaves the menu open", file: "side-nav.js", from: "else if (e.target.closest('a[href]') &&", to: "else if (e.target.closest('a[href]') && !e.defaultPrevented &&", test: "over the page: Escape" },
  { name: "the menu lies over what has the focus", file: "side-nav.js", from: "el.hidePopover();\n    },", to: ";\n    },", test: "over the page: Escape" },
  { name: "the focus is lost when it leaves the side", file: "side-nav.js", from: ": openers.find(isSeen);", to: ": null;", test: "when the width changes" },
  { name: "the focus stays on a button that is gone", file: "side-nav.js", from: "!held && !openers.includes(at)", to: "!held", test: "when the width changes" },
  { name: "the focus jumps in the menu that comes to the side", file: "side-nav.js", from: "held && isSeen(at) ? at : startOf(el)", to: "startOf(el)", test: "when the width changes" },
  { name: "a new current page is not heard", file: "side-nav.js", from: "attributeFilter: ['aria-current', RAIL]", to: "attributeFilter: [RAIL]", test: "an app that draws" },
  { name: "\"false\" counts as the current page", file: "side-nav.js", from: "'[aria-current]:not([aria-current=\"false\"])'", to: "'[aria-current]'", test: "an app that draws" },
  { name: "a router leaves the box of a group open", file: "side-nav.js", from: "if (box) hide(box); else", to: "if (box) ; else", test: "in the rail a link" },
  { name: "it goes away with the page", file: "side-nav.css", from: "position: sticky;", to: "position: static;", test: "it stays in its place" },
  { name: "it stands under the bar", file: "side-nav.css", from: "top: var(--side-nav-top, 0px);", to: "top: 0;", test: "it stays in its place" },
  { name: "it goes out of the window at its foot", file: "side-nav.css", from: " height: calc(100dvh - var(--side-nav-top, 0px));", to: " height: 100dvh;", test: "it stays in its place" },
  { name: "with no query it lies over the page", file: "side-nav.js", from: "!el.dataset.side || ", to: "!!el.dataset.side && ", test: "with no data-side" },
  { name: "controlled, and the library writes a group", file: "side-nav.js", from: "if (send(body, { open }) && !isControlled(el)) {", to: "if (send(body, { open })) {", test: "with no data-side" },
  { name: "a button that comes later is away", file: "side-nav.js", from: "  opens(el, root) {", to: "  none(el, root) {", test: "a menu, a row" },
  { name: "the style of the app is lost", file: "side-nav.js", from: "...box.getAttribute('style') ? [] : ['style']", to: "'style'", test: "a menu, a row" },
  { name: "the steps in the middle do not fold", file: "breadcrumbs.js", from: "  if (isOver(el)) fold(box, button, true);\n", to: "", test: "right at 1440" },
  { name: "they fold with room for all", file: "breadcrumbs.js", from: "  if (isOver(el)) fold(box, button, true);\n", to: "  fold(box, button, true);\n", test: "right at 1440" },
  { name: "it does not ask for the whole words", file: "breadcrumbs.js", from: "el.toggleAttribute(ASKS, true);", to: "", test: "right at 1440" },
  { name: "the button is there with all steps", file: "breadcrumbs.css", from: "[data-part=\"breadcrumbs\"] [data-away], ", to: "", test: "right at 1440" },
  { name: "a new width is not heard", file: "breadcrumbs.js", from: "sizes.observe(one);", to: "", test: "right at 1440" },
  { name: "a router leaves the box of the steps open", file: "breadcrumbs.js", from: "if (box && !e.ctrlKey", to: "if (box && !e.defaultPrevented && !e.ctrlKey", test: "by key: the button" },
  { name: "the focus is lost with the steps", file: "breadcrumbs.js", from: "if (held && on !== (button === at))", to: "if (false)", test: "when it folds" },
  { name: "a new word closes the open box", file: "breadcrumbs.js", from: "&& widths.get(el) === wide) return;", to: "&& false) return;", test: "when it folds" },
  { name: "the line takes the width of its words", file: "breadcrumbs.css", from: "contain: inline-size;", to: "", test: "folded and still" },
  { name: "the first step is cut too", file: "breadcrumbs.css", from: ":is(:first-child, :has(", to: ":is(:has(", test: "folded and still" },
  { name: "the step over it is cut before the last one", file: "breadcrumbs.css", from: "flex-shrink: 1000; ", to: "", test: "folded and still" },
  { name: "with no script the line stands out", file: "breadcrumbs.css", from: "flex-wrap: wrap;", to: "", test: "with no script" },
  { name: "controlled, and the library folds", file: "breadcrumbs.js", from: "if (isControlled(el) || !el.getClientRects().length) return;", to: "", test: "with no button" },
  { name: "the focus is lost when the menu closes", file: "side-nav.js", from: "e.newState === 'closed' && !on", to: "false", test: "over the page: Escape" },
  { name: "the focus is lost when a group becomes a box", file: "side-nav.js", from: "if (held && !isSeen(at))", to: "if (false)", test: "when it becomes a rail" },
  { name: "the current page goes to nothing", file: "breadcrumbs.css", from: "min-width: 4em;", to: "", test: "folded and still no room, in" },
  { name: "a long first step pushes the others out", file: "breadcrumbs.css", from: "max-width: 40%;", to: "", test: "folded and still no room, in" },
  { name: "the button of the steps is pressed together", file: "breadcrumbs.css", from: ", :has(> [data-el=\"open\"]:not([data-away]))", to: "", test: "folded and still no room, in" },
  { name: "the last step is cut while it asks for room", file: "breadcrumbs.css", from: "[data-asks][data-asks][data-asks]", to: "[data-asks]", test: "at each width" },
  { name: "the box of a group gets its place late", file: "hang.js", from: "if (on) requestAnimationFrame(() => {", to: "if (on) (f => setTimeout(f, 1000))(() => {", test: "right at 1440" },
  { name: "the box of a group gets its place one picture late", file: "hang.js", from: "if (on) requestAnimationFrame(() => {", to: "if (on) (f => requestAnimationFrame(() => requestAnimationFrame(f)))(() => {", test: "in the rail the first picture" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.file.startsWith('breadcrumbs') ? 'lib-breadcrumbs' : 'lib-side-nav', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `5.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
