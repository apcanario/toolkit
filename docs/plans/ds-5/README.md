# DS-5: the library as a thing of its own

Date: 2026-12-25. Built, and not published by this step: no tag, no release and no package was made. The empty repo `apcanario/armory` was made outside this step. Each other one needs Pedro's word for exactly that.

## How a stranger gets it

This repo stays the source. `python3 ui/product/build.py <folder>` writes a clean folder: the parts, five looks, the starter, the engines, the documentation, the check of a look, and the public texts. Later the folder fills a public repo of its own. A stranger clones or unpacks it, and `ui/take.py` in it copies parts into a page, with a lock.

| Way | Why not |
|---|---|
| tags `ui-v*` on this repo | a stranger gets the gate, the guard, the template and the plans too, and two rows of versions stand beside each other |
| an npm package | a token to guard, and the files are out of sight. The plan of 24 December said the same |
| a repo that is the source itself | the apps lock files of this repo, and the tests and the looks of the apps stand here |

**The paths in the folder are those of the source** (`ui/lib/...`). So the files of the parts are the same byte for byte, `take.py` needs no second map, and each line of the documentation about a file is right in both places. It costs one folder more to look at.

**An app of ours stays with this repo.** The guard and `gate/adopt/taken.mjs` know only locks that name `apcanario/toolkit`. An app that takes from armory is not checked by the one, and is red in the other.

**What `take.py` learned:** a third source, the unpacked folder. It needs no network and no git, and compares each file with `ui/files.json`. The old ways and the old locks are as they were.

## The name

**armory**, picked by Pedro on 25 December 2026. One constant: `ui/product/name.json`. It is not the name of the folder `ui/` here, nor a word in a lock of an app.

Taken on npm: `armory`, a wrapper for a game, last changed in 2022. A later package can be `armory-ui`: free on npm, seven repos with a similar name on GitHub. On GitHub 2,890 repos have the word in their name; the largest is armory3d/armory, tools for 3D graphics.

Not picked: manylooks, guise-ui, fatiota, livery-ui, tilework. Not checked: trade marks, domains, other registries.

To see the folder with another name: `python3 ui/product/build.py <folder> --name fatiota`.

## To publish a version (each step is Pedro's)

1. **One time:** the public repo with the name of `name.json`. Copy `github/` of this folder into it as `.github/`: three forms for an issue, and a workflow that makes the release from a tag. They are proposals and nobody ran the workflow.
2. In this repo: the number in `ui/product/VERSION`; in `ui/product/CHANGELOG.md` the date in the place of "not published yet", and the lines of "Unreleased" under the new number. Merge.
3. `python3 ui/product/build.py ../<name>` over a clone of the public repo. `.git` and `.github` stay, all else is written again. It stops when something there is not committed. `git diff` there shows what goes out.
4. Commit, tag `ui-v<number>` on that commit, push both. `take.py --tag` works from then on.

Before step 2, look at `node ui/breaking.mjs --since <commit of the last version>`: it names what breaks in the contracts, for the changelog. A look, a file or a function that goes away it does not see.

## What must not go out: what was looked for, and found

| Looked for | Found | Done |
|---|---|---|
| repos that are not public | none. Ten repos are named, and all answer without a login | the build stops at a name that is not in `ui/guide-known.json` |
| life, health, employer | none. One hit for "health": the guide of the breath ring says "no health claim in a word" | |
| other projects | no name. Ten contracts begin with "An app of the same person that is not public" and say what a part does there. The same lines are public in this repo already | left, for the files are those of the source; Pedro can say that they go |
| ids of sessions, addresses of mail, keys, paths of a machine | none | the build stops at each |
| names of people | Pedro Canário, in the licence, Install and Support. In one guide a founder of karate, as an example of two spellings | |
| typefaces | four open ones (EB Garamond, Inter Tight, Saira, Inter: OFL 1.1, no reserved name in the texts of the licences) and our own Eightbit and Beam (MIT) | `NOTICE.md` lists them; the build stops at a face with no licence beside it |
| pictures | the paper, the moon and the serpent of fantasy, drawn by code (`docs/plans/look-fantasy/ink.py`) | none needed |
| code of others | `mulberry32` in `engines/random`, public domain; the browser table, from data of MDN, CC0 | named in `NOTICE.md` |
| the looks of the apps | ten, with icons of others in two (Apache 2.0, CC BY 3.0) | not in 0.1.0; in 0.2.0, see below |

**Not repaired:** the files of Eightbit and Beam carry `fsType 4` ("preview and print"), which says less than their licence. The repair changes files of a look, so it is in the public backlog.

## 0.2.0: the looks of the apps

Pedro on 25 December 2026: "publish all the looks. The app looks and the showcase looks". Before, the app looks were examples only. Each of the ten was looked at: its typefaces, its drawings in all 70 pieces, its words, its two modes.

| Look | Found | Done in armory |
|---|---|---|
| wado | the emblem of a style of karate on the sheet; the name of the style in its signs behind the menu | a ring with a sun over water, drawn here; the signs for high, middle and low, which the look has already |
| rcl | the line names an app that is not public | the line says what one sees |
| academy | twelve drawings after icons of game-icons.net, CC BY 3.0 | the credit is in the markup and in `LICENSE-outlines.txt`; NOTICE says that it must stay |
| grv | Material Symbols, Apache 2.0, with a link and no licence text | the whole text goes with the look |
| rstr | the letters of the posters are outlines of six open typefaces; the posters need a script | the licences were there already; `take.py` brings the script |
| esc, portfolio, ram, rdr, rlx | open typefaces, own drawings | nothing |

The demo words are the same in each look, and none is private. The colour names of ram (`--family`, `--coaching`, `--shomen`) are the names of its app, which is public.

`ui/product/looks.json` has each change and its reason; the build makes them, and stops when the place in the file is another one. **The looks in this repo are as they were.** Picture of two of them, installed from the README: `stranger-2.jpg`.

The name `wado` stays until Pedro says another one. A new name after 0.2.0 is a break.

## The texts: all are first proposals

None is approved by Pedro. In `ui/product/`: `README.md`, `CHANGELOG.md`, `BACKLOG.md`, `VERSIONS.md`, `CONTRIBUTING.md`, `SUPPORT.md`, `NOTICE.md`. In `github/`: the three forms. In `build.py`: one note at the top of Install.

