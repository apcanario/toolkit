# DS-5: the library as a thing of its own

Date: 2026-12-25. Built, and not published: no repo, no tag, no release and no package was made. Each of these needs Pedro's word for exactly that.

## How a stranger gets it

This repo stays the source. `python3 ui/product/build.py <folder>` writes a clean folder: the parts, five looks, the starter, the engines, the documentation, the check of a look, and the public texts. Later the folder fills a public repo of its own. A stranger clones or unpacks it, and `ui/take.py` in it copies parts into a page, with a lock.

| Way | Why not |
|---|---|
| tags `ui-v*` on this repo | a stranger gets the gate, the guard, the template and the plans too, and two rows of versions stand beside each other |
| an npm package | a token to guard, and the files are out of sight. The plan of 24 December said the same |
| a repo that is the source itself | the apps lock files of this repo, and the tests and the looks of the apps stand here |

**The paths in the folder are those of the source** (`ui/lib/...`). So the files of the parts are the same byte for byte, `take.py` needs no second map, and each line of the documentation about a file is right in both places. It costs one folder more to look at.

**What `take.py` learned:** a third source, the unpacked folder. It needs no network and no git, and compares each file with `ui/files.json`. The old ways and the old locks are as they were.

## The name

One constant: `ui/product/name.json`. It says `manylooks` until Pedro picks. Checked on 25 December 2026: the exact name in the npm registry, and a search of GitHub for repos and accounts.

| Name | npm | GitHub |
|---|---|---|
| **manylooks** | free | no repo, no account |
| guise-ui | free (`guise` is taken) | no repo, no account |
| fatiota | free | no repo, one account with a similar name |
| livery-ui | free (`livery` is taken) | one repo with a similar name |
| tilework | free | 57 repos and an account |

Not checked: trade marks, domains, other registries. The pages of the accounts refused the machine; the search answered.

To see the folder with another name: `python3 ui/product/build.py <folder> --name fatiota`.

## To publish a version (each step is Pedro's)

1. **One time:** make the empty public repo with the name of `name.json`. Copy `github/` of this folder into it as `.github/`: three forms for an issue, and a workflow that makes the release from a tag. They are proposals and nobody ran the workflow.
2. In this repo: the number in `ui/product/VERSION`; in `ui/product/CHANGELOG.md` the date in the place of "not published yet", and the lines of "Unreleased" under the new number. Merge.
3. `python3 ui/product/build.py ../<name>` over a clone of the public repo. `.git` and `.github` stay, all else is written again. `git diff` there shows what goes out.
4. Commit, tag `ui-v<number>` on that commit, push both. `take.py --tag` works from then on.

Before step 1, look at `node ui/breaking.mjs --since <commit of the last version>`: it names what breaks in the contracts, for the changelog. A look, a file or a function that goes away it does not see.

## What must not go out: what was looked for, and found

| Looked for | Found | Done |
|---|---|---|
| repos that are not public | none. Ten repos are named, and all answer without a login | the build stops at a name that is not in `ui/guide-known.json` |
| life, health, employer, other projects | none in the folder. One hit for "health": the guide of the breath ring says "no health claim in a word" | |
| ids of sessions, addresses of mail, keys, paths of a machine | none | the build stops at each |
| names of people | Pedro Canário, in the licence, Install and Support. In one guide a founder of karate, as an example of two spellings | |
| typefaces | four open ones (EB Garamond, Inter Tight, Saira, Inter: OFL 1.1, no reserved name in the texts of the licences) and our own Eightbit and Beam (MIT) | `NOTICE.md` lists them; the build stops at a face with no licence beside it |
| pictures | the paper, the moon and the serpent of fantasy, drawn by code (`docs/plans/look-fantasy/ink.py`) | none needed |
| code of others | `mulberry32` in `engines/random`, public domain; the browser table, from data of MDN, CC0 | named in `NOTICE.md` |
| the looks of the apps | ten, with icons of others in two (Apache 2.0, CC BY 3.0) | not in the folder: Pedro said on 24 December that they are examples. The documentation shows the five looks to take |

**Not repaired:** the files of Eightbit and Beam carry `fsType 4` ("preview and print"), which says less than their licence. The repair changes files of a look, so it is in the public backlog.

## The texts: all are first proposals

None is approved by Pedro. In `ui/product/`: `README.md`, `CHANGELOG.md`, `BACKLOG.md`, `VERSIONS.md`, `CONTRIBUTING.md`, `SUPPORT.md`, `NOTICE.md`. In `github/`: the three forms. In `build.py`: one note at the top of Install.

