#!/bin/sh
# Brings the guard of this toolkit to many repos: one branch and one pull request in each. For Pedro, on the laptop,
# with his own `gh` login (Git Bash or Linux; needs git, gh, Python 3.11+). Nothing is merged and nothing is forced.
#   sh guard/update-all.sh ram rdr             a pull request in each repo that is behind
#   sh guard/update-all.sh --rules ram rdr     after the merges: `ruleset.sh --apply` for each public repo
#   --dry-run (first)                          clones and checks in a temporary folder, prints each write, makes none
# First, in both modes: the tag vX.Y.Z of this toolkit, when GitHub does not have it.
# One line for each repo: DONE with the link, ALREADY, SKIPPED or FAILED with the reason. Exit 1 if one failed.
OWNER="${GUARD_OWNER:-apcanario}"
URL="${GUARD_URL:-https://github.com/$OWNER}"     # the tests give a folder of bare repos
LABEL="guard-change"
here=$(cd "$(dirname "$0")" && pwd)
toolkit=$(dirname "$here")

dry=no; mode=update
while :; do
  case "$1" in
    --dry-run) dry=yes; shift ;;
    --rules) mode=rules; shift ;;
    *) break ;;
  esac
done
if [ $# -eq 0 ]; then echo "Usage: sh guard/update-all.sh [--dry-run] [--rules] <repo> [<repo> ...]"; exit 2; fi
case " $*" in *" -"*) echo "Unknown option. --dry-run and --rules must come first."; exit 2 ;; esac

py=""
for p in python3 python py; do "$p" -c 'import tomllib' >/dev/null 2>&1 && { py=$p; break; }; done
[ -n "$py" ] || { echo "No Python 3.11 or newer was found."; exit 2; }
export PYTHONUTF8=1 GIT_TERMINAL_PROMPT=0
for p in git gh; do command -v $p >/dev/null 2>&1 || { echo "$p is not installed."; exit 2; }; done
gh api user --jq .login >/dev/null 2>&1 || { echo "gh is not logged in. Run: gh auth login"; exit 2; }

tmp=$(mktemp -d) || exit 2
trap 'cd / && rm -rf "$tmp"' EXIT
trap 'exit 130' INT TERM

g() { git -c credential.helper= -c 'credential.helper=!gh auth git-credential' "$@"; }   # the login of gh, never printed
last() {   # why a command failed: the message of gh, else the last line
  { tr -d '\r' < "$tmp/out" | grep '^gh: ' || tr -d '\r' < "$tmp/out" | grep -v '^ *$'; } | tail -n 1 | cut -c 1-200
}
w() {   # each write goes through here. Dry run: print it
  if [ "$dry" = yes ]; then case "$1" in g) shift; set -- git "$@" ;; esac; echo "  would run: $*"; : > "$tmp/out"; return 0; fi
  "$@" > "$tmp/out" 2>&1
}

# ---------- the tag ----------

version=$("$py" -c 'import json, sys; print(json.load(open(sys.argv[1], encoding="utf-8"))["version"])' "$toolkit/package.json" | tr -d '\r')
tag="v$version"; branch="guard/$tag"
tag_it() {
  main=$(g -C "$toolkit" ls-remote origin refs/heads/main 2>"$tmp/out" | cut -f 1)
  [ -n "$main" ] || { echo "toolkit: FAILED. GitHub does not give main: $(last)"; return 1; }
  why=""
  [ "$(git -C "$toolkit" rev-parse HEAD)" = "$main" ] || why="this folder is not main as it is on GitHub. Run: git switch main && git pull"
  [ -z "$(git -C "$toolkit" status --porcelain)" ] || why="this folder has changes that are not committed. Take a fresh clone"
  if [ -n "$why" ]; then
    echo "toolkit: STOP. $why"
    [ "$dry" = yes ] && return 0
    return 1
  fi
  if [ -n "$(g -C "$toolkit" ls-remote origin "refs/tags/$tag")" ]; then echo "toolkit: ALREADY. The tag $tag is there."; return 0; fi
  w g -C "$toolkit" push origin "$main:refs/tags/$tag" || { echo "toolkit: FAILED. The tag $tag: $(last)"; return 1; }
  [ "$dry" = yes ] || echo "toolkit: DONE. Tag $tag on $main."
}

# ---------- one repo ----------

clone() {   # into $tmp/<repo>
  case "$r" in *[!A-Za-z0-9._-]*|.|..) echo "$r: FAILED. Not a repo name."; return 1 ;; esac
  rm -rf "${tmp:?}/$r"
  g clone -q --depth 1 --branch main "$URL/$r.git" "$tmp/$r" > "$tmp/out" 2>&1 \
    || { echo "$r: FAILED. git clone: $(last)"; return 1; }
}

fail() { echo "$r: FAILED. $1"; return 1; }

request() {   # the pull request and its label, for the branch that is on GitHub
  at="repos/$OWNER/$r"
  title="Guard: toolkit $tag"
  body="Made by guard/update-all.sh of apcanario/toolkit: guard/install.py at $tag, verify.sh, nothing by hand. The label $LABEL lets the check guard pass; a new commit or an edit of this pull request removes it."
  w gh api -X POST "$at/pulls" -f "title=$title" -f "head=$branch" -f base=main -f "body=$body" --jq '"\(.number) \(.html_url)"' \
    || { fail "The branch $branch is pushed; the pull request: $(last)"; return 1; }
  made=$(last); number=${made%% *}; link=${made#* }
  [ "$dry" = yes ] && number="<number>"
  if ! gh api "$at/labels/$LABEL" >/dev/null 2>&1; then
    w gh api -X POST "$at/labels" -f "name=$LABEL" -f color=ff6b6b -f "description=Pedro read this change to the rules"
  fi
  note=""
  w gh api -X POST "$at/issues/$number/labels" -f "labels[]=$LABEL" || note=" Set the label $LABEL by hand."
  if [ "$dry" = yes ]; then echo "$r: DRY RUN. Nothing was changed."; else echo "$r: DONE. $link$note$ran"; fi
}

update() {
  clone || return 1
  cd "$tmp/$r" || return 1
  ran=""
  [ -f .agent/guard.lock ] || { fail "It has no guard yet: template/adopt.py first."; return 1; }
  if "$py" "$here/install.py" . --check > "$tmp/out" 2>&1; then echo "$r: ALREADY. It has the guard of toolkit $tag."; return 0; fi
  if [ -n "$(g ls-remote origin "refs/heads/$branch")" ]; then     # an earlier run
    link=$(gh api "repos/$OWNER/$r/pulls?head=$OWNER:$branch&state=open" --jq '.[0].html_url // ""' 2>/dev/null | tr -d '\r')
    if [ -n "$link" ]; then echo "$r: ALREADY. It waits for the merge: $link"; return 0; fi
    request; return
  fi
  git checkout -q -b "$branch"
  "$py" "$here/install.py" . > "$tmp/out" 2>&1 || { fail "install.py: $(last)"; return 1; }
  git add -A
  if ! sh scripts/guard/docs-check.sh > "$tmp/out" 2>&1; then      # the repo counts one of the files as source
    "$py" "$toolkit/template/adopt.py" . --log "guard of toolkit $tag" "\`guard/install.py\` of \`apcanario/toolkit\` $tag, through \`guard/update-all.sh\`: only the files that the toolkit owns." \
      > "$tmp/out" 2>&1 || { fail "The changelog: $(last)"; return 1; }
    git add -A
    sh scripts/guard/docs-check.sh > "$tmp/out" 2>&1 || { fail "$(last)"; return 1; }
  fi
  git commit -q -m "Guard: toolkit $tag" > "$tmp/out" 2>&1 || { fail "git commit: $(last)"; return 1; }
  if ! sh scripts/guard/verify.sh > "$tmp/out" 2>&1; then
    fail "verify.sh, nothing was pushed: $(tr -d '\r' < "$tmp/out" | grep '^FAIL ' | head -n 1 | cut -c 1-300)"; return 1
  fi
  ran=$(tr -d '\r' < "$tmp/out" | sed -n 's/^verify: OK, not run here: \(.*\) · seconds .*/ Not run here (the check gate runs it): \1./p')
  if [ "$dry" = yes ]; then git show --stat --format= HEAD | sed 's/^/ /'; fi
  w g push -q origin "HEAD:refs/heads/$branch" || { fail "git push: $(last)"; return 1; }
  request
}

pushes() {   # a workflow of the repo's own that pushes a branch: the ruleset would stop it
  for f in "$tmp/$r"/.github/workflows/*.yml "$tmp/$r"/.github/workflows/*.yaml; do
    [ -f "$f" ] || continue
    case "${f##*/}" in gate.yml|guard.yml|release.yml|full-nightly.yml|design-baselines.yml) continue ;; esac
    if grep -v '^ *#' "$f" | grep -E 'git( -C [^ ]+)? push|git-auto-commit-action|github-push-action' | grep -qv 'refs/tags\|--tags'; then
      echo "${f##*/}"; return 0
    fi
  done
  return 1
}

rules() {
  case "$(gh api "repos/$OWNER/$r" --jq .private 2>/dev/null | tr -d '\r')" in
    false) ;;
    true) echo "$r: SKIPPED. It is private: rulesets need a paid plan."; return 0 ;;
    *) fail "GitHub does not show this repo to you."; return 1 ;;
  esac
  clone || return 1
  if flow=$(pushes); then
    echo "$r: SKIPPED. Its workflow $flow pushes to the repo, and the ruleset would stop a push to main."; return 0
  fi
  if [ "$dry" = yes ]; then GUARD_OWNER="$OWNER" sh "$here/ruleset.sh" "$r"
  else GUARD_OWNER="$OWNER" sh "$here/ruleset.sh" --apply "$r"; fi
}

tag_it || exit 1
bad=0
for r in "$@"; do ( $mode ) < /dev/null || bad=1; done
exit $bad
