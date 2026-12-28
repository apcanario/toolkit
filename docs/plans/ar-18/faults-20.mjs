#!/usr/bin/env node
// Planted faults in the head of a page, and in the form in steps: each must make a test of ui/tests/lib-page-head.spec.ts or lib-form-steps.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-20.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HEAD = 'lib-page-head', STEPS = 'lib-form-steps';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'the actions never fold', in: HEAD, file: 'page-head.js', from: 'el.clientWidth - parseFloat', to: '9999 - parseFloat', test: 'in the document: at 1440' },
  { name: 'the actions are always folded', in: HEAD, file: 'page-head.js', from: 'el.clientWidth - parseFloat', to: '10 - parseFloat', test: 'in the document: at 1440' },
  { name: 'a longer word folds nothing', in: HEAD, file: 'page-head.js', from: "[...named(el, 'actions')?.querySelectorAll('button, a') ?? []]", to: '[]', test: 'when the actions fold' },
  { name: 'the name takes no focus from code', in: HEAD, file: 'page-head.js', from: "if (title) give(title, 'tabindex', -1);", to: '', test: 'the name takes the focus' },
  { name: 'the name takes a tabindex that the app wrote', in: HEAD, file: 'page-head.js', from: "if (title) give(title, 'tabindex', -1);", to: "if (title) title.setAttribute('tabindex', -1);", test: 'the name takes the focus' },
  { name: 'the box stays open after an action', in: HEAD, file: 'page-head.js', from: ' && !e.shiftKey) hide(box);', to: ' && !e.shiftKey) {}', test: 'an action in the box' },
  { name: 'the box closes under a box that it opened', in: HEAD, file: 'page-head.js', from: " && !act.hasAttribute('popovertarget')", to: '', test: 'an action in the box' },
  { name: 'a long name is cut', in: HEAD, file: 'page-head.css', from: 'max-width: 100%; overflow-wrap: anywhere;', to: 'max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;', test: 'a long name' },
  { name: 'the actions stand under the name also where there is room', in: HEAD, file: 'page-head.css', from: 'flex: 1 1 16em;', to: 'flex: 1 0 100%;', test: 'in the document: at 1440' },
  { name: 'the box lies in the page', in: HEAD, file: 'hang.css', from: ', [data-part="page-head"], [data-part="form-steps"])', to: ')', test: 'in the document: at 1440' },
  { name: 'the button for the rest is always there', in: HEAD, file: 'page-head.css', from: ':is([data-away], [data-el="fold"][popover]', to: ':is([data-el="fold"][popover]', test: 'with no script all' },
  { name: 'the focus is lost when the actions fold', in: HEAD, file: 'room.js', from: 'if (held && on !== (button === at))', to: 'if (false)', test: 'when the actions fold' },
  { name: 'the focus is taken when nobody had it there', in: HEAD, file: 'room.js', from: 'if (held && on !== (button === at))', to: 'if (on !== (button === at))', test: 'when the actions fold' },
  { name: 'it folds what the app draws', in: HEAD, file: 'room.js', from: '!pair || isControlled(el)', to: '!pair', test: 'data-controlled' },
  { name: 'with no button it is one row all the same', in: HEAD, file: 'page-head.css', from: '[data-part="page-head"][data-row] > [data-el="actions"] { max-width: none; }', to: '[data-part="page-head"] > [data-el="actions"] { max-width: none; }', test: 'with no actions' },
  { name: 'the button does not say that it is closed', in: HEAD, file: 'room.js', from: "  set(button, 'aria-expanded', on && isOpen(box));\n", to: '', test: 'when the actions fold' },

  { name: 'a step that is to come is asked too', in: STEPS, file: 'form.js', from: " || !!input.closest('[data-later]')", to: '', test: 'in the document: one step' },
  { name: 'a wrong answer of a later step is told as repaired', in: STEPS, file: 'form.js', from: 'answers(line, form).every(isValid)', to: 'answers(line, form).every(isRight)', test: 'a server that says no' },
  { name: 'the list of the step before stays', in: STEPS, file: 'form-steps.js', from: '  if (form) clear(form);\n', to: '', test: 'back asks nothing|to go ahead by a step|in the document: one step' },
  { name: 'each step sends the form', in: STEPS, file: 'form-steps.js', from: 'e.preventDefault(); e.stopImmediatePropagation();', to: 'e.preventDefault();', test: 'in the document: one step' },
  { name: 'the last step sends nothing', in: STEPS, file: 'form-steps.js', from: 'now >= buttons.length - 1', to: 'now >= buttons.length', test: 'in the document: one step' },
  { name: 'a draft goes to the next step', in: STEPS, file: 'form-steps.js', from: 'e.submitter?.formNoValidate || now', to: 'now', test: 'a draft' },
  { name: 'the new step takes no focus', in: STEPS, file: 'form-steps.js', from: '  title.focus({ preventScroll: true });\n', to: '', test: 'in the document: one step' },
  { name: 'it takes the focus also when the app says not to', in: STEPS, file: 'form-steps.js', from: '  if (focus) land(el, to);', to: '  land(el, to);', test: 'an app that says no' },
  { name: 'a new step begins in its middle', in: STEPS, file: 'form-steps.js', from: 'if (top < 0)', to: 'if (false)', test: 'a new step begins at its top' },
  { name: 'back asks for right answers', in: STEPS, file: 'form-steps.js', from: 'to > from && !passes(el, to)', to: '!passes(el, from + 1)', test: 'back asks nothing' },
  { name: 'one goes ahead past a wrong step', in: STEPS, file: 'form-steps.js', from: ' || to > from && !passes(el, to)', to: '', test: 'to go ahead' },
  { name: 'only the step of now is asked', in: STEPS, file: 'form-steps.js', from: "page.toggleAttribute('data-later', i >= to));\n", to: "page.toggleAttribute('data-later', i !== nowOf(el)));\n", test: 'to go ahead' },
  { name: 'a wrong answer in an earlier step does not bring it', in: STEPS, file: 'form-steps.js', from: 'draw(el, at < 0 || has(pages[now]) ? now : at);', to: 'draw(el, now);', test: 'a server that says no' },
  { name: 'a wrong step looks done', in: STEPS, file: 'form-steps.js', from: "isRight(pages[i]) ? 'done' : 'wrong'", to: "'done'", test: 'to go ahead' },
  { name: 'a step that was open is closed again', in: STEPS, file: 'form-steps.js', from: 'draw(el, to, Math.max(to, farthest(el)));', to: 'draw(el, to, to);', test: 'back asks nothing' },
  { name: 'all steps can be opened', in: STEPS, file: 'form-steps.js', from: 'if (button.disabled !== (i > far)) button.disabled = i > far;', to: 'button.disabled = false;', test: 'in the document: one step' },
  { name: 'a line leads into no other step', in: STEPS, file: 'form-steps.js', from: 'if (page?.hidden && e.defaultPrevented', to: 'if (false && e.defaultPrevented', test: 'a server that says no' },
  { name: 'an app cannot stop a step', in: STEPS, file: 'form-steps.js', from: 'if (go) show(el, to);', to: 'show(el, to);', test: 'an app that says no' },
  { name: 'open() tells an event', in: STEPS, file: 'form-steps.js', from: '  show(el, to, focus);\n', to: '  send(el, { to: value }); show(el, to, focus);\n', test: 'an app that says no' },
  { name: 'open() says yes to a step that is not there', in: STEPS, file: 'form-steps.js', from: '  if (to < 0) return false;\n', to: '  if (to < 0) return true;\n', test: 'an app that says no' },
  { name: 'the arrows go round', in: STEPS, file: 'form-steps.js', from: 'list[Math.max(0, Math.min(to, list.length - 1))].focus();', to: 'list[(to + list.length) % list.length].focus();', test: 'by key' },
  { name: 'the arrows do not turn from right to left', in: STEPS, file: 'form-steps.js', from: "=== 'rtl' ? -1 : 1", to: "=== 'rtl' ? 1 : 1", test: 'by key' },
  { name: 'up and down move in the line too', in: STEPS, file: 'form-steps.js', from: '...down && {', to: '...{', test: 'by key' },
  { name: 'an arrow opens the step', in: STEPS, file: 'form-steps.js', from: 'list.length - 1))].focus();', to: 'list.length - 1))].click();', test: 'by key' },
  { name: 'the button does not say where one is', in: STEPS, file: 'form-steps.js', from: '  if (open?.dataset.text)', to: '  if (false)', test: 'at 390 px one button says' },
  { name: 'the list stays open after a step', in: STEPS, file: 'form-steps.js', from: '      if (box) hide(box);\n', to: '', test: 'at 390 px one button says' },
  { name: 'the steps never fold', in: STEPS, file: 'form-steps.js', from: "const room = el => { if (child(stairOf(el), 'fold'))", to: 'const room = el => { if (false)', test: 'at 390 px one button says' },
  { name: 'a reset stays at the step', in: STEPS, file: 'form-steps.js', from: 'draw(el, 0, 0);', to: '{}', test: 'an app that begins' },
  { name: 'a reset that the app stopped goes to the first step', in: STEPS, file: 'form-steps.js', from: 'if (!e.defaultPrevented && !isControlled(el)) draw(el, 0, 0);', to: 'draw(el, 0, 0);', test: 'an app that begins' },
  { name: 'back is there at the first step', in: STEPS, file: 'form-steps.js', from: "  off(footOf(el, 'back'), now === 0);\n", to: "  off(footOf(el, 'back'), false);\n", test: 'in the document: one step' },
  { name: 'the button says Next to the end', in: STEPS, file: 'form-steps.js', from: "off(named(next, 'onward'), now === last); off(named(next, 'last'), now !== last);", to: "off(named(next, 'onward'), false); off(named(next, 'last'), true);", test: 'in the document: one step' },
  { name: 'nothing tells the step of now', in: STEPS, file: 'form-steps.js', from: "if (i === now) set(button, 'aria-current', 'step'); else", to: 'if (i !== now)', test: 'in the document: one step' },
  { name: 'all steps are seen before the script runs', in: STEPS, file: 'form-steps.css', from: '@media (scripting: enabled)', to: '@media (min-width: 99999px)', test: 'with no script' },
  { name: 'with no script the steps are there and do nothing', in: STEPS, file: 'form-steps.css', from: '@media (scripting: none)', to: '@media (min-width: 99999px)', test: 'with no script' },

  // found by the review
  { name: 'the head takes the box of its breadcrumbs', in: HEAD, file: 'room.js', from: 'pair = pairOf(place)', to: 'pair = pairOf(el)', test: 'breadcrumbs that fold too' },
  { name: 'the app hears the box of the breadcrumbs two times', in: HEAD, file: 'page-head.js', from: '> [data-el="actions"] > [data-el="fold"]', to: '[data-el="fold"]', test: 'breadcrumbs that fold too' },
  { name: 'an action that is off closes the box', in: HEAD, file: 'page-head.js', from: ' && !isOff(act)', to: '', test: 'an action that is off' },
  { name: 'a page of another part is taken for a step', in: STEPS, file: 'form-steps.js', from: "[...formOf(el)?.children ?? []].filter(one => one.dataset.el === 'page')", to: "all(el, '[data-el=\"page\"]')", test: 'another part in a step' },
  { name: 'a part that was drawn again gets no focus', in: STEPS, file: 'form-steps.js', from: 'land(now, nowOf(now));', to: '', test: 'an app that draws the part again' },
  { name: 'a wrong answer of a later step is told as right', in: STEPS, file: 'form.js', from: 'for (const one of form.elements) if (isValid(one)) {', to: 'for (const one of form.elements) if (isRight(one)) {', test: 'the app does not hear' },
  { name: 'with no script the steps that the markup hides are not there', in: STEPS, file: 'form-steps.css', from: 'display: block !important;', to: '', test: 'with no script' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `20.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
