# TPL-3: the numbers

## Three ways to start with no wait for a person
| Way | Result |
|---|---|
| (a) A copy with no script | **Taken.** Copier asks for `--trust` on a copy only when `copier.yml` has `_tasks` or `_jinja_extensions`; `_migrations` count for an update alone. All that the script made can be a file of the template |
| (b) A workflow that makes the start as a pull request | Lost: it waits for a machine of GitHub, needs a token that writes in another repo, and runs the same script unseen |
| (c) The yes at the start | Lost: it is still a yes to a program that the person did not read, and it is asked for in each start |

What (a) costs: 290 copied files (3 MB) in this repo, one command after a change of a source, and four commands in the place of one at the start. What it cannot do: `copier update` still asks for `--trust`.

Not taken inside (a): symlinks (Git for Windows writes a file with the path in it), Jinja `include` for each file (a workflow has `${{ }}`, and a font is no text).

## The start, measured (cloud container, 4 cores, the template from GitHub, an empty npm cache for each run)
Kind `app`, engine `stage`, look `esc`, an empty repo with one commit:
| | Run 1 | Run 2 |
|---|---|---|
| clone, first commit, branch | 0.2 s | 0.2 s |
| `copier copy` | 7.6 s | 3.2 s |
| `npm ci` | 9.1 s | 9.6 s |
| `verify.sh`, with all tests, gitleaks and zizmor: OK | 15.4 s | 15.9 s |
| all | 32.4 s | 29.1 s |

Packages alone, empty cache: `npm install` 21.6 s, `npm ci` with the lock 7.8 s. With a warm cache: 14.6 s and 6.9 s. The toolkit as a tarball address, with no lock: 11.5 s.

A fresh agent with only the guide (an app, its own two slices, look `esc`): green in 29 seconds of commands, no stop, no `--trust`. It named eight places where it had to guess; the guide is written again for all of them, and nobody new has read it since. What it saw in the product: `docs/NEXT.md`.

## The check `gate` of fnt on GitHub (one run, 24 December 2026)
| Job | Wait | Run | Tests in it |
|---|---|---|---|
| plan | 10 s | 3 s | |
| typecheck | 241 s | 40 s | 0.4 s |
| unit | 52 s | 39 s | 0.6 s |
| page | 43 s | 44 s | 10.7 s |
| release | 262 s | 34 s | 0.1 s |
| gate | 37 s | 25 s | |

| | Before | After (computed, not run on GitHub) |
|---|---|---|
| Machines | 6 | 1 |
| Work of all machines | 185 s | about 70 s: 25 (`gate`) + 44 (`page`, with its install) + 1 (the other tests) |
| Waits one after the other | 3: 309 s | 1: 10 to 262 s, 108 s on average of the six |
| From the start to the verdict | 371 s from the jobs; 547 s from the opening of the pull request | 80 to 332 s, about 180 s |
| A push during a run | the next run waits until the old `gate` has a machine: 37 s here, up to 262 s | 0 s |

The 176 s between 371 and 547 are not in the numbers of the jobs: not explained.
