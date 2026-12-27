#!/usr/bin/env node
// Planted faults in the dialog and in the panel beside the page: each must make a test of ui/tests/lib-dialog.spec.ts or lib-side-panel.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-7.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it; `of`: its file, when it is not lib-dialog. */
export const FAULTS = [
  { name: "the browser alone gives the focus back", file: "sheet.js", from: "back(el, root);\n      },", to: "0;\n      },", test: "the opener went away" },
  { name: "with no opener the focus is lost, and not in the box under it", file: "sheet.js", from: ".some(takes)) all(root", to: ".some(takes)) if (false) all(root", test: "the opener went away" },
  { name: "an opener that is drawn again is not found", file: "sheet.js", from: "return was && !was.isConnected ? was.id && root.getElementById(was.id) || null : was ?? null;", to: "return was ?? null;", test: "the opener went away" },
  { name: "Tab goes out of the box on top", file: "sheet.js", from: "(e.shiftKey ? stops.at(-1) : stops[0])?.focus();", to: "0;", test: "the one on top holds" },
  { name: "the app is not asked before it opens", file: "sheet.js", from: "else if (may(el, tells ?", to: "else if (true || may(el, tells ?", test: "the app says no" },
  { name: "the app is not asked before a button closes it", file: "sheet.js", from: "if (may(el, { open: false })) close(el, value);", to: "close(el, value);", test: "the app says no" },
  { name: "the app is not asked before Escape closes it", file: "sheet.js", from: "!may(e.target, { open: false })) e.preventDefault();", to: "false) e.preventDefault();", test: "the app says no" },
  { name: "what the button said is lost", file: "sheet.js", from: "leave(own, button.value);", to: "leave(own);", test: "the app says no" },
  { name: "a tap beside a form closes it in an old browser", file: "sheet.js", from: " && (!tells || e.target.getAttribute('closedby') === 'any')", to: "", test: "a click beside it" },
  { name: "the dialog has no name", file: "sheet.js", from: "set(el, 'aria-labelledby', idOf(head, root));", to: "0;", test: "axe finds nothing" },
  { name: "a click beside it loses what was typed", file: "dialog.js", from: "isQuestion(el) || el.querySelector(TYPED) ? 'closerequest' : 'any'", to: "isQuestion(el) ? 'closerequest' : 'any'", test: "a click beside it" },
  { name: "a click beside it answers a question", file: "dialog.js", from: "isQuestion(el) || el.querySelector(TYPED)", to: "el.querySelector(TYPED)", test: "a click beside it" },
  { name: "what the app wrote is written over", file: "dialog.js", from: "if (!el.hasAttribute('closedby')) ours.add(el);", to: "ours.add(el);", test: "a click beside it" },
  { name: "a long text cannot be read by key", file: "dialog.js", from: "if (more && !body.hasAttribute('tabindex'))", to: "if (false)", test: "a body that scrolls" },
  { name: "a short text stays a stop", file: "dialog.js", from: "else if (!more && stops.delete(body))", to: "else if (false)", test: "a body that scrolls" },
  { name: "a new size of the body is not heard", file: "dialog.js", from: "sizes.observe(body);", to: "", test: "a body that scrolls" },
  { name: "the focus is on the act of a question", file: "dialog.js", from: "if (isQuestion(el)) return keeps.find(x => foot?.contains(x)) ?? keeps[0] ?? can[0];", to: "", test: "where the focus goes first" },
  { name: "what the app says is not heard", file: "dialog.js", from: "if (auto) return auto;", to: "", test: "where the focus goes first" },
  { name: "a field under long words takes the focus", file: "dialog.js", from: "if (inner && inner.getBoundingClientRect().bottom <= low + 1) return inner;", to: "if (inner) return inner;", test: "where the focus goes first" },
  { name: "the cross takes the focus, and not the button at the foot", file: "dialog.js", from: "?? can.find(x => foot?.contains(x)) ??", to: "??", test: "where the focus goes first" },
  { name: "a question does not say its text", file: "dialog.js", from: "if (isQuestion(el)) give(el, 'aria-describedby', idOf(body, root));", to: "", test: "axe finds nothing" },
  { name: "your own code gives no opener", file: "sheet.js", from: "opener.focus({ preventScroll: true });", to: "0;", test: "the app says no" },
  { name: "it is wider than a phone", file: "dialog.css", from: "width: min(var(--wide), 100vw - 2 * var(--dialog-air));", to: "width: var(--wide);", test: "at 390 by 844" },
  { name: "the foot goes out of view", file: "dialog.css", from: "min-height: 0; overflow: auto; overscroll-behavior: contain; }", to: "overflow: visible; }", test: "a body that scrolls" },
  { name: "in a low window the end cannot be reached", file: "dialog.css", from: "{ [data-part=\"dialog\"] { overflow: auto; }", to: "{ [data-part=\"dialog\"] { overflow: clip; }", test: "at 320 by 256" },
  { name: "the page behind it scrolls", file: "dialog.css", from: ":where(html:has([data-part=\"dialog\"]:modal)) { overflow: hidden; }", to: "", test: "at 1024 by 600" },
  { name: "a reset of the look puts it in the corner", file: "dialog.css", from: "inset: 0; margin: auto;", to: "inset: 0 auto auto 0; margin: 0;", test: "at 1440 by 900" },
  { name: "it lies over the page where there is room", file: "side-panel.js", from: "if (isSide(el)) el.show(); else el.showModal();", to: "el.showModal();", test: "the page stays in use", of: "lib-side-panel" },
  { name: "a click in the page closes it", file: "side-panel.js", from: "isSide(el) ? 'none' : 'any'", to: "'any'", test: "the page stays in use", of: "lib-side-panel" },
  { name: "Escape does nothing beside the page", file: "side-panel.js", from: "e.preventDefault();\n      kind.leave(el);", to: "", test: "a dialog over it", of: "lib-side-panel" },
  { name: "Escape closes it while a box over it is open", file: "side-panel.js", from: "|| isModal(el) || e.target.closest('dialog, [popover]') !== el)", to: "|| isModal(el))", test: "a native box in it", of: "lib-side-panel" },
  { name: "the focus stays at the row", file: "side-panel.js", from: "(stopsIn(el).find(x => x.hasAttribute('autofocus')) ?? head ?? stopsIn(el)[0])?.focus({ preventScroll: true });", to: "", test: "another row takes it over", of: "lib-side-panel" },
  { name: "it goes back to the first row", file: "side-panel.js", from: "if (held) back(el, root);", to: "", test: "another row takes it over", of: "lib-side-panel" },
  { name: "it takes the focus out of the page", file: "side-panel.js", from: "if (held) back(el, root);", to: "back(el, root);", test: "another row takes it over", of: "lib-side-panel" },
  { name: "each row says that it is open", file: "side-panel.js", from: "el.open && opener === at", to: "el.open", test: "another row takes it over", of: "lib-side-panel" },
  { name: "the same row does not close it", file: "side-panel.js", from: "if (send(el, { open: false })) hide(el);", to: "0;", test: "another row takes it over", of: "lib-side-panel" },
  { name: "the app does not hear of another row", file: "side-panel.js", from: "else if (send(el, { open: true, item: opener })) show(el, opener);", to: "else show(el, opener);", test: "another row takes it over", of: "lib-side-panel" },
  { name: "a window that gets narrower squeezes it", file: "side-panel.js", from: "&& isModal(one) === isSide(one)) turn(one, root);", to: "&& false) turn(one, root);", test: "over the page it holds", of: "lib-side-panel" },
  { name: "a new place says that it was closed", file: "side-panel.js", from: "if (left) { quiet.set(el, left - 1); e.stopImmediatePropagation(); return; }", to: "if (left) quiet.set(el, left - 1);", test: "over the page it holds", of: "lib-side-panel" },
  { name: "a new place loses the focus", file: "side-panel.js", from: "at.focus({ preventScroll: true }); else enter(el);", to: "; else enter(el);", test: "over the page it holds", of: "lib-side-panel" },
  { name: "the focus stays in the page that waits", file: "side-panel.js", from: "else enter(el);\n}\n/** Open it", to: "\n}\n/** Open it", test: "with no data-side", of: "lib-side-panel" },
  { name: "a new place forgets the row", file: "side-panel.js", from: "(el.contains(at) ? openerOf(el, root) : at)?.focus?.({ preventScroll: true });", to: "", test: "another row took it over", of: "lib-side-panel" },
  { name: "open in the markup, it stands beside a page with no room", file: "side-panel.js", from: "if (el.open && isModal(el) === isSide(el)) turn(el, root);", to: "", test: "with no data-side", of: "lib-side-panel" },
  { name: "a row that is drawn again does not say that it is open", file: "side-panel.js", from: "if (!isControlled(one)) tell(one, root); }", to: "0; }", test: "another row takes it over", of: "lib-side-panel" },
  { name: "controlled, and the library writes on the rows", file: "side-panel.js", from: "for (const one of all(root, PANEL)) if (!isControlled(one)) tell", to: "for (const one of all(root, PANEL)) tell", test: "data-controlled", of: "lib-side-panel" },
  { name: "it goes away with the page", file: "side-panel.css", from: "position: sticky;", to: "position: relative;", test: "the page stays in use", of: "lib-side-panel" },
  { name: "the page does not get narrower", file: "side-panel.css", from: "flex: 1 1 0; min-width: 0;", to: "flex: none; width: 100%;", test: "the page stays in use", of: "lib-side-panel" },
  { name: "over the page it stands where a line begins", file: "side-panel.css", from: "inset-inline: auto 0;", to: "inset-inline: 0 auto;", test: "in a frame with a height", of: "lib-side-panel" },
  { name: "the bar at the top covers it", file: "side-panel.css", from: "inset: var(--side-panel-top, 0px) auto auto;", to: "inset: 0 auto auto;", test: "in a frame with a height", of: "lib-side-panel" },
  { name: "its foot goes out of the frame", file: "side-panel.css", from: "min-height: 0; overflow: auto;", to: "overflow: visible;", test: "in a frame with a height", of: "lib-side-panel" },
  { name: "in a low window its end cannot be reached", file: "side-panel.css", from: "{ [data-part=\"side-panel\"] { overflow: auto; }", to: "{ [data-part=\"side-panel\"] { overflow: clip; }", test: "in a frame with a height", of: "lib-side-panel" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.of ?? 'lib-dialog', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `7.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
