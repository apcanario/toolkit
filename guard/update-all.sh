#!/bin/sh
# Brings the guard of this toolkit to many repos: one branch and one pull request in each. For Pedro, on the laptop,
# with his own `gh` login (Git Bash or Linux; needs git, gh, Python 3.11+). Nothing is merged and nothing is forced.
#   sh guard/update-all.sh ram rdr             a pull request in each repo that is behind
#   sh guard/update-all.sh --rules ram rdr     after the merges: `ruleset.sh --apply` for each public repo
#   --dry-run (first)                          clones and checks in a temporary folder, prints each write, makes none
# First, in both modes: the tag vX.Y.Z of this toolkit, when GitHub does not have it.
# One line for each repo: DONE with the link, ALREADY, SKIPPED, REFUSED or FAILED with the reason. Exit 1 if one failed.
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
export PYTHONUTF8=1 PYTHONDONTWRITEBYTECODE=1 GIT_TERMINAL_PROMPT=0
for p in git gh; do command -v $p >/dev/null 2>&1 || { echo "$p is not installed."; exit 2; }; done

tmp=$(mktemp -d) || exit 2
trap 'cd / && rm -rf "$tmp"' EXIT
trap 'exit 130' INT TERM

g() { git -c credential.helper= -c 'credential.helper=!gh auth git-credential' "$@"; }   # the login of gh, never printed
last() {   # why a command failed: the message of gh, else the last line
  { tr -d '\r' < "$tmp/out" | grep '^gh: ' || tr -d '\r' < "$tmp/out" | grep -v '^ *$'; } | tail -n 1 | cut -c 1-200
}
if ! gh api user --jq .login > "$tmp/out" 2>&1; then
  if grep -q 'HTTP 401\|gh auth login' "$tmp/out"; then echo "gh is not logged in. Run: gh auth login"
  else echo "GitHub does not answer (no network?): $(last)"; fi
  exit 2
fi
if ! python3 -c 'import tomllib' >/dev/null 2>&1; then     # Windows: the gate of a repo starts `python3`, and it is not there
  real=$("$py" -c 'import sys; print(sys.executable)' | tr -d '\r')
  mkdir "$tmp/bin"
  printf '#!/bin/sh\nexec "%s" "$@"\n' "$real" > "$tmp/bin/python3"      # for sh
  printf '@"%s" %%*\r\n' "$real" > "$tmp/bin/python3.cmd"                # for a program of Windows
  chmod +x "$tmp/bin/python3"
  PATH="$tmp/bin:$PATH"; export PATH
fi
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
  # an annotated tag has two lines: the one with ^{} is the commit
  at=$(g -C "$toolkit" ls-remote origin "refs/tags/$tag" "refs/tags/$tag^{}" | sort -k 2 | tail -n 1 | cut -f 1)
  if [ "$at" = "$main" ]; then echo "toolkit: ALREADY. The tag $tag is there."; return 0; fi
  if [ -n "$at" ] && [ $mode = rules ]; then echo "toolkit: NOTE. main is not at the tag $tag. --rules writes no guard file, so it goes on."; return 0; fi
  if [ -n "$at" ]; then
    echo "toolkit: STOP. The tag $tag is at $at, and main is at $main. The toolkit needs a new version first. Send this line to Claude."
    return 1
  fi
  w g -C "$toolkit" push origin "$main:refs/tags/$tag" || { echo "toolkit: FAILED. The tag $tag: $(last)"; return 1; }
  [ "$dry" = yes ] || echo "toolkit: DONE. Tag $tag on $main."
}

# ---------- one repo ----------

clone() {   # into $tmp/<repo>
  case "$r" in *[!A-Za-z0-9._-]*|.|..) echo "$r: FAILED. Not a repo name."; return 1 ;; esac
  rm -rf "${tmp:?}/$r"
  # no change of line ends: Git for Windows would make some, and warn
  g clone -q -c core.autocrlf=false -c core.safecrlf=false --depth 1 --branch main "$URL/$r.git" "$tmp/$r" > "$tmp/out" 2>&1 \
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

why() {   # the first failure of verify.sh with its reason. A test of a data repo can print a private name: then no reason
  hidden=$("$py" -c 'import sys; sys.path.insert(0, sys.argv[1]); import gate; print(len(gate.data_folders(".")))' "$toolkit/gate" 2>/dev/null | tr -d '\r')
  tr -d '\r' < "$tmp/out" | awk -v hidden="${hidden:-1}" '
    /^(note|verify): / { exit }
    /^FAIL / { if (first) exit; first = $0; next }
    first && NF { if (!next_) next_ = $0; if (!reason && /Error:|Error \[|ERROR|FAIL|[Ff]ailed|not ok|✖|refused|has no/) reason = $0 }
    END { sub(/^ +/, "", next_); sub(/^ +/, "", reason)
          print substr(first, 1, 300) (!next_ ? "" : hidden != "0" ? " (the reason is not shown: paths.data)" : " | " substr(reason ? reason : next_, 1, 300)) }'
}

update() {
  clone || return 1
  cd "$tmp/$r" || return 1
  ran=""
  [ -f .agent/guard.lock ] || { fail "It has no guard yet: template/adopt.py first."; return 1; }
  if "$py" "$here/install.py" . --check > "$tmp/out" 2>&1; then echo "$r: ALREADY. It has the guard of toolkit $tag."; return 0; fi
  old=""
  if [ -n "$(g ls-remote origin "refs/heads/$branch")" ]; then     # an earlier run
    g fetch -q --depth 1 origin "refs/heads/$branch" > "$tmp/out" 2>&1 || { fail "git fetch: $(last)"; return 1; }
    old=$(git rev-parse FETCH_HEAD)
    link=$(gh api "repos/$OWNER/$r/pulls?head=$OWNER:$branch&state=open" --jq '.[0].html_url // ""' 2>"$tmp/out") || { fail "The open pull requests: $(last)"; return 1; }
    link=$(printf '%s' "$link" | tr -d '\r')
    if [ -n "$link" ]; then
      git checkout -q "$old"
      if "$py" "$here/install.py" . --check > "$tmp/out" 2>&1; then echo "$r: ALREADY. It waits for the merge: $link"; return 0; fi
      fail "The open pull request $link has other guard files than this toolkit. Close it, then run this again."; return 1
    fi
  fi
  git checkout -q -b "$branch"
  "$py" "$here/install.py" . > "$tmp/out" 2>&1 || { fail "install.py: $(last)"; return 1; }
  git add -A > "$tmp/out" 2>&1
  if ! sh scripts/guard/docs-check.sh > "$tmp/out" 2>&1; then      # the repo counts one of the files as source
    "$py" "$toolkit/template/adopt.py" . --log "guard of toolkit $tag" "\`guard/install.py\` of \`apcanario/toolkit\` $tag, through \`guard/update-all.sh\`: only the files that the toolkit owns." \
      > "$tmp/out" 2>&1 || { fail "The changelog: $(last)"; return 1; }
    git add -A > "$tmp/out" 2>&1
    sh scripts/guard/docs-check.sh > "$tmp/out" 2>&1 || { fail "$(last)"; return 1; }
  fi
  git commit -q -m "Guard: toolkit $tag" > "$tmp/out" 2>&1 || { fail "git commit: $(last)"; return 1; }
  if [ -n "$old" ]; then
    if [ "$(git rev-parse "HEAD^{tree}")" = "$(git rev-parse "$old^{tree}")" ]; then request; return; fi
    # made again on top of main. The old branch is a parent too, so the push is a plain one, never by force
    new=$(git commit-tree "HEAD^{tree}" -p "$old" -p origin/main -m "Guard: toolkit $tag, made again on main") || { fail "git commit-tree"; return 1; }
    git reset -q --soft "$new"
  fi
  if ! sh scripts/guard/verify.sh > "$tmp/out" 2>&1; then
    fail "verify.sh, nothing was pushed: $(why)"; return 1
  fi
  ran=$(tr -d '\r' < "$tmp/out" | sed -n 's/^verify: OK, not run here: \(.*\) · seconds .*/ Not run here (the check gate runs it): \1./p')
  if [ "$dry" = yes ]; then git diff --stat origin/main HEAD | sed 's/^/ /'; fi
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

sum() { echo "  $r: guard $1" >> "$tmp/sum"; }     # for the summary at the end of --rules

rules() {
  case "$(gh api "repos/$OWNER/$r" --jq .private 2>/dev/null | tr -d '\r')" in
    false) ;;
    true) echo "$r: SKIPPED. It is private: rulesets need a paid plan."; sum "not proved to start (private, skipped)"; return 0 ;;
    *) fail "GitHub does not show this repo to you."; sum "NOT proved to start"; return 1 ;;
  esac
  clone || { sum "NOT proved to start"; return 1; }
  if ! ( cd "$tmp/$r" && "$py" "$here/install.py" . --check ) > "$tmp/out" 2>&1; then
    echo "$r: REFUSED. main does not have the guard of toolkit $tag. Merge the guard pull request first."
    sum "NOT proved to start (its pull request is not merged)"; return 1
  fi
  set -- "$r"; also="ruleset on main"
  if flow=$(pushes); then
    echo "$r: NOTE. Its workflow $flow pushes to the repo, and a ruleset would stop a push to main. It gets all but the ruleset."
    set -- --no-ruleset "$r"; also="no ruleset on main ($flow pushes)"
  fi
  if [ "$dry" = yes ]; then GUARD_OWNER="$OWNER" sh "$here/ruleset.sh" "$@"; return; fi
  GUARD_OWNER="$OWNER" sh "$here/ruleset.sh" --apply "$@" 2>&1 | tee "$tmp/rules"
  if grep -q "^$r: DONE\. guard runs (proved)" "$tmp/rules"; then sum "proved to start, $also"
  else sum "NOT proved to start, or a step failed: see its line above"; return 1; fi
}

tag_it || exit 1
bad=0
for r in "$@"; do ( $mode ) < /dev/null || bad=1; done
if [ -f "$tmp/sum" ] && [ "$dry" = no ]; then echo "SUMMARY"; cat "$tmp/sum"; fi
exit $bad
