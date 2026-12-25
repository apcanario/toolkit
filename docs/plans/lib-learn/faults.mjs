#!/usr/bin/env node
// Planted faults in the reading parts: each must make a test of ui/tests/lib-learn.spec.ts red.
//   node docs/plans/lib-learn/faults.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: the tests that can see it. */
export const FAULTS = [
  { name: 'a closed drawer stays in the way of the keyboard', file: 'drawer.css', from: 'visibility: hidden; translate: -100% 0;', to: 'translate: -100% 0;', test: 'opens with the focus' },
  { name: 'the focus does not go back to the opener', file: 'drawer.js', from: "if (shut(el)) of(root, 'drawer', el)[0]?.focus();", to: 'shut(el);', test: 'opens with the focus' },
  { name: 'the drawer does not take the focus', file: 'drawer.js', from: "named(el, 'close')?.focus();", to: '', test: 'opens with the focus' },
  { name: 'the opener does not say that it is open', file: 'drawer.js', from: "set(opener, 'aria-expanded', open);", to: '', test: 'opens with the focus' },
  { name: 'a link leaves the drawer open', file: 'drawer.js', from: "e.target.closest('a[href]')) shut(el);", to: 'false) shut(el);', test: 'opens with the focus' },
  { name: 'two groups stay open', file: 'drawer.js', from: "for (const other of others(group)) set(headOf(other), 'aria-expanded', false);", to: '', test: 'one group at a time' },
  { name: 'the links of a folded group are there', file: 'drawer.css', from: '~ [data-el="body"] { display: none; }', to: '~ [data-el="body"] { opacity: 0; }', test: 'one group at a time' },
  { name: 'a wide screen leaves it hidden', file: 'drawer.js', from: "set(el, 'aria-hidden', !open && !isSide(el));", to: "set(el, 'aria-hidden', !open);", test: 'at the side' },
  { name: 'from right to left it comes from the left', file: 'drawer.css', from: 'inset-inline-start: 0; box-sizing', to: 'left: 0; box-sizing', test: 'at the side' },
  { name: 'the page behind the open drawer scrolls', file: 'drawer.css', from: ':where(html:has(> body > [data-part="drawer"][data-open])) { overflow: hidden; }', to: '', test: 'does not scroll' },
  { name: 'all steps are shown', file: 'reader.css', from: '[data-part="reader"][data-at] [data-el="step"]:not([data-on]),', to: '', test: 'one step at a time' },
  { name: 'the progress stands still', file: 'reader.js', from: '(at / count).toFixed(4)', to: '(1 / count).toFixed(4)', test: 'one step at a time' },
  { name: 'the list stays open after a choice', file: 'reader.js', from: "      shut(el);\n      if (move(", to: '      if (move(', test: 'one step at a time' },
  { name: 'the focus is lost with the link that went away', file: 'reader.js', from: "if (move(el, at, 'link')) { follow(el); head(el); }", to: "if (move(el, at, 'link')) head(el);", test: 'the focus is on the heading' },
  { name: 'reveal() leaves a details closed', file: 'reader.js', from: 'round.open = true;', to: '', test: 'reveal' },
  { name: 'paper has one step', file: 'reader.css', from: '@media print {', to: '@media not all {', test: 'on paper' },
  { name: 'the mark stays at the first place', file: 'contents.js', from: 'el.dataset.at = at; mark(el);', to: 'el.dataset.at = at;', test: 'contents: the mark' },
  { name: 'a refused mark goes along', file: 'contents.js', from: "&& send(el, { at, link: linksOf(el)[at - 1], by: 'scroll' })", to: "&& (send(el, { at, link: linksOf(el)[at - 1], by: 'scroll' }), true)", test: 'contents: the mark' },
  { name: 'both links are there', file: 'continue.js', from: 'if (start) start.hidden = !!place;', to: '', test: 'continue: a place' },
  { name: 'the edge stays when one is at the end', file: 'wide.js', from: 'right = x < rest - 1,', to: 'right = true,', test: 'on which side' },
  { name: 'from right to left the sides are changed', file: 'wide.js', from: "=== 'rtl' ? rest : 0", to: "=== 'rtl' ? 0 : 0", test: 'on which side' },
  { name: 'the keyboard cannot scroll it', file: 'wide.js', from: "give(el, 'tabindex', 0);", to: '', test: 'on which side' },
  { name: 'it opens in the empty margin', file: 'wide.js', from: '(+el.dataset.from || 0) * width', to: '0 * width', test: 'past the empty margin' },
  { name: 'a second tap copies again', file: 'copy.js', from: " || button.dataset.state === 'copied'", to: '', test: 'copy: all of the text' },
  { name: 'a screen reader hears nothing', file: 'copy.js', from: "if (said) said.textContent = words ?? '';", to: '', test: 'copy: all of the text' },
  { name: 'the live region is seen', file: 'copy.css', from: 'width: 1px;', to: 'width: 60px;', test: 'copy: all of the text' },
  { name: 'refused, and nothing is selected', file: 'copy.js', from: 'else getSelection().selectAllChildren(from);', to: '', test: 'the browser refuses' },
  { name: 'it begins in the dark for each person', file: 'theme.js', from: "matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'", to: "'dark'", test: 'theme: it begins' },
  { name: 'the attribute of the looks is not written', file: 'theme.js', from: "el.dataset.attribute ?? 'data-theme'", to: "'data-theme'", test: 'theme: it begins' },
  { name: 'an answer opens in silence', file: 'parts/questions.html', from: 'data-part="disclosure" ', to: '', test: 'questions: a key' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ask = process.argv.slice(2).map(Number), list = ask.length ? ask : FAULTS.map((_, i) => i + 1), lost = [];
  const run = n => new Promise(done => {
    const out = [], child = spawn('npx', ['playwright', 'test', 'lib-learn', '--project', 'chromium', '--workers', '1', '--reporter', 'line', '--grep', FAULTS[n - 1].test], { cwd: fileURLToPath(new URL('../../../ui', import.meta.url)), env: { ...process.env, FAULT: String(n) } });
    child.stdout.on('data', d => out.push(d)); child.stderr.on('data', d => out.push(d));
    child.on('close', code => done({ code, out: Buffer.concat(out.map(Buffer.from)).toString() }));
  });
  const next = async () => { for (let n = list.shift(); n; n = list.shift()) {
    const { code, out } = await run(n), found = code === 1 && /\d+ failed/.test(out) && !/finds nothing to change/.test(out);
    if (!found) lost.push(n);
    console.log(`${String(n).padStart(2)}  ${found ? 'found    ' : 'NOT FOUND'}  ${FAULTS[n - 1].name}`);
  } };
  await Promise.all([next(), next(), next(), next()]);
  console.log(lost.length ? `not found: ${lost.sort((a, b) => a - b).join(', ')}` : 'each fault is found');
  process.exitCode = lost.length ? 1 : 0;
}
