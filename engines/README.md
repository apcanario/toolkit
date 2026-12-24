# engines

Small modules that more than one app needs: behaviour with no look and no data of an app. An app takes a copy, with a lock. The reasons: `docs/plans/2026-12-23-stacks.md`, parts 3 and 4.

| Engine | What | Interface |
|---|---|---|
| `random` | the same numbers from the same seed | `rng(seed)` gives `{ next, clone }`; `pick(r, items)`; `shuffle(r, items)` |
| `clock` | windows of audio time, ahead of the ear | `clock(ctx, { ahead, every }, tick)` gives `{ start, fill, stop }` |
| `sound-start` | opens the audio of the page, wakes it, lets it sleep | `openSound(hint)` gives `{ ctx, wake, sleep }`, or null |
| `stage` | a canvas with the size of its box, and its frames | `stage(canvas, { draw, scale?, fps?, box? })` gives `{ start, stop, poke, drop, draw, asked, size }`, or null; `pixelStage(canvas, { draw, width, rows?, edges? })`, a small picture in whole pixels, gives `{ render, at, size }`, or null |
| `file-out` | a file that the app made leaves it: the share sheet of the phone, or a download | `canShare(files)`; `share(files, about?)`; `save(file, keep?)` |
| `haptics` | one short vibration, where the phone can; with a native file | `buzz(pattern, gap?, plugin?)` |
| `pitch` | the frequency of a note | `hz(midi)` |
| `wake-lock` | keeps the screen on; with a native file | `awake(on, plugin?)` |
| `storage` | one database in IndexedDB, with its versions, and whole transactions | `openDb(name, version, upgrade, idb?)` gives `{ db, run, exportAll, importAll, close }`; `done(req)` |

## The rules
1. **What it is.** One folder, `engines/<name>/`. A plain module: no build, no package, no look.
2. **When it may enter.** Two apps have built it, or one app has it and a second needs it now. It worked in an app first. What one app needs stays in that app.
3. **One form.** JavaScript with JSDoc types. An app with no build and an app with Vite take the same file. The language is ES2020 at the newest, so Chrome 80 (an old WebView) loads each engine: no `||=`, no `.at()`. The check finds a newer word of the language. It does not know the parts of the browser (`structuredClone`, `ResizeObserver`): ask if one is there, and a reader looks for it.
4. **Version.** No number for an engine. The lock of the app names one commit of the toolkit and the hash of each file.
5. **Into an app** only with `ui/take.py`. A copy is never edited in the app.
6. **An outside package** is never in an engine. An app that must have one keeps it behind one file of its own. What an engine needs from outside, the app gives it as an argument.
7. **Tests.** One interface test runs against each file of the engine, with a fake of the browser. What only a phone can prove is a line in `phone`.
8. **A change** is a new file that passes the same interface test, and no app changes. If an app must change, `interface` goes up by one.
9. **Never in an engine:** a colour, a font, a word that a person reads, a storage key that the app did not give.

## The files
| File | What | In the app |
|---|---|---|
| `<name>.js` | the module | yes |
| `<name>-native.js` | only when the phone app needs other code: the same functions, for Capacitor | yes |
| `<name>.json` | the interface | no |
| `<name>.test.mjs` | the interface test | no |

Nothing else is in the folder. A name has small letters, digits and `-`.

## Add an engine
In a clone of the toolkit, on a branch, after `npm ci`. Example: `engines/random/`.

**1. The module.** Give each argument and result a JSDoc type.
- The file must load where there is no browser: touch `navigator`, `document` and the like in a function, not at the top.
- It does not throw when the browser has not got the part. It says so in its result.
- An engine imports no other engine. What it needs (an audio context, a canvas) is an argument.
- Patterns, names of notes, scales, keys and words stay in the app.

**2. The native file**, only if you need it. It exports the same functions. It may import `./<name>.js`, for the case that there is no bridge, and nothing else. It gets the plugin from the page: `/** @type {any} */ (globalThis).Capacitor?.Plugins?.Haptics`, or `Capacitor.nativePromise(plugin, method, options)` for a plugin of the app itself.

**3. The interface file.**
```json
{
  "name": "wake-lock",
  "what": "Keeps the screen on.",
  "interface": 1,
  "apps": { "esc": "engine/main.js:103", "rdr": "index.html:251" },
  "exports": {
    "awake": { "params": ["on"], "does": "Asks for the lock, or gives it back.", "gives": "a promise of true when the screen stays on" }
  },
  "never": ["It does not decide when: the app says it."],
  "phone": ["Does the screen stay on for ten minutes?"]
}
```
- `interface`: a whole number, 1 at the start. `apps`: two or more, public ones only, with the place of their code today or `needs it now`. The places in part 3 of the plan are of 2026-12-23: look in the app.
- `params`: the names in order; `"options?"` for one that can be left out (it has a default value in the code, or stands in `[ ]` in the JSDoc); `"...files"` for a rest.
- `gives`: a sentence, or, when the function gives an object, each name of that object with a sentence. An export that is no function has no `params`.
- `events`, only if it sends some: `{ "<name>": "<when, and what is in it>" }`. `phone`: `[]` when a phone proves nothing more.

**4. The interface test.** `each` runs the body one time for each file.
```js
import assert from 'node:assert/strict';
import { each } from '../each.mjs';

each(import.meta.url, ({ test, load, native }) => {
  test('it asks for the screen', async t => {
    const asked = [], wakeLock = { request: async kind => { asked.push(kind); return { release: async () => {} }; } };
    const { awake } = await load(t, { navigator: { wakeLock }, Capacitor: undefined });
    assert.equal(await awake(true), true);
    assert.deepEqual(asked, ['screen']);
  });
});
```
- `load(t, fakes)` reads the file new and puts each fake in the place of the global, until the test ends. Do not import the engine in another way.
- Give the fakes for both files in one test: the web part and `Capacitor`. `native` says which file runs, for the rare case that needs it.
- It fails when a result has other names than `gives`, and when the test calls a function of the interface not one time.
- Time: `t.mock.timers`, or a fake `performance`.
- The code came from an app: prove that it does the same there (`docs/plans/en/four-originals.mjs` does it for `random`).

**5. The check.** `node engines/check.mjs` looks at the rules, the types and the interface tests. `node engines/check.mjs <folder>` does it for engines in another folder; their tests import `../each.mjs`, so copy `each.mjs` into it. Then a line in the table above (the check asks for it), an entry at the top of `CHANGELOG.md` (`## <date> — <what> (no version)`, and a few lines), a pull request.

## Take one into an app
```
python3 <toolkit>/ui/take.py --engines random --into <app>/engines     # the first time: engines/random.js and engines/lock.json
python3 <toolkit>/ui/take.py pitch --into <app>/engines                # one more; those that are there come at the same commit
python3 <toolkit>/ui/take.py --into <app>/engines                      # later: the same engines, at the commit of the clone
python3 <toolkit>/ui/take.py --check <app>/engines                     # names a file that was edited by hand
```
- It takes the files of a commit (`HEAD`, or `--at <commit>`), so commit the engine first. In an app, take from `main`: a commit of a branch can go away.
- The engines have a folder of their own, not `lib/`: that is the library, with its own lock.
- `import { rng } from './engines/random.js';` An app with both files picks one at its start: `Capacitor` in the page, or not.
- In the gate of the app: `gate/README.md`, "Files from the toolkit in an app" and "The loose type check". The file list of a build or a service worker of the app needs the new files too: nothing finds it when you forget.
- The app tests with a fake that has the names of the interface file.
- Not needed any more: delete the file and its line in `lock.json`.
- Windows: `engines/* -text` in `.gitattributes`, or git changes the bytes. TypeScript: `allowJs` in `tsconfig.json`.
