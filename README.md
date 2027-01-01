# toolkit

Shared public build, test, verify, narrative, media, token and lean-code tools for Pedro's projects.

## Notice

This repository is **public**. No private data, no content from the private vault, and no person's name other than Pedro's may appear here.

## Folders

| Folder | What lives here | Built in |
|---|---|---|
| `gate/` | Lean test gate: related unit tests, fingerprinted smoke parts, resume ledger, quarantine | Step B1 |
| `verify/` | Shared Playwright Test + axe-core rule pack for static sites | Step C1 |
| `narrative/` | Evidence ledger extractor and fact gate for project narratives | Step E1 |
| `media/` | Media kit: stills (F1) and deterministic motion capture (F3) | Steps F1, F3 |
| `tokens/` | Design Tokens 2025.10 subset, CSS extractor, contrast check and builder | Step G1 |
| `ui/` | armory, the component library: 142 components, 15 themes, their documentation and checks. Its public folder is `apcanario/armory`, at 0.7.0. Beside it the first kit of ten components | Steps G6, DS |
| `engines/` | Small modules with no look and no data that apps take by copy: the rules, their check, one interface test for the web and the phone file, `random` | Step EN |
| `design/` | A design session from brief to locked look: three hand-drawn front folders beside each other, the lock of the winner, drift checks for the look, CSS, code and pictures, a Capacitor checklist | Steps P9, G7, S11 |
| `lean/` | Lean code report tool and budgets for TypeScript and Python | Step H1 |
| `workflows/` | Reusable GitHub Actions templates (deploy filter, nightly run, quarantine) | Step B2 |
| `board/` | One file per backlog item, generated backlog view, `next.md` and `WAITING.md` sweep | Step P5 |
| `guard/` | The rules of every repo: required checks, `verify.sh`, session hooks, ruleset script, installer | Step P6 |
| `release/` | One release path: release pull request, notes, Play listing limits, PWA check, emulator smoke, GitHub Release | Step P10 |
| `drift/` | One page: how far each repo is from the standard, and its gate and full-run times | Step P7 |
| `template/` | A new product complete from the first commit, and `copier update` for later changes of the standard | Step P2 |

## How to consume (pinned commit)

Always pin a full commit id so consuming repos stay reproducible. `git ls-remote https://github.com/apcanario/toolkit main` gives the newest one. The tags end at `v0.27.0`, and the version is 0.31.0, so pin the commit and not a tag.

- **Node tools** (`devDependencies` in `package.json`):
  ```json
  "toolkit": "github:apcanario/toolkit#<commit>"
  ```
- **Python tools**:
  ```bash
  pip install git+https://github.com/apcanario/toolkit@<commit>
  ```

## Licence

MIT — see `LICENSE`.
