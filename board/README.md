# board/

One Markdown file per item in a repo's `backlog/`, a generated view, and a sweep into the vault. Standard library only, Python 3.11+. The method is taken from `Backlog.md`; no code is.

## Item file: `backlog/NN-slug.md`
```
---
id: 07-share-card
type: code
size: S
state: ready
blocked_by: [03-tokens]
touches: media/, www/
needs_pedro:
place: C-cloud
model:
done_when: python3 -m unittest passes
claim:
due: 2027-03-01 read the kill criterion, heading 8 of docs/idea.md
---

# Share card
The row text.
```
- One `key: value` per line. An unknown or repeated key is a failure. `id` is the file name without `.md`. `due` and `closed` (set by `done`) are optional.
- `model` (may stay empty): `sweep` puts it in its table. In a public repo leave it empty.
- `size`: `S` or `M`. An `L` is split. An `inbox` item needs no size and no `done_when`.
- `state`: `inbox`, `ready`, `doing`, `waiting`, `done`, `dropped`.
- `waits_for` (optional): `<repo>: <what must be there>`, for an item that waits for another repo, not for Pedro. The state is then `waiting`; no action block is needed. `next` and `claim` leave it out and say why; the view and the sweep show it. When the other repo has it: delete the line and set `state: ready`.
- `needs_pedro`: empty, or the exact question. If it is filled, the body has the full actions:
```
## For Pedro
Device: phone
App: GitHub
Button: Merge pull request
Paste: nothing
You see: the word Merged
Minutes: 2
```
Each label takes its own line and the lines after it, until the next label. Nothing stands between the heading and `Device:`. A long paste goes in a code block under `Paste:`. An item with `due` needs the same block.

## Commands (run from the repo root, or add `--repo <path>`)
| Command | What it does |
|---|---|
| `board.py next` | Pedro's view: one item, with its six lines if it needs him. Order: a `due` date that has come, then `needs_pedro`, then the one that unblocks the most, then the smallest, then the oldest |
| `board.py next --agent` | The same order, without the items that wait for Pedro. An agent uses this one |
| `board.py add "<title>" --size S --done-when "<line>"` | Writes one new file. Without size and `done_when` the item is `inbox`. Refuses size `L` and a closed state. `--waits-for "toolkit: the media kit draws from code"` makes it `waiting` |
| `board.py claim <id>` / `done <id>` | `claim` refuses a blocked item and a second `doing` item that needs Pedro. `done` refuses an inbox or blocked item. `<id>` can be the number. `claim` writes the name of the branch and the time; `--session <word>` writes another public word. A session id is refused: a board can be public |
| `board.py check` | Writes nothing. Exit 1 on: a bad or repeated field, an id that is not the file name, no `done_when`, size `L`, an unknown or cyclic blocker, `waiting` with no `needs_pedro`, `due` or `waits_for`, a `waits_for` without `<repo>: ` or on a `ready` or `doing` item, missing actions, an action label given twice, a claim older than 24 hours or in the future, two `doing` items that need Pedro, merge conflict markers, a file in `backlog/` that is not read, a generated `docs/BACKLOG.md` that differs from the items |
| `board.py reset-claims` | Sets claims older than 24 hours back to `ready` |
| `board.py view [--force]` | Writes `docs/BACKLOG.md` (a `GENERATED` line, `backlog/README.md` if present, done newest first). Refuses to replace a hand-written file without `--force` |
| `board.py sweep --vault <vault> <repo>...` | Writes `system/next.md` and `WAITING.md` in the vault. Runs `check` on each board first and writes nothing on a failure |

## Rules
- `add` writes only the item file, so two clones that each add an item merge with no conflict. Two items can then share a number; the id is the full file name.
- After `add`, `claim`, `done` or an edit, run `view`: `check` fails until you do. If `docs/BACKLOG.md` conflicts in a merge, take either side and run `view`.
- `sweep` writes nothing when `WAITING.md` or `system/next.md` has conflict markers, or a section marker is damaged or missing. On a conflict in `WAITING.md`, keep both sections, then sweep.
- `WAITING.md` has one marked section per board. A sweep replaces only the sections of the boards that it was given. With no board it writes nothing.
- `sweep` replaces only the first `system/next.md` row whose project equals the folder name of a repo with `backlog/`, and prints it. Each other line stays.
