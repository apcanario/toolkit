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
model: sonnet
done_when: python3 -m unittest passes
claim:
due: 2027-03-01 read the kill criterion, heading 8 of docs/idea.md
---

# Share card
The row text.
```
- One `key: value` per line. An unknown key is a failure. `due` is optional.
- `size`: `S` or `M`. An `L` is split. An `inbox` item needs no size and no `done_when`.
- `state`: `inbox`, `ready`, `doing`, `waiting`, `done`, `dropped`.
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
A long paste goes in a code block under `Paste:`.

## Commands (run from the repo root, or add `--repo <path>`)
| Command | What it does |
|---|---|
| `board.py next` | Prints one item. Order: a `due` date that has come, then `needs_pedro`, then the one that unblocks the most, then the smallest, then the oldest |
| `board.py add "<title>" --size S --done-when "<line>"` | Writes one new file. Without size and `done_when` the item is `inbox` |
| `board.py claim <id>` / `done <id>` | `claim` refuses a blocked item and a second `doing` item that needs Pedro. `<id>` can be the number |
| `board.py check` | Fails on: no `done_when`, size `L`, two `doing` items that need Pedro, a claim older than 24 hours (the item goes back to `ready`), `needs_pedro` without full actions, a bad field, a double id, an unknown blocker |
| `board.py view` | Writes `docs/BACKLOG.md`: a `GENERATED` line, `backlog/README.md` if present, then Queue, For Pedro, Ideas, Done (newest first). `## For Pedro` actions are not shown; a one-bullet body stays one bullet |
| `board.py sweep --vault <vault> <repo>...` | Writes `system/next.md` and `WAITING.md` in the vault |

## Rules
- `add` writes only the item file, so two clones that each add an item merge with no conflict. Two items can then share a number; the id is the full file name.
- Do not edit `docs/BACKLOG.md`. If it conflicts in a merge, take either side and run `view` again.
- `sweep` replaces the `system/next.md` row only for a repo that has `backlog/`; the project name in the row must equal the folder name of the repo. Each other line stays as it is.
