#!/usr/bin/env node
// Planted faults in the reading parts: each must make a test of ui/tests/lib-learn.spec.ts red.
//   node docs/plans/lib-learn/faults.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: the tests that can see it. */
export const FAULTS = [
  { name: 'a closed drawer stays in the way of the keyboard', file: 'drawer.css', from: 'visibility: hidden; translate: -100% 0;', to: 'translate: -100% 0;', test: 'opens with the focus' },
  { name: 'the focus does not go back to the opener', file: 'drawer.js', from: 'isSeen(opener))?.focus({ preventScroll: true });', to: 'isSeen(opener));', test: 'opens with the focus' },
  { name: 'the drawer does not take the focus', file: 'drawer.js', from: "named(el, 'close')?.focus();", to: '', test: 'opens with the focus' },
  { name: 'the opener does not say that it is open', file: 'drawer.js', from: "set(opener, 'aria-expanded', open);", to: '', test: 'opens with the focus' },
  { name: 'a link leaves the drawer open', file: 'drawer.js', from: "e.target.closest('a[href]')) shut(el);", to: 'false) shut(el);', test: 'opens with the focus' },
  { name: 'two groups stay open', file: 'drawer.js', from: "for (const other of others(group)) set(headOf(other), 'aria-expanded', false);", to: '', test: 'one group at a time' },
  { name: 'the links of a folded group are there', file: 'drawer.css', from: '[data-el="body"] { display: none; }', to: '[data-el="body"] { opacity: 0; }', test: 'one group at a time' },
  { name: 'a wide screen leaves it hidden', file: 'drawer.js', from: "set(el, 'aria-hidden', !open && !isSide(el));", to: "set(el, 'aria-hidden', !open);", test: 'at the side' },
  { name: 'from right to left it comes from the left', file: 'drawer.css', from: 'inset-inline-start: 0; box-sizing', to: 'left: 0; box-sizing', test: 'at the side' },
  { name: 'the page behind the open drawer scrolls', file: 'drawer.css', from: ':where(html:has(> body > [data-part="drawer"][data-open])) { overflow: hidden; }', to: '', test: 'does not scroll' },
  { name: 'all steps are shown', file: 'reader.css', from: '[data-part="reader"][data-count] [data-el="step"]:not([data-on], [data-part="reader"] [data-part] *),', to: '', test: 'one step at a time' },
  { name: 'the progress stands still', file: 'reader.js', from: '(at / count).toFixed(4)', to: '(1 / count).toFixed(4)', test: 'one step at a time' },
  { name: 'the list stays open after a choice', file: 'reader.js', from: "      shut(el);\n      if (move(", to: '      if (move(', test: 'one step at a time' },
  { name: 'the focus is lost with the link that went away', file: 'reader.js', from: "if (move(el, at, 'link')) { follow(el, stepsOf(el)[at - 1]); head(el); }", to: "if (move(el, at, 'link')) head(el);", test: 'the focus is on the heading' },
  { name: 'reveal() leaves a details closed', file: 'reader.js', from: 'round.open = true;', to: '', test: 'reveal' },
  { name: 'paper has one step', file: 'reader.css', from: '@media print {', to: '@media not all {', test: 'on paper' },
  { name: 'the mark stays at the first place', file: 'contents.js', from: '<= line ? i + 1 : at || 1', to: '<= line ? 1 : at || 1', test: 'contents: the mark' },
  { name: 'a refused mark goes along', file: 'contents.js', from: "&& send(el, { at, link: linksOf(el)[at - 1], by: 'scroll' })", to: "&& (send(el, { at, link: linksOf(el)[at - 1], by: 'scroll' }), true)", test: 'contents: the mark' },
  { name: 'both links are there', file: 'continue.js', from: 'if (start) start.hidden = !!place;', to: '', test: 'continue: a place' },
  { name: 'the edge stays when one is at the end', file: 'wide.js', from: 'right = x < rest - 1,', to: 'right = true,', test: 'on which side' },
  { name: 'from right to left the sides are changed', file: 'wide.js', from: "=== 'rtl' ? rest : 0", to: "=== 'rtl' ? 0 : 0", test: 'on which side' },
  { name: 'the keyboard cannot scroll it', file: 'wide.js', from: "set(el, 'tabindex', 0);", to: '', test: 'on which side' },
  { name: 'it opens in the empty margin', file: 'wide.js', from: '(+el.dataset.from || 0) * width', to: '0 * width', test: 'past the empty margin' },
  { name: 'a second tap copies again', file: 'copy.js', from: " || button.dataset.state === 'copied'", to: '', test: 'copy: all of the text' },
  { name: 'a screen reader hears nothing', file: 'copy.js', from: "if (said) said.textContent = words ?? '';", to: '', test: 'copy: all of the text' },
  { name: 'the live region is seen', file: 'copy.css', from: 'width: 1px;', to: 'width: 60px;', test: 'copy: all of the text' },
  { name: 'refused, and nothing is selected', file: 'copy.js', from: 'else getSelection().selectAllChildren(from);', to: '', test: 'the browser refuses' },
  { name: 'it begins in the dark for each person', file: 'theme.js', from: "matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'", to: "'dark'", test: 'theme: it begins' },
  { name: 'the attribute of the looks is not written', file: 'theme.js', from: "el.dataset.attribute ?? 'data-theme'", to: "'data-theme'", test: 'theme: it begins' },
  { name: 'the first opener gets the focus, also when another one was used', file: 'drawer.js', from: '[used.get(el), ...of(', to: '[...of(', test: 'two openers' },
  { name: 'an opener does not close', file: 'drawer.js', from: "!at.dataset.drawer || el.hasAttribute('data-open')", to: '!at.dataset.drawer', test: 'two openers' },
  { name: 'a bar that stays lies over the scrim', file: 'drawer.css', from: 'z-index: 2; inset: 0;', to: 'z-index: 1; inset: 0;', test: 'two openers' },
  { name: 'one Escape closes the dialog and the drawer', file: 'drawer.js', from: "&& !document.querySelector('dialog:modal') && !root.querySelector('dialog:modal')", to: '', test: 'two openers' },
  { name: 'with no script the page is empty', file: 'reader.css', from: '[data-count]', to: '', test: 'with no script' },
  { name: 'the steps of a pager are steps of the text', file: 'reader.js', from: ".filter(step => step.parentElement.closest('[data-part]') === el)", to: '', test: 'a pager in the text' },
  { name: 'the first step is out of view under what stands over it', file: 'reader.js', from: ': innerHeight)) (named', to: ': 1e9)) (named', test: 'a pager in the text' },
  { name: 'the focus goes to the heading of the step before', file: 'reader.js', from: 'shut(el); follow(el, step); }', to: 'shut(el); follow(el, stepsOf(el)[+el.dataset.at - 1]); }', test: 'in the whole text' },
  { name: 'the button of the whole loses the focus', file: 'reader.js', from: "if (!hand && lost(el)) named(el, 'menu')", to: "if (false) named(el, 'menu')", test: 'in the whole text' },
  { name: 'a text that comes later is not followed', file: 'contents.js', from: '{ capture: true, passive: true }', to: '{ passive: true }', test: 'comes later' },
  { name: 'a place with an accent is not found', file: 'contents.js', from: '?? root.getElementById(decodeURIComponent(name))', to: '', test: 'comes later' },
  { name: 'the frame stays a stop for the keyboard', file: 'wide.js', from: "else if (!more && stops.delete(el)) el.removeAttribute('tabindex');", to: '', test: 'on which side' },
  { name: 'two fast taps copy two times', file: 'copy.js', from: ' || waits.has(button)', to: '', test: 'a slow clipboard' },
  { name: 'old words come back', file: 'copy.js', from: 'if (text && text.data === was?.words)', to: 'if (text)', test: 'a slow clipboard' },
  { name: '"refused" stays for ever', file: 'copy.js', from: "=== 'copied' ? SAID : HELD", to: "=== 'copied' ? SAID : 1e9", test: 'the browser refuses' },
  { name: 'the first tap on the light does nothing in a look of the library', file: 'theme.js', from: 'set(page, name, bySystem());', to: '{ }', test: 'for a look of the library' },
  { name: 'an answer opens in silence', file: 'parts/questions.html', from: 'data-part="disclosure" ', to: '', test: 'questions: a key' },
  { name: 'who leaves at once loses the last page', file: 'parts/continue.course.html', from: "['hashchange', 'pagehide']", to: "['hashchange']", test: 'the examples of the guides' },
  { name: 'who comes in by a link to a unit is not kept', file: 'parts/continue.course.html', from: 'mount(document);\nkeep();', to: 'mount(document);\nshow();', test: 'the examples of the guides' },
  { name: 'a clipboard that never answers ends the button', file: 'copy.js', from: 'setTimeout(() => waits.delete(button), HELD)', to: '0', test: 'never answers' },
  { name: 'the time of an answered try ends the next one', file: 'copy.js', from: 'clearTimeout(late); ', to: '', test: 'never answers' },
  { name: 'an old Safari stops with an error', file: 'core.js', from: 'el.checkVisibility ? ', to: 'true ? ', test: 'no checkVisibility' },
  { name: 'after a finger Space opens the list', file: 'reader.js', from: '!hand && lost(el)', to: 'lost(el)', test: 'after a finger or a mouse' },
  { name: 'after a finger a key has no place either', file: 'reader.js', from: 'keydown() { hand = false; }', to: 'keydown() { }', test: 'after a finger or a mouse' },
  { name: 'data-top says nothing', file: 'reader.js', from: "if (el.hasAttribute('data-top')) return;", to: '', test: 'with data-top' },
  { name: 'Escape goes through the drawer to the tile', file: 'drawer.js', from: 'e.preventDefault(); back(el, root);', to: 'back(el, root);', test: 'over an open tile' },
  { name: 'the tile takes Escape before the drawer', file: 'tiles.js', from: ', [data-part="drawer"][data-open]\'', to: '\'', test: 'over an open tile' },
  { name: 'the page jumps to the opener', file: 'drawer.js', from: 'focus({ preventScroll: true })', to: 'focus()', test: 'over an open tile' },
  { name: 'the page behind the drawer takes keys', file: 'drawer.js', from: 'page.inert = true;', to: '', test: 'data-behind' },
  { name: 'the page stays dead', file: 'drawer.js', from: 'was.inert = false;', to: '', test: 'data-behind' },
  { name: 'at the side the page is dead when the app keeps the drawer open', file: 'drawer.js', from: "&& !isControlled(one)) draw(one, root, one.hasAttribute('data-open'))", to: "&& !isControlled(one) && !one.hasAttribute('data-open')) draw(one, root, false)", test: 'data-behind' },
  { name: 'data-line says nothing', file: 'contents.js', from: 'el.dataset.line ?', to: 'false ?', test: 'data-line' },
  { name: 'the button opens and the text stays dead', file: 'disclosure.js', from: 'body.inert = !isOpen(button);', to: '', test: 'with a button at any place' },
  { name: 'the button of an inner fold is taken for the outer one', file: 'disclosure.js', from: "find(x => x.parentElement.closest('[data-part]') === el)", to: 'at(0)', test: 'with a button at any place' },
  { name: 'a pane has the line of the page', file: 'contents.js', from: ', box?.top ?? 0)', to: ')', test: 'far down in the page' },
  { name: 'in a pane data-line has the height of the window', file: 'contents.js', from: '(box?.top ?? 0) + (box?.height ?? innerHeight)', to: 'innerHeight', test: 'data-line' },
  { name: 'a box that hides what is too wide is a pane', file: 'contents.js', from: 'at.scrollHeight > at.clientHeight && ', to: '', test: 'is no pane' },
  { name: 'the reader scrolls a box that does not scroll', file: 'reader.js', from: 'pane.scrollHeight > pane.clientHeight && ', to: '', test: 'is no pane' },
  { name: 'the head of a disclosure folds the group', file: 'drawer.js', from: 'group && headOf(group) === head', to: 'group', test: 'in a group is its own' },
  { name: 'the drawer takes what the app made inert', file: 'drawer.js', from: '!page || page.inert && !holders.has(page)', to: '!page', test: 'of two open drawers' },
  { name: 'the first drawer that closes gives the page back', file: 'drawer.js', from: 'other => other.isConnected', to: '() => false', test: 'of two open drawers' },
  { name: 'a tile in a shadow root takes Escape from the drawer', file: 'tiles.js', from: ' || document.querySelector(OVER)', to: '', test: 'in a shadow root, one Escape' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ask = process.argv.slice(2).map(Number), list = ask.length ? ask : FAULTS.map((_, i) => i + 1), lost = [];
  // a folder of its own for each run: Playwright empties the one it gets, also when another run stands in it
  const runs = mkdtempSync(join(tmpdir(), 'faults-'));
  const run = n => new Promise(done => {
    const out = [], child = spawn('npx', ['playwright', 'test', 'lib-learn', '--project', 'chromium', '--workers', '1', '--reporter', 'line', '--output', join(runs, String(n)), '--grep', FAULTS[n - 1].test], { cwd: fileURLToPath(new URL('../../../ui', import.meta.url)), env: { ...process.env, FAULT: String(n) } });
    child.stdout.on('data', d => out.push(d)); child.stderr.on('data', d => out.push(d));
    child.on('close', code => done({ code, out: Buffer.concat(out.map(Buffer.from)).toString() }));
  });
  const next = async () => { for (let n = list.shift(); n; n = list.shift()) {
    const { code, out } = await run(n), found = code === 1 && /\d+ failed/.test(out) && !/finds nothing to change/.test(out);
    if (!found) lost.push(n);
    console.log(`${String(n).padStart(2)}  ${found ? 'found    ' : 'NOT FOUND'}  ${FAULTS[n - 1].name}`);
  } };
  await Promise.all([next(), next(), next(), next()]);
  rmSync(runs, { recursive: true, force: true });
  console.log(lost.length ? `not found: ${lost.sort((a, b) => a - b).join(', ')}` : 'each fault is found');
  process.exitCode = lost.length ? 1 : 0;
}
