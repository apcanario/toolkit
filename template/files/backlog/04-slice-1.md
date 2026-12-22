---
id: 04-slice-1
type: code
size: M
state: ready
blocked_by: [03-design]
touches: www/, tests/
needs_pedro:
place: C-cloud
model: sonnet
done_when: a person can do the first thing of the plan on the phone, and sh scripts/guard/verify.sh passes
claim:
---

# Build slice 1
The first narrow and complete path through the app. The plan stage writes what it is. It also adds the nightly full run: `python3 node_modules/toolkit/template/tasks.py nightly` (a change in `.github/` needs the label `guard-change` on the pull request).
