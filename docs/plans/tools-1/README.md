# TOOLS-1: four faults of engines and tools

One commit for each. Each has a test that was red with the old code. A fresh review found the three things in the last line about the capture; it had no finding on the other three faults. No guarded file, no version, no tag.

## For CHANGELOG.md

**Step TOOLS-1: four faults of engines and tools (no version)**
- **Wake lock:** two times `awake(true)` left one lock too many in a browser whose lock has no `released`, and `awake(false)` gave back only the last one. Now each new lock gives the old one back. Nothing else is different; an app with `wake-lock` takes the file again. The template has it.
- **Release:** `open` and `convert` keep CRLF, in the changelog and in each other file that they change. Before, a file with CRLF came back with LF, and the pull request showed all its lines as new. A file with both kinds gets the one that it has more of. The template has it.
- **Pictures of a look:** `design/screens.mjs` waited for ever when the browser gave no answer to a new size of the window. Now it ends after 10 s and names the size: less than the 30 s of a test, or the test ends first and does not say why. `resize()` and `openParts()` of `design/parts.mjs` take that time as an option; 30 s as before for the others.
- **Capture:** `--diff` reads one line of a pair as text, not whole files, and its report keeps no file in memory. It also says what is new when one file goes on where the other ends.
- **Capture:** a state that fails is named, the others are taken, and the exit code is 1. The same command again takes only what is not there, also after a run that was stopped. `unfinished.json` in the folder says what the pictures were made of; with another build, states file, `--mut` or browser the run is refused. `--diff` says DIFFERENT for a folder that is not finished.
- **Capture:** a promise that a state leaves behind fails that state, not the run; an address that cannot be read (`/%`) gets a 400; a build that changes while the capture runs is an error at the end.

## For docs/NEXT.md

- An app that has `wake-lock` takes it again; a repo that has `scripts/release/release.py` takes that again.
- Open: a state of a capture that never ends is not stopped. Playwright limits a click, not an `evaluate`.
- Open: a repair of the states file makes the whole capture new, also the states that were good: the tool cannot see which of them the change touches.
- Open: `ui/front-check.mjs` has the fault of the window size too; it belongs to another branch.
- Not seen: a real browser whose lock has no `released`, and a browser that gives no answer to a size. Both are acted in the tests.
