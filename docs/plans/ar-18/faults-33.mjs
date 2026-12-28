#!/usr/bin/env node
// Planted faults in the list of commands, and in the tour: each must make a test of ui/tests/lib-commands.spec.ts or lib-tour.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-33.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const COMMANDS = "lib-commands", TOUR = "lib-tour";
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "the app runs it while the list is open", in: COMMANDS, file: "commands.js", from: "    if (now) hide(now);", to: "    if (now) setTimeout(() => hide(now));", test: "all by key, in the document" },
  { name: "the key takes no preventDefault", in: COMMANDS, file: "commands.js", from: "        e.preventDefault(); // the browser has a use for it too\n", to: "", test: "its key" },
  { name: "a key that is held opens and closes it", in: COMMANDS, file: "commands.js", from: "if (e.repeat || !mine.open &&", to: "if (!mine.open &&", test: "its key" },
  { name: "it opens over a dialog that waits", in: COMMANDS, file: "commands.js", from: ".some(isModal)) return;", to: ".some(() => false)) return;", test: "its key" },
  { name: "only with Latin letters", in: COMMANDS, file: "commands.js", from: ": e.code === `Key${el.dataset.key.toUpperCase()}`", to: ": false", test: "its key" },
  { name: "Shift and Alt count as the key", in: COMMANDS, file: "commands.js", from: "!e.altKey && !e.shiftKey && ", to: "", test: "its key" },
  { name: "on a Mac it is Ctrl", in: COMMANDS, file: "commands.js", from: "(MAC ? e.metaKey && !e.ctrlKey : ", to: "(", test: "on a Mac" },
  { name: "on a Mac the words say Ctrl", in: COMMANDS, file: "commands.js", from: "if (MAC) for (const keys", to: "if (false) for (const keys", test: "on a Mac" },
  { name: "the key again does nothing", in: COMMANDS, file: "commands.js", from: "if (mine.open) return kind.leave(mine);", to: "if (mine.open) return;", test: "Escape, the same key" },
  { name: "what was typed is there the next time", in: COMMANDS, file: "commands.js", from: "input.value = ''; w.at = null;", to: "w.at = null;", test: "Escape, the same key" },
  { name: "the focus goes to the button and not to where it was", in: COMMANDS, file: "commands.js", from: "return now ? show(now, opener) : undefined;", to: "return now ? show(now, openersOf(mine, root)[0]) : undefined;", test: "all by key, in the document" },
  { name: "nothing had the focus, and the page goes away", in: COMMANDS, file: "commands.js", from: "if (from) scrollTo(", to: "if (false) scrollTo(", test: "with the focus nowhere" },
  { name: "the arrows stop at the end", in: COMMANDS, file: "commands.js", from: "list[at < 0 ? (by > 0 ? 0 : list.length - 1) : (at + by + list.length) % list.length]", to: "list[Math.max(0, Math.min(at + by, list.length - 1))]", test: "the arrows go" },
  { name: "one that is off runs", in: COMMANDS, file: "commands.js", from: "if (isOff(option)) return e.preventDefault();", to: "", test: "the arrows go" },
  { name: "Enter runs nothing", in: COMMANDS, file: "commands.js", from: "nowOf(el)?.click();", to: "", test: "all by key, in the document" },
  { name: "a held Enter runs what it opened", in: COMMANDS, file: "commands.js", from: "e.repeat && (held || partOf(e, PART))", to: "e.repeat && held", test: "Enter that is held" },
  { name: "a held Enter opens it again", in: COMMANDS, file: "commands.js", from: "e.repeat && (held || partOf(e, PART))", to: "e.repeat && partOf(e, PART)", test: "Enter that is held" },
  { name: "a piece in the middle counts as much as a beginning", in: COMMANDS, file: "commands.js", from: "mine.some(begins) ? begins : has", to: "has", test: "what fits" },
  { name: "a piece in the middle finds nothing", in: COMMANDS, file: "commands.js", from: "mine.some(begins) ? begins : has", to: "begins", test: "what fits" },
  { name: "other words for it find nothing", in: COMMANDS, file: "commands.js", from: " ${option.dataset.words ?? ''}", to: "", test: "what fits" },
  { name: "its keys find it", in: COMMANDS, file: "commands.js", from: "(named(option, 'word') ?? option).textContent} ${", to: "option.textContent} ${", test: "what fits" },
  { name: "the name of an empty group stays", in: COMMANDS, file: "commands.js", from: "hideIt(group, !all(group,", to: "hideIt(group, false && !all(group,", test: "what fits" },
  { name: "nobody is told how many", in: COMMANDS, file: "commands.js", from: "found.textContent = many ?", to: "found.textContent = false ?", test: "what fits" },
  { name: "the ones used last stay while one types", in: COMMANDS, file: "commands.js", from: "option.closest('[data-recent]') ? words.length > 0 : ", to: "", test: "what fits" },
  { name: "a link is not followed", in: COMMANDS, file: "commands.js", from: "detail: { value: valueOf(option), item: option } }))) e.preventDefault();", to: "detail: { value: valueOf(option), item: option } }))) {} e.preventDefault();", test: "a link is followed" },
  { name: "Ctrl and a press closes the list", in: COMMANDS, file: "commands.js", from: "if (link && (e.ctrlKey || e.metaKey || e.shiftKey)) return;", to: "", test: "a link is followed" },
  { name: "a link has no value", in: COMMANDS, file: "commands.js", from: "(named(option, 'word') ?? option).textContent.trim();", to: "'';", test: "a link is followed" },
  { name: "a press on the list takes the focus", in: COMMANDS, file: "commands.js", from: "listOf(el)?.contains(e.target)) e.preventDefault();", to: "listOf(el)?.contains(e.target)) {}", test: "by mouse" },
  { name: "the app says no and it closes", in: COMMANDS, file: "commands.js", from: "if (!kind.may(el, { open: false, value: valueOf(option) })) return e.preventDefault();", to: "kind.may(el, { open: false, value: valueOf(option) });", test: "the app says no" },
  { name: "the app says no and it opens", in: COMMANDS, file: "commands.js", from: "if (!kind.may(mine, { open: true, item: opener })) return;", to: "kind.may(mine, { open: true, item: opener });", test: "the app says no" },
  { name: "the app is asked for each letter", in: COMMANDS, file: "commands.js", from: "ask(el, REST);", to: "ask(el);", test: "answers of a server" },
  { name: "an old question goes on at the end", in: COMMANDS, file: "commands.js", from: "clearTimeout(w.late); w.stop?.abort(); w.asked = undefined;", to: "clearTimeout(w.late); w.asked = undefined;", test: "answers of a server" },
  { name: "what the server found is searched again", in: COMMANDS, file: "commands.js", from: "option.closest('[data-asked]') && !busy || fits(option)", to: "fits(option)", test: "answers of a server" },
  { name: "answers that come take the mark", in: COMMANDS, file: "commands.js", from: "shown.includes(now) ? now : shown.find(option => valueOf(option) === w.at) ?? ", to: "", test: "answers of a server" },
  { name: "written again, and the mark is on the first", in: COMMANDS, file: "commands.js", from: "shown.find(option => valueOf(option) === w.at) ?? ", to: "", test: "the app writes the commands again" },
  { name: "the opener that is drawn again gets no focus", in: COMMANDS, file: "commands.js", from: "  if ([null, document.body].includes(root.activeElement) || el.contains(root.activeElement)) back(el, root);\n  stay", to: "  stay", test: "the opener is drawn again" },
  { name: "the name of the first group is out of sight", in: COMMANDS, file: "commands.js", from: "if (option && option === shownOf(el)[0]) list.scrollTop = 0;", to: "", test: "the place" },
  { name: "it is in the middle and jumps", in: COMMANDS, file: "commands.css", from: "inset: var(--commands-top) 0 auto; margin: 0 auto;", to: "inset: 0; margin: auto;", test: "the place" },
  { name: "the field scrolls away", in: COMMANDS, file: "commands.css", from: "flex: 0 1 auto; min-height: 0; overflow: auto;", to: "flex: none;", test: "the place" },
  { name: "the list has no name", in: COMMANDS, file: "commands.js", from: "names(el); names(list);", to: "names(el);", test: "axe finds nothing" },
  { name: "the groups have no name", in: COMMANDS, file: "commands.js", from: "give(group, 'aria-labelledby', idOf(name, root));", to: "", test: "axe finds nothing" },
  { name: "the key is not told", in: COMMANDS, file: "commands.js", from: "give(opener, 'aria-keyshortcuts',", to: "give(opener, 'data-x',", test: "axe finds nothing" },
  { name: "the focus is lost with its button", in: TOUR, file: "tour.js", from: "  if (lost) (last ? done : next)?.focus({ preventScroll: true });\n", to: "", test: "all by key, in the document" },
  { name: "the app does not hear that all was seen", in: TOUR, file: "tour.js", from: "hide(el, true);", to: "hide(el);", test: "all by key, in the document" },
  { name: "the count is one behind", in: TOUR, file: "tour.js", from: "String(at + 1)", to: "String(at)", test: "all by key, in the document" },
  { name: "Back at the first step is on", in: TOUR, file: "tour.js", from: "set(named(el, 'back'), 'aria-disabled', at === 0);", to: "set(named(el, 'back'), 'aria-disabled', false);", test: "back: by key" },
  { name: "a press beside it ends it", in: TOUR, file: "tour.js", from: "    give(el, 'closedby', 'closerequest');\n", to: "", test: "Escape and the button" },
  { name: "it goes on where it was left", in: TOUR, file: "tour.js", from: "step: to ?? steps[0], at: 0", to: "step: to ?? (globalThis.was ??= steps[1]), at: 0", test: "Escape and the button" },
  { name: "the page stays where the tour took it", in: TOUR, file: "tour.js", from: "for (const [up, [left, top]] of w.moved)", to: "for (const [up, [left, top]] of [])", test: "the app begins it" },
  { name: "a box that scrolls stays where the tour took it", in: TOUR, file: "tour.js", from: "for (let up = thing; (up =", to: "for (let up = document.body; (up =", test: "the app begins it" },
  { name: "the thing is out of sight", in: TOUR, file: "tour.js", from: " bring(el, step, w.moved);", to: "", test: "the app begins it" },
  { name: "a step about nothing that is there", in: TOUR, file: "tour.js", from: "step === now || !step.dataset.about || thingOf(step)", to: "true", test: "a step whose thing" },
  { name: "a hidden thing counts", in: TOUR, file: "tour.js", from: "return thing && isSeen(thing) && thing.getClientRects().length ? thing : null;", to: "return thing || null;", test: "a step whose thing" },
  { name: "one of one", in: TOUR, file: "tour.js", from: "hideIt(count, one);", to: "", test: "one step" },
  { name: "one step, and Back", in: TOUR, file: "tour.js", from: "hideIt(named(el, 'back'), one);", to: "", test: "one step" },
  { name: "a held Enter runs through", in: TOUR, file: "tour.js", from: "e.repeat && (held || partOf(e, PART))", to: "e.repeat && held", test: "Enter that is held" },
  { name: "a held Enter begins it again", in: TOUR, file: "tour.js", from: "e.repeat && (held || partOf(e, PART))", to: "e.repeat && partOf(e, PART)", test: "Enter that is held" },
  { name: "quick presses end it", in: TOUR, file: "tour.js", from: "else if (e.detail < 2) hide", to: "else hide", test: "Enter that is held" },
  { name: "the page moves and the hole stays", in: TOUR, file: "tour.js", from: "if (now !== w.last) {", to: "if (!w.last) {", test: "the page moves" },
  { name: "a thing that went leaves its hole", in: TOUR, file: "tour.js", from: "el.toggleAttribute('data-lit', !!thing);", to: "el.toggleAttribute('data-lit', true);", test: "the page moves" },
  { name: "the box lies over the thing", in: TOUR, file: "tour.js", from: "!fits ? 'beside' : side", to: "false ? 'beside' : side", test: "the place, at each edge" },
  { name: "on a thing as large as the window the box has no height", in: TOUR, file: "tour.js", from: "    if (fits || beside) {", to: "    if (true) {", test: "the place, at each edge" },
  { name: "beside is not asked", in: TOUR, file: "tour.js", from: "side === 'beside' && beside || !fits", to: "!fits", test: "data-side" },
  { name: "over is not asked", in: TOUR, file: "tour.js", from: "side === 'over' ? 'over' : 'under'", to: "'under'", test: "data-side" },
  { name: "no hole", in: TOUR, file: "tour.css", from: "::backdrop { clip-path:", to: "::backdrop { --none:", test: "the thing is clear" },
  { name: "the app says no and it goes on", in: TOUR, file: "tour.js", from: "if (!step || !send(el,", to: "if (!step || !send(el, {}) && false && !send(el,", test: "the app says no" },
  { name: "written again, and it is at the first", in: TOUR, file: "tour.js", from: "fresh(stepsOf(el), w.step, w.at)", to: "stepsOf(el)[0]", test: "the app says no" },
  { name: "a step that comes is not told", in: TOUR, file: "tour.js", from: "['count', 'steps']", to: "['count']", test: "axe finds nothing" },
  { name: "the name is that of the first step", in: TOUR, file: "tour.js", from: "if (head) set(el, 'aria-labelledby', idOf(head, root));", to: "if (head) give(el, 'aria-labelledby', idOf(head, root));", test: "axe finds nothing" },
  { name: "the text is not in the description", in: TOUR, file: "tour.js", from: "if (text) set(el, 'aria-describedby', idOf(text, root)); else ", to: "", test: "axe finds nothing" },
  { name: "the place in the words is lost", in: COMMANDS, file: "sheet.js", from: "marks.addRange(range);", to: "", test: "from words that one edits" },
  { name: "each word that changes takes the list back", in: COMMANDS, file: "commands.js", from: " && list.scrollTop !== w.top) return;", to: " && false) return;", test: "a person who scrolls" },
  { name: "a dialog in another root is not seen", in: COMMANDS, file: "commands.js", from: ", ...e.composedPath().filter(one => one.matches?.('dialog[open]'))", to: "", test: "a question that stands in another root" },
  { name: "Enter of an input method runs a command", in: COMMANDS, file: "commands.js", from: " || e.keyCode === 229", to: "", test: "a question that stands in another root" },
  { name: "written again in the listener, and it is at the first", in: TOUR, file: "tour.js", from: "fresh(left, step, by > 0 ? at : at - 1)", to: "left[left.indexOf(step)] ?? left[0]", test: "the app draws the steps again" },
  { name: "quickly, and the old steps count", in: TOUR, file: "tour.js", from: "  renew(el, w);\n  const steps", to: "  const steps", test: "steps with no name" },
  { name: "the whole tour is drawn again, and it is gone", in: TOUR, file: "tour.js", from: "start(now, opener, w, to);", to: "", test: "the app draws the whole tour again" },
  { name: "with no name it is at the first", in: TOUR, file: "tour.js", from: "[steps[i]].find(step => step &&", to: "[steps[0]].find(step => step &&", test: "steps with no name" },
  { name: "a bar lies over the thing", in: TOUR, file: "tour.js", from: "(r.top < high / 4 || r.bottom > high * 3 / 4)", to: "(r.top < 0 || r.bottom > high)", test: "a thing under a bar" },
  { name: "answers over the marked one take it out of view", in: COMMANDS, file: "commands.js", from: " && list.scrollTop !== w.top) return;", to: ") return;", test: "answers that come in over" },
  { name: "a tall thing leaves no room", in: TOUR, file: "tour.js", from: "  if (edge && !middle) scrollBy(", to: "  if (false) scrollBy(", test: "a tall thing near" },
  { name: "two steps about one thing, and it stays", in: TOUR, file: "tour.js", from: " ?? [steps[i]].find(step => step && valueOf(step) === valueOf(old))", to: "", test: "two steps about one thing" },
  { name: "drawn again, and nobody knows where the focus was", in: TOUR, file: "tour.js", from: "(was ? w.home : null)", to: "null", test: "begun in code" },
  { name: "drawn again as open, and it stands still", in: TOUR, file: "tour.js", from: "now.removeAttribute('open'); ", to: "", test: "with the word that it is open" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `33.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
