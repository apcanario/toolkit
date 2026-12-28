#!/usr/bin/env node
// Planted faults in the message to close, and in the message over the app: each must make a test of ui/tests/lib-message-to-close.spec.ts or lib-app-message.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-28.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MSG = 'lib-message-to-close', APP = 'lib-app-message';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'one sees the cross do nothing', in: MSG, file: 'message-to-close.js', from: 'message.hidden = true;', to: '', test: 'the cross closes' },
  { name: 'nobody hears it', in: MSG, file: 'message-to-close.js', from: 'give(el, \'role\', \'status\');', to: '', test: 'the cross closes' },
  { name: 'the role of the app counts for nothing', in: MSG, file: 'message-to-close.js', from: 'give(el, \'role\', \'status\');', to: 'el.setAttribute(\'role\', \'status\');', test: 'a fault that stops' },
  { name: 'the cross has no name of its own', in: MSG, file: 'message.js', from: '${idOf(shut, root)} ${idOf(title, root)}', to: '${idOf(shut, root)}', test: 'the cross closes' },
  { name: 'the empty place keeps its gap', in: MSG, file: 'message-to-close.css', from: '{ position: absolute; }', to: '{ }', test: 'the cross closes' },
  { name: 'the focus is left nowhere', in: MSG, file: 'message.js', from: 'root).find(can)?.focus(); }', to: 'root).find(can); }', test: 'by key: Enter' },
  { name: 'at the end of the page it is left nowhere', in: MSG, file: 'message.js', from: ', ...stops.filter(one => !next.includes(one)).reverse()', to: '', test: 'the last thing' },
  { name: 'it goes out of the dialog', in: MSG, file: 'message.js', from: 'el.closest(\'dialog, [popover]\') ?? root', to: 'root', test: 'the last thing' },
  { name: 'with a mouse the page jumps', in: MSG, file: 'message.js', from: ' || !at.matches(\':focus-visible\')', to: '', test: 'by mouse' },
  { name: 'a held Enter presses on', in: MSG, file: 'message.js', from: 'if (held) e.preventDefault(); return;', to: 'return;', test: 'by key: Enter' },
  { name: 'Enter is held for ever', in: MSG, file: 'message.js', from: 'if (heard !== e) held = false;', to: '', test: 'Enter works again' },
  { name: 'a no of the app counts for nothing', in: MSG, file: 'message.js', from: 'if (ask(el, message, { open: false, message })) away', to: 'if (ask(el, message, { open: false, message }) || true) away', test: 'the app says no' },
  { name: 'the app takes it away, and the focus with it', in: MSG, file: 'message-to-close.js', from: 'goOn(el, message, root); // the app', to: '// the app', test: 'it comes and takes no focus' },
  { name: 'who is somewhere else is called here', in: MSG, file: 'message.js', from: ' || !message.contains(at)', to: '', test: 'it comes and takes no focus' },
  { name: 'it is not busy', in: MSG, file: 'message.js', from: 'set(button, \'aria-busy\', true);', to: '', test: 'the button tries again' },
  { name: 'two tries at once', in: MSG, file: 'message.js', from: ' || button.getAttribute(\'aria-busy\') === \'true\'', to: '', test: 'the button tries again' },
  { name: 'it is busy for ever', in: MSG, file: 'message.js', from: 'button.removeAttribute(\'aria-busy\');', to: '', test: 'the button tries again' },
  { name: 'a false answer is a good one', in: MSG, file: 'message.js', from: 'end(good !== false)', to: 'end(true)', test: 'the button tries again' },
  { name: 'a promise that breaks is not heard', in: MSG, file: 'message.js', from: ', () => end(false))', to: ')', test: 'the button tries again' },
  { name: 'a good end leaves it there', in: MSG, file: 'message.js', from: 'if (good) away(el, message); else stillNot', to: 'if (!good) stillNot', test: 'the button tries again' },
  { name: 'the bad end says nothing', in: MSG, file: 'message.js', from: 'hideIt(named(message, \'text\'), true); return hideIt(again, false);', to: 'return;', test: 'the button tries again' },
  { name: 'the old bad end is still there the next time', in: MSG, file: 'message.js', from: '!tried.has(message) || !message.hidden && tried', to: '!tried.has(message) || tried', test: 'the button tries again' },
  { name: 'the second bad end is not heard', in: MSG, file: 'message.js', from: 'again.style.visibility = \'hidden\';', to: '', test: 'a second bad end' },
  { name: 'its words do not come back', in: MSG, file: 'message.js', from: 'setTimeout(() => { again.style.visibility = \'\'; }, AGAIN);', to: '', test: 'a second bad end' },
  { name: 'the words of a bad end stay under a new title', in: MSG, file: 'message.js', from: '!message.hidden && tried.get(message) === wordsOf(message)', to: '!message.hidden', test: 'speaks of another' },
  { name: 'an old answer takes the new message away', in: MSG, file: 'message.js', from: ' || wordsOf(message) !== said', to: '', test: 'speaks of another' },
  { name: 'a link is taken for a button', in: MSG, file: 'message.js', from: 'button[data-el="action"]', to: '[data-el="action"]', test: 'a link is a link' },
  { name: 'with no answer it is busy', in: MSG, file: 'message.js', from: ' || !detail.until) return', to: ') return', test: 'a link is a link' },
  { name: 'long words go out', in: MSG, file: 'message-to-close.css', from: 'min-width: 0; overflow-wrap: anywhere;', to: 'min-width: 0;', test: 'stands at the end' },
  { name: 'the button never goes under the words', in: MSG, file: 'message-to-close.css', from: 'flex-wrap: wrap; ', to: '', test: 'stands at the end' },
  { name: 'all are shown', in: APP, file: 'app-message.js', from: 'hideIt(one, one !== top);', to: 'hideIt(one, !isSo(one));', test: 'one at a time' },
  { name: 'the first in the markup and not the worst', in: APP, file: 'app-message.js', from: '.sort((a, b) => rank(a) - rank(b))', to: '', test: 'one at a time' },
  { name: 'it lies over the page and does not push it', in: APP, file: 'app-message.css', from: 'position: sticky; z-index: 3; top: 0;', to: 'position: fixed; z-index: 3; top: 0;', test: 'it pushes the page' },
  { name: 'it goes away with the page', in: APP, file: 'app-message.css', from: 'position: sticky;', to: 'position: relative;', test: 'it stays at the top' },
  { name: 'the bar lies under it', in: APP, file: 'top-bar.css', from: 'top: var(--app-message, 0px);', to: 'top: 0;', test: 'it stays at the top' },
  { name: 'with the bar the strip does not count for the focus', in: APP, file: 'top-bar.css', from: ' + var(--app-message, 0px)', to: '', test: 'it stays at the top' },
  { name: 'with no bar it does not count', in: APP, file: 'app-message.css', from: 'scroll-padding-top: var(--app-message, 0px)', to: 'scroll-padding-top: 0', test: 'with no top-bar' },
  { name: 'it says no height', in: APP, file: 'app-message.js', from: 'sizes.observe(el);', to: '', test: 'it pushes the page' },
  { name: 'it fills a low window', in: APP, file: 'app-message.css', from: 'position: static;', to: '', test: 'in a low window' },
  { name: 'a window that grows is not seen', in: APP, file: 'app-message.js', from: 'addEventListener(\'resize\'', to: 'addEventListener(\'nothing\'', test: 'in a low window' },
  { name: 'the network is not heard', in: APP, file: 'app-message.js', from: '\'online\', \'offline\', ', to: '', test: 'the network goes' },
  { name: 'a short loss is told', in: APP, file: 'app-message.js', from: 'SHORT = 1000', to: 'SHORT = 0', test: 'the network goes' },
  { name: 'that it is back is not said', in: APP, file: 'app-message.js', from: 'tell(away, !away)', to: 'tell(away, false)', test: 'the network goes' },
  { name: 'it is back for ever', in: APP, file: 'app-message.js', from: 'if (back) later(() => tell(false, false), STAYS); for', to: 'for', test: 'the network goes' },
  { name: 'back for ever after a moment', in: APP, file: 'app-message.js', from: 'else if (net.back) later(() => tell(false, false), STAYS);', to: '', test: 'for a moment' },
  { name: 'a page that opens with no network says nothing', in: APP, file: 'app-message.js', from: 'sizes.observe(el);\n  changed();', to: 'sizes.observe(el);', test: 'a page that opens' },
  { name: 'the focus of the one that goes is lost', in: APP, file: 'app-message.js', from: 'for (const one of list) goOn(el, one, root);', to: '', test: 'it takes no focus' },
  { name: 'news that is closed comes back', in: APP, file: 'app-message.js', from: 'set(message, \'data-is\', \'off\'); ', to: '', test: 'news can be closed' },
  { name: 'where the app draws it, it writes', in: APP, file: 'app-message.js', from: 'el.isConnected && !isControlled(el)', to: 'el.isConnected', test: 'is left alone' },
  { name: 'its height stays behind', in: APP, file: 'app-message.js', from: 'live.get(el)?.style.removeProperty(\'--app-message\'); ', to: '', test: 'is left alone' },
  { name: 'with two roots a held Enter goes on', in: MSG, file: 'message.js', from: 'if (heard !== e) held', to: 'held', test: 'with the document mounted too' },
  { name: 'what is off with its group gets the focus', in: MSG, file: 'message.js', from: '!one.matches(\':disabled\')', to: '!one.disabled', test: 'off with its group' },
  { name: 'a text that one edits is passed by', in: MSG, file: 'message.js', from: '[contenteditable], ', to: '', test: 'off with its group' },
  { name: 'out of the page, and the focus with it', in: MSG, file: 'message.js', from: 'next.find(can)?.focus();', to: '0;', test: 'out of the page' },
  { name: 'an answer that comes late counts', in: MSG, file: 'message.js', from: 'if (tries.get(message) !== now) return;', to: '', test: 'during a try' },
  { name: 'the browser counts more than the try', in: APP, file: 'app-message.js', from: 'net.denied = true;', to: '0;', test: 'counts more' },
  { name: 'the next loss is not told', in: APP, file: 'app-message.js', from: 'back, denied: false }', to: 'back }', test: 'counts more' },
  { name: 'behind a worse one its answer is lost', in: APP, file: 'app-message.js', from: 'tidy(one, root, !isSo(one))', to: 'tidy(one, root)', test: 'a worse one comes' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `28.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
