#!/usr/bin/env node
// Planted faults in file-preview, and in what is new in upload and progress: each must make a test of ui/tests/lib-file-preview.spec.ts, lib-upload.spec.ts or lib-waiting.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts, those of the older upload in docs/plans/ar-18/faults-19.mjs.
//   node docs/plans/ar-23/faults-2.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a broken one says nothing", in: 'lib-file-preview', file: "file-preview.js", from: "for (const name of ['none', 'broken'])", to: "for (const name of ['none'])", test: "a picture is seen alone" },
  { name: "broken and none are one", in: 'lib-file-preview', file: "file-preview.js", from: "picture.naturalWidth > 0 ? 'picture' : 'broken'", to: "picture.naturalWidth > 0 ? 'picture' : 'none'", test: "a picture is seen alone" },
  { name: "it says broken while it is on its way", in: 'lib-file-preview', file: "file-preview.js", from: "!picture.complete ? 'waits' : ", to: "", test: "on its way the end" },
  { name: "nobody hears that the picture came", in: 'lib-file-preview', file: "file-preview.js", from: "on: { load: came, error: came }", to: "on: { error: came }", test: "on its way the end" },
  { name: "nobody hears that it did not come", in: 'lib-file-preview', file: "file-preview.js", from: "on: { load: came, error: came }", to: "on: { load: came }", test: "on its way the end" },
  { name: "the letters are seen through the picture", in: 'lib-file-preview', file: "file-preview.css", from: "[data-is=\"picture\"] [data-el=\"kind\"], ", to: "[data-is=\"never\"] [data-el=\"kind\"], ", test: "a picture is seen alone" },
  { name: "the sign of the browser stands over the letters", in: 'lib-file-preview', file: "file-preview.css", from: "[data-part=\"file-preview\"][data-is]:not([data-is=\"picture\"]) [data-el=\"picture\"]", to: "[data-is=\"never\"]", test: "a picture is seen alone" },
  { name: "a picture is stretched", in: 'lib-file-preview', file: "file-preview.css", from: "width: auto; height: auto; min-width: 0;", to: "width: 100%; height: 100%; min-width: 0;", test: "stands whole in the middle" },
  { name: "no air round the picture", in: 'lib-file-preview', file: "file-preview.css", from: "max-height: calc(100% - 2 * var(--preview-air, 0px));", to: "max-height: 100%;", test: "stands whole in the middle" },
  { name: "the place has the form of the picture", in: 'lib-file-preview', file: "file-preview.css", from: "aspect-ratio: 6 / 5; ", to: "", test: "stands whole in the middle" },
  { name: "the picture is no target", in: 'lib-file-preview', file: "file-preview.css", from: "position: absolute; z-index: 1; inset: 0;", to: "position: absolute; inset: 0;", test: "a name that is a link" },
  { name: "the name alone is the target", in: 'lib-file-preview', file: "file-preview.css", from: "::after { content: \"\";", to: "::after { content: none;", test: "a name that is a link" },
  { name: "the browser keeps each picture", in: 'lib-file-preview', file: "file-preview.js", from: "if (was?.url) URL.revokeObjectURL(was.url); ", to: "", test: "a file of the app" },
  { name: "a tile that goes keeps its picture", in: 'lib-file-preview', file: "file-preview.js", from: "sync, gone, on", to: "sync, on", test: "a file of the app" },
  { name: "the first page of the app is not taken", in: 'lib-file-preview', file: "file-preview.js", from: "image.src = url || picture;", to: "image.src = url;", test: "a file of the app" },
  { name: "the picture of before stays", in: 'lib-file-preview', file: "file-preview.js", from: "else image?.removeAttribute('src');\n  sync(el);", to: "sync(el);", test: "a file of the app" },
  { name: "broken for ever", in: 'lib-file-preview', file: "file-preview.js", from: "el.removeAttribute('data-broken');\n", to: "\n", test: "a file of the app" },
  { name: "a paper is taken for a picture", in: 'lib-file-preview', file: "file-preview.js", from: "file?.type.startsWith('image/') ? file : null", to: "file", test: "a file of the app" },
  { name: "the file of before does not come back", in: 'lib-file-preview', file: "file-preview.js", from: "if (was) show(el, was.file, was.picture); else", to: "", test: "puts the file of before" },
  { name: "the picture of the page does not come back", in: 'lib-file-preview', file: "file-preview.js", from: "if (src) image.src = src; else image?.removeAttribute('src');", to: "", test: "puts the file of before" },
  { name: "the app cannot say that it is broken", in: 'lib-file-preview', file: "file-preview.js", from: "if (el.hasAttribute('data-broken')) return 'broken';", to: "", test: "the app says that the file is broken" },
  { name: "other letters are not taken", in: 'lib-file-preview', file: "file-preview.js", from: "el.dataset.letters ?? kindOf", to: "kindOf", test: "the app says that the file is broken" },
  { name: "a word after a point is an end", in: 'lib-file-preview', file: "file-preview.js", from: "{1,5})$/u", to: "{1,9})$/u", test: "the app says that the file is broken" },
  { name: "the app draws it, and the library too", in: 'lib-file-preview', file: "file-preview.js", from: "if (el && !isControlled(el)) sync(el);", to: "if (el) sync(el);", test: "data-controlled" },
  { name: "the size is read the wrong way", in: 'lib-file-preview', file: "file-preview.css", from: "unicode-bidi: plaintext; }", to: "}", test: "from right to left" },
  { name: "a long name goes out of the tile", in: 'lib-file-preview', file: "file-preview.css", from: "justify-self: start; max-width: 100%; overflow-wrap: anywhere; unicode-bidi: plaintext; }", to: "justify-self: start; unicode-bidi: plaintext; }", test: "from right to left" },
  { name: "the look gets no share", in: 'lib-waiting', file: "progress.js", from: "      share(el, bar);\n", to: "", test: "gives its share as a number" },
  { name: "the bar alone changes, and nobody hears it", in: 'lib-waiting', file: "progress.js", from: "attributeFilter: ['value']", to: "attributeFilter: ['title']", test: "gives its share as a number" },
  { name: "an unknown end has a share", in: 'lib-waiting', file: "progress.js", from: "if (at < 0) el.style.setProperty('--at', 'initial'); /* a slider or two panes round it have an --at too, and it would come down */ else if", to: "if", test: "gives its share as a number" },
  { name: "the tile stays empty", in: 'lib-upload', file: "upload.js", from: "  if (preview) show(preview, file);\n", to: "", test: "one file fills the place" },
  { name: "the tile keeps its file", in: 'lib-upload', file: "upload.js", from: "  if (preview) show(preview, null);\n", to: "  0;\n", test: "one file fills the place" },
  { name: "a press on the picture does nothing", in: 'lib-upload', file: "upload.css", from: "min-width: 0; pointer-events: none; }", to: "min-width: 0; }", test: "one file fills the place" },
  { name: "Remove cannot be pressed", in: 'lib-upload', file: "upload.css", from: ":is(button, a) { pointer-events: auto; }", to: ":is(i) { pointer-events: auto; }", test: "one that is outside: Remove" },
  { name: "the words lie over the picture", in: 'lib-upload', file: "upload.css", from: "[data-part=\"upload\"] [data-el=\"area\"]:has(> [data-el=\"rows\"]:not([hidden])) > [data-el=\"call\"], ", to: "", test: "one file fills the place" },
  { name: "the picture is beside the name", in: 'lib-upload', file: "upload.css", from: "grid-area: 1 / 1 / 2 / -1; aspect-ratio", to: "grid-area: 1 / 1; aspect-ratio", test: "one file fills the place" },
  { name: "a refused file fills the place", in: 'lib-upload', file: "upload.js", from: "full && fills(el) ? [] : ", to: "", test: "a file that is refused never fills" },
  { name: "the old one is gone when the app says no", in: 'lib-upload', file: "upload.js", from: "putPreview?.(); ", to: "", test: "a file that is refused never fills" },
  { name: "a progress outside is not found", in: 'lib-upload', file: "upload.js", from: "?? (row.dataset.progress &&", to: "?? (false &&", test: "outside of its row" },
  { name: "a progress outside is always there", in: 'lib-upload', file: "upload.js", from: "if (job && !row.contains(job)) hide(job, !on);", to: "", test: "outside of its row" },
  { name: "the reason is not written outside", in: 'lib-upload', file: "upload.js", from: "write(named(jobOf(item.row), 'why'), why ??", to: "write(named(item.row, 'why'), why ??", test: "outside of its row" },
  { name: "it is empty from the start, and its progress is seen", in: 'lib-upload', file: "upload.js", from: "      seen(row, !row.hidden);\n", to: "", test: "outside of its row, and is not hidden" },
  { name: "each upload takes a paste", in: 'lib-upload', file: "upload.js", from: "own?.hasAttribute('data-paste') ? own", to: "own ? own", test: "a paste: with the focus" },
  { name: "a paste of files into words is taken", in: 'lib-upload', file: "upload.js", from: "|| from.isContentEditable || from.matches?.(WRITES)) return;", to: ") return;", test: "a paste: with the focus" },
  { name: "a paste anywhere is not taken", in: 'lib-upload', file: "upload.js", from: "[data-paste=\"page\"]`)", to: "[data-paste=\"never\"]`)", test: "a paste: with the focus" },
  { name: "a paste goes behind a dialog", in: 'lib-upload', file: "upload.js", from: " && (!dialog || dialog.contains(el))", to: "", test: "a paste: with the focus" },
  { name: "a paste goes where nobody sees it", in: 'lib-upload', file: "upload.js", from: "return isSeen(el) && ", to: "return ", test: "a paste: with the focus" },
  { name: "a paste comes in twice", in: 'lib-upload', file: "upload.js", from: "      e.preventDefault();\n      bring(el, coming);\n    },\n  },", to: "      bring(el, coming);\n    },\n  },", test: "a paste: with the focus" },
  { name: "an upload that is off takes a paste", in: 'lib-upload', file: "upload.js", from: "if (!el || !can(inputOf(el))) return;", to: "if (!el) return;", test: "a paste: with the focus" },
  { name: "the page does not hear of a paste", in: 'lib-upload', file: "upload.js", from: "some((file, i) => file !== was[i]))) tell(el);\n}", to: "some((file, i) => file !== was[i]))) 0;\n}", test: "a paste: with the focus" },
  { name: "Save is there from the start", in: 'lib-upload', file: "upload.js", from: "!item?.file || !!item.why || item.tried ||", to: "item.tried ||", test: "files that are there already, and one can save" },
  { name: "Save goes under the finger", in: 'lib-upload', file: "upload.js", from: "!['', 'work'].includes(is)]", to: "is !== '']", test: "save each one, by key" },
  { name: "Save can be pressed two times", in: 'lib-upload', file: "upload.js", from: "if (save) set(save, 'aria-disabled', is === 'work' || ", to: "if (save) set(save, 'aria-disabled', ", test: "save each one, by key" },
  { name: "Save, and nobody says what", in: 'lib-upload', file: "upload.js", from: "['remove', 'again', 'save']", to: "['remove', 'again']", test: "save each one, by key" },
  { name: "a second try does not call the function", in: 'lib-upload', file: "upload.js", from: "if (savers.has(el)) saveOne(el, item); else went(item, 0);", to: "went(item, 0);", test: "save each one, by key" },
  { name: "the share of the app is not shown", in: 'lib-upload', file: "upload.js", from: "for (const item of mineOf()) went(item, share);", to: "", test: "save each one, by key" },
  { name: "an error is a good end", in: 'lib-upload', file: "upload.js", from: "catch { is = false; }", to: "catch { is = true; }", test: "save each one, by key" },
  { name: "false is a good end", in: 'lib-upload', file: "upload.js", from: "over]) !== false;", to: "over]), true;", test: "save all: one after the other" },
  { name: "Save all can be pressed two times", in: 'lib-upload', file: "upload.js", from: "busy.has(el) || !unsaved(el).length", to: "!unsaved(el).length", test: "save all: one after the other" },
  { name: "Save all sends what was taken away", in: 'lib-upload', file: "upload.js", from: "if (mine(item) && unsaved(el).includes(item)) await", to: "await", test: "save all: one after the other" },
  { name: "Save all leaves out what failed", in: 'lib-upload', file: "upload.js", from: "['', 'failed'].includes(isAt(item))", to: "[''].includes(isAt(item))", test: "save all: one after the other" },
  { name: "Save all is on with nothing to save", in: 'lib-upload', file: "upload.js", from: "|| busy.has(el) || !unsaved(el).length)", to: "|| busy.has(el))", test: "save each one, by key" },
  { name: "nobody sees that Save all is at work", in: 'lib-upload', file: "upload.js", from: "set(button, 'aria-busy', true)", to: "0", test: "save all: one after the other" },
  { name: "the function for all is not called", in: 'lib-upload', file: "upload.js", from: "  if (all) await run(items,", to: "  if (false) await run(items,", test: "with a function for all" },
  { name: "it goes on for nobody", in: 'lib-upload', file: "upload.js", from: "if (!run.left.size) run.off.abort();", to: "", test: "with a function for all" },
  { name: "it stops with the first one that goes", in: 'lib-upload', file: "upload.js", from: "if (!run.left.size) run.off.abort();", to: "run.off.abort();", test: "with a function for all" },
  { name: "a reset does not stop it", in: 'lib-upload', file: "upload.js", from: "if (item.file) { stop(item); empty(item.row); } const full", to: "if (item.file) { empty(item.row); } const full", test: "with a function for all" },
  { name: "the end of the first run ends the second one", in: 'lib-upload', file: "upload.js", from: "filter(item => runs.get(item) === one && isAt", to: "filter(item => isAt", test: "the app settles a file itself" },
  { name: "the app cannot say no to a save", in: 'lib-upload', file: "upload.js", from: "!send(el, { what: 'save', items }) ||", to: "(send(el, { what: 'save', items }), false) ||", test: "the app settles a file itself" },
  { name: "another file over it, and the first one goes on", in: 'lib-upload', file: "upload.js", from: "if (quiet || send(el, detail)) for (const item of swap) stop(item); else {", to: "if (!(quiet || send(el, detail))) {", test: "one that fills the place saves too" },
  { name: "a taken file holds up the others", in: 'lib-upload', file: "upload.js", from: "one.off.signal), over]) !== false", to: "one.off.signal)]) !== false", test: "does not look at the signal" },
  { name: "what came in is left out", in: 'lib-upload', file: "upload.js", from: "busy.get(el).again = true;", to: "", test: "asks for all while it is at work" },
  { name: "what failed goes again and again", in: 'lib-upload', file: "upload.js", from: "unsaved(el).filter(item => !items.includes(item))", to: "unsaved(el)", test: "asks for all while it is at work" },
  { name: "Save all is dead when the app draws", in: 'lib-upload', file: "upload.js", from: "save(el, isControlled(el) ?", to: "save(el, false ?", test: "data-controlled: the app hears" },
  { name: "an --at of what is round it comes down", in: 'lib-waiting', file: "progress.js", from: "setProperty('--at', 'initial')", to: "removeProperty('--at')", test: "gives its share as a number" },
  { name: "the app draws the bar, and the library writes", in: 'lib-waiting', file: "progress.js", from: "el && !isControlled(el) && named", to: "el && named", test: "gives its share as a number" },
  { name: "a tile that is put back is empty", in: 'lib-file-preview', file: "file-preview.js", from: "if (was?.gone && el.isConnected)", to: "if (false)", test: "taken out and put back" }
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `232.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
