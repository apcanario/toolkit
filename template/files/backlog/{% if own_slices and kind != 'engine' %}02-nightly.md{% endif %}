---
id: 02-nightly
type: code
size: S
state: ready
blocked_by: [01-idea]
touches: .github/workflows/full-nightly.yml, .agent/profile.toml
needs_pedro:
place: C-cloud
model:
done_when: .github/workflows/full-nightly.yml is on main
claim:
---

# Add the nightly full run
A product with its own slices has no item that carries this. In the repo: `python3 node_modules/toolkit/template/tasks.py nightly`. It writes `.github/workflows/full-nightly.yml` and takes its reason out of the profile. The pull request needs the label `guard-change`.
