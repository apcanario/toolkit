# Deploy filter (`paths-ignore`)

Add a `paths-ignore` block to every GitHub Actions workflow that deploys on `push` to `main` (GitHub Pages, APK, AAB, site builds). A docs-only or agent-metadata push must not start a deploy.

## Standard block (app repos)

Use this block when Markdown files are documentation and not site content:

```yaml
on:
  push:
    branches: [main]
    paths-ignore:
      - 'docs/**'
      - 'portfolio/**'
      - 'design/**'      # not when the site is built from design/
      - '.agent/**'
      - '.agents/**'
      - '.claude/**'
      - 'backlog/**'
      - 'scripts/guard/**'
      - '.github/workflows/gate.yml'
      - '.github/workflows/guard.yml'
      - '.github/dependabot.yml'
      - 'scripts/release/**'
      - '.github/workflows/release.yml'
      - '.copier-answers.yml'
      - '**/*.md'
  workflow_dispatch:
```

The eight lines after `.claude/**` are what an update of the guard, of the project template, of the release path and of the board writes. No build reads them, so they are in the block of every repo, also of a Markdown site.

Inline form (equivalent):

```yaml
paths-ignore: ['docs/**', 'portfolio/**', 'design/**', '.agent/**', '.agents/**', '.claude/**', 'backlog/**', 'scripts/guard/**', '.github/workflows/gate.yml', '.github/workflows/guard.yml', '.github/dependabot.yml', 'scripts/release/**', '.github/workflows/release.yml', '.copier-answers.yml', '**/*.md']
```

**A file that a build reads is never in the block.** `tools/tokens.mjs`, `package.json`, a workflow that deploys, `design/` where the site is built from it: each must still start the deploy.

Keep `workflow_dispatch:` so a manual deploy always stays available.

## Repos whose site content is Markdown or root files

Do **not** ignore `'**/*.md'` in repos where Markdown files are built into the live site (`wado-ryu`, `bielsko26`, `learning`, or any site whose source pages are Markdown). Read the repo's deploy workflow first to check every input path.

Ignore only non-site docs and agent folders:

```yaml
on:
  push:
    branches: [main]
    paths-ignore:
      - 'docs/**'
      - 'portfolio/**'
      - '.agent/**'
      - '.agents/**'
      - '.claude/**'
      - 'backlog/**'
      - 'scripts/guard/**'
      - '.github/workflows/gate.yml'
      - '.github/workflows/guard.yml'
      - '.github/dependabot.yml'
      - 'scripts/release/**'
      - '.github/workflows/release.yml'
      - '.copier-answers.yml'
  workflow_dispatch:
```

Paths that **must still deploy** (never put these in `paths-ignore`):

- **`learning`**: `courses/**`, `pages/**`, `catalog.toml`, `brands/**`, `editions/**`, `design/**`, `kit/**`.
- **`wado-ryu`**: root `index.html`, assets, data files, and any `.md` content files that the site reads.
- **`bielsko26`**: root `index.html`, `archive/**`, and any site HTML or Markdown content.
- **Other Markdown-driven sites** (such as `portfolio` with `content/**`): keep all content Markdown, data, templates and build scripts deploying.

## The check and the repair
`drift/drift.py` asks each workflow that deploys, with one path for each line of the block, and names the line that is missing. `drift.py --fix <repo>` adds it (`template/adopt.py` does the same for the six lines of the guard, the template and the board; `docs/**`, `design/**`, `portfolio/**` and `**/*.md` it adds only to a workflow with no filter yet, and only when no script of the repo names that folder or reads Markdown; else it prints the line under "decide by hand"). A line that is left out on purpose: `"deploy:md" = "<reason>"` under `[on_purpose]`, in the drift config or in the repo's `.agent/profile.toml`.

## Verification

1. Adding `paths-ignore` edits the workflow file itself, so that commit deploys once.
2. Push a change that touches only `docs/` (or a root `.md` file in an app repo) and check `gh run list --limit 3`: no Pages, APK or AAB workflow should start.
