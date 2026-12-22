#!/bin/sh
# Sets the rules of `main` on GitHub. For Pedro, on the laptop, with his own `gh` login (Git Bash or Linux).
#   sh guard/ruleset.sh ram                 dry run: reads GitHub, prints each call, changes nothing
#   sh guard/ruleset.sh --apply ram rdr     does it. Run it again at any time: it updates the same things.
#   sh guard/ruleset.sh --apply --no-ruleset x   all but the ruleset: for a repo with a workflow that pushes to main
# In this order: 1. a policy that lets guard.yml run (GitHub blocks pull_request_target in public repos by default);
# 2. a test pull request that proves it, closed again; 3. only then the ruleset, the label, secret scanning.
# Exit 1 if a repo was refused or failed.
OWNER="${GUARD_OWNER:-apcanario}"
NAME="guard-main"
POLICY="allow-guard"
FLOW=".github/workflows/guard.yml"
PROBE="guard-probe"          # the branch of the test pull request
APP=15368                    # GitHub Actions: only a check from Actions counts, not a status that a token wrote
VERSION="X-GitHub-Api-Version: 2026-03-10"     # the version that documents the policies
PAUSE="${GUARD_PAUSE:-5}"    # seconds between two looks at the checks, 24 looks at most
export MSYS_NO_PATHCONV=1    # Git Bash must not rewrite an argument as a Windows path

apply=no
if [ "$1" = "--apply" ]; then apply=yes; shift; fi
ruleset=yes; flag=""
if [ "$1" = "--no-ruleset" ]; then ruleset=no; flag="--no-ruleset "; shift; fi
if [ $# -eq 0 ]; then echo "Usage: sh guard/ruleset.sh [--apply] [--no-ruleset] <repo> [<repo> ...]"; exit 2; fi
case "$*" in *--*) echo "Unknown option. --apply must come first."; exit 2 ;; esac
gh api user --jq .login >/dev/null 2>&1 || { echo "gh is not logged in. Run: gh auth login"; exit 2; }
scopes=$(gh api -i user 2>/dev/null | tr -d '\r' | sed -n 's/^[Xx]-[Oo][Aa]uth-[Ss]copes: *//p')
case ",$scopes," in
  ,,|*[\ ,]repo,*) ;;         # no header: a fine-grained token, which GitHub checks at each call
  *) echo "Your gh login has no scope 'repo'. Run: gh auth refresh -h github.com -s repo"; exit 2 ;;
esac

rules() {
  cat <<JSON
{"name": "$NAME", "target": "branch", "enforcement": "active", "bypass_actors": [],
 "conditions": {"ref_name": {"include": ["refs/heads/main"], "exclude": []}},
 "rules": [
  {"type": "deletion"},
  {"type": "non_fast_forward"},
  {"type": "pull_request", "parameters": {"required_approving_review_count": 0,
    "dismiss_stale_reviews_on_push": false, "require_code_owner_review": false,
    "require_last_push_approval": false, "required_review_thread_resolution": false}},
  {"type": "required_status_checks", "parameters": {"strict_required_status_checks_policy": false,
    "required_status_checks": [{"context": "gate", "integration_id": $APP},
                               {"context": "guard", "integration_id": $APP}]}}]}
JSON
}

policy() {   # an allow list for one file. guard.yml has one event; no other workflow is named, so none is touched
  cat <<JSON
{"name": "$POLICY", "enforcement": "active",
 "conditions": {"workflow_path": {"include": ["$FLOW"], "exclude": []}},
 "rules": [{"type": "restrict_action_events", "parameters": {"allowed_events": ["pull_request_target"]}}]}
JSON
}

scanning() {
  echo '{"security_and_analysis": {"secret_scanning": {"status": "enabled"},'
  echo ' "secret_scanning_push_protection": {"status": "enabled"}}}'
}

api() {
  case "$*" in *actions/policies*) set -- -H "$VERSION" "$@" ;; esac
  gh api "$@"
}

read_api() { api "$@" 2>/dev/null | tr -d '\r'; }

send() {   # method, path, [jq]; the body on stdin. Dry run: print it. Else: the answer in $got, an error in $err
  body=$(cat)
  if [ "$apply" = no ]; then
    echo "  would send: $1 $2 $(printf '%s' "$body" | tr -s ' \n' ' ')"
    got=""; return 0
  fi
  if got=$(printf '%s' "$body" | api -X "$1" "$2" --input - --jq "${3:-.id}" 2>&1); then
    got=$(printf '%s' "$got" | tr -d '\r'); return 0
  fi
  # the answer and the message of gh come in any order: take the message
  err=$(printf '%s\n' "$got" | tr -d '\r' | grep '^gh: ' | head -n 1)
  [ -n "$err" ] || err=$(printf '%s' "$got" | tr -d '\r\n' | cut -c 1-300)
  return 1
}

has_job() {   # repo, name: is the job on main?
  read_api -H "Accept: application/vnd.github.raw+json" "repos/$OWNER/$1/contents/.github/workflows/$2.yml?ref=main" \
    | grep -q "^  $2:\$"
}

# What this run must take back when it stops half way, also on Ctrl-C.
at=""; probe_pr=""; probe_on=""; drop_policy=""
cleanup() {
  [ -n "$probe_pr" ] && { gh api -X PATCH "$at/pulls/$probe_pr" -f state=closed >/dev/null 2>&1 \
    || echo "$r: Close the test pull request $probe_pr by hand."; }
  [ -n "$probe_on" ] && { gh api -X DELETE "$at/git/refs/heads/$PROBE" >/dev/null 2>&1 \
    || echo "$r: Delete the branch $PROBE by hand."; }
  [ -n "$drop_policy" ] && { api -X DELETE "$at/actions/policies/$drop_policy" >/dev/null 2>&1 \
    && echo "$r: The policy '$POLICY' is removed again." \
    || echo "$r: Delete the policy '$POLICY' by hand (Settings, Actions, Policies)."; }
  probe_pr=""; probe_on=""; drop_policy=""
}
trap cleanup EXIT
trap 'exit 130' INT TERM

stop() {   # one plain line that Pedro can send on
  cleanup
  echo "$r: STOP. $1 The ruleset was not touched. Send this line to Claude."
  return 1
}

allow() {   # step 1
  id=$(read_api "$at/actions/policies?per_page=100" --jq \
    "\"list:\" + ([.policies[] | select(.source_type == \"Repository\" and .name == \"$POLICY\") | .id | tostring] | first // \"\")")
  case "$id" in
    list:*) id=${id#list:} ;;
    *) stop "GitHub does not show the Actions policies of this repo (are you its owner?)."; return 1 ;;
  esac
  if [ -n "$id" ]; then
    send PUT "$at/actions/policies/$id" <<JSON || { stop "GitHub refused the policy: $err."; return 1; }
$(policy)
JSON
  else
    send POST "$at/actions/policies" <<JSON || { stop "GitHub refused the policy: $err."; return 1; }
$(policy)
JSON
    id=$got; drop_policy=$got
  fi
  [ "$apply" = no ] && return 0
  # Read it back. A policy with a wider reach could stop the other workflows, so then it goes away at once.
  have=$(read_api "$at/actions/policies/$id" --jq '[.enforcement, (.conditions.workflow_path.include // [] | join(",")),
    (.conditions.workflow_path.exclude // [] | join(",")),
    ([.rules[] | .type + "=" + (.parameters.allowed_events // [] | join(","))] | join(","))] | join("|")')
  [ "$have" = "active|$FLOW||restrict_action_events=pull_request_target" ] && return 0
  drop_policy=$id
  stop "GitHub stored another policy than the one I sent: $have."
}

prove() {   # step 2
  if [ "$apply" = yes ]; then
    main=$(read_api "$at/git/ref/heads/main" --jq .object.sha)
    gh api -X DELETE "$at/git/refs/heads/$PROBE" >/dev/null 2>&1     # left over from a run that was killed
  else main="<main>"; fi
  send POST "$at/git/refs" <<JSON || { stop "I could not make the test branch: $err."; return 1; }
{"ref": "refs/heads/$PROBE", "sha": "$main"}
JSON
  [ "$apply" = yes ] && probe_on=yes
  send PUT "$at/contents/docs/guard-probe.md" .commit.sha <<JSON || { stop "I could not write the test file: $err."; return 1; }
{"message": "guard probe, never merge", "branch": "$PROBE", "content": "R3VhcmQgcHJvYmUsIG5ldmVyIG1lcmdlLgo="}
JSON
  head=$got
  send POST "$at/pulls" .number <<JSON || { stop "I could not open the test pull request: $err."; return 1; }
{"title": "guard probe, never merge", "head": "$PROBE", "base": "main", "body": "guard/ruleset.sh closes it in 2 minutes."}
JSON
  probe_pr=$got
  if [ "$apply" = no ]; then
    echo "  would wait, 2 minutes at most, for the checks guard (green) and gate; then close it and delete the branch"
    return 0
  fi
  echo "$r: Test pull request $probe_pr is open. I wait for its checks, 2 minutes at most."
  guard=""; gate=""; n=0
  while [ $n -lt 24 ]; do
    n=$((n + 1)); sleep "$PAUSE"
    seen=$(read_api "$at/commits/$head/check-runs?per_page=100" \
      --jq ".check_runs[] | select(.app.id == $APP) | .name + \"=\" + (.conclusion // \"waiting\")")
    guard=$(printf '%s\n' "$seen" | sed -n 's/^guard=//p' | head -n 1)
    gate=$(printf '%s\n' "$seen" | sed -n 's/^gate=//p' | head -n 1)
    case "$guard" in ""|waiting) ;; *) [ -n "$gate" ] && break ;; esac
  done
  if [ -z "$gate" ]; then
    drop_policy=$id      # the policy may have stopped the other workflows
    stop "The check 'gate' did not start on the test pull request (guard: ${guard:-no check})."; return 1
  fi
  if [ "$guard" != success ]; then
    run=$(read_api "$at/actions/workflows/guard.yml/runs?per_page=1" --jq '.workflow_runs[0].conclusion // "none"')
    stop "The check 'guard' is not green on the test pull request (check: ${guard:-none}, last run: ${run:-none})."; return 1
  fi
  drop_policy=""
  cleanup
}

one() {
  r=$1; at="repos/$OWNER/$r"
  case "$(read_api "$at" --jq .private)" in
    false) ;;
    true) echo "$r: REFUSED. It is private: rulesets need a paid plan."; return 1 ;;
    *) echo "$r: FAILED. GitHub does not show this repo to you."; return 1 ;;
  esac
  for job in gate guard; do
    has_job "$r" "$job" || {
      echo "$r: REFUSED. No job '$job' on main yet: the rule would block every merge. Merge the guard first."; return 1; }
  done
  rule=$(read_api "$at/rulesets?includes_parents=false" --jq "\"list:\" + ([.[] | select(.name == \"$NAME\") | .id | tostring] | first // \"\")")
  case "$rule" in
    list:*) rule=${rule#list:} ;;
    *) echo "$r: FAILED. GitHub does not show the rulesets."; return 1 ;;
  esac
  others=$(read_api "$at/rulesets?includes_parents=false" --jq "[.[] | select(.name != \"$NAME\") | .name] | join(\", \")")
  [ -n "$others" ] && echo "$r: NOTE. Other rulesets stay active and add to this one: $others"
  gh api "$at/branches/main/protection" >/dev/null 2>&1 \
    && echo "$r: NOTE. Classic branch protection on main stays active."
  [ "$apply" = no ] && echo "$r: DRY RUN."

  allow || return 1
  prove || return 1

  if [ $ruleset = no ]; then
    verb="NOT set, because a workflow of this repo pushes to main: a red check does not block a merge here"
    [ -n "$rule" ] && verb="was there before and was not changed"
  else
  if [ -n "$rule" ]; then method=PUT; path="$at/rulesets/$rule"; verb=updated
  else method=POST; path="$at/rulesets"; verb=created; fi
  send $method "$path" <<JSON || { echo "$r: FAILED. The policy works, but GitHub refused the ruleset: $err"; return 1; }
$(rules)
JSON
  fi
  label="label OK"
  read_api "$at/labels/guard-change" --jq .name | grep -q '^guard-change$' || send POST "$at/labels" <<'JSON' || label="label NOT made"
{"name": "guard-change", "color": "ff6b6b", "description": "Pedro read this change to the rules"}
JSON
  scan="secret scanning ON"
  send PATCH "$at" <<JSON || scan="secret scanning NOT set (Settings, Advanced Security)"
$(scanning)
JSON
  [ "$apply" = no ] && return 0
  echo "$r: DONE. guard runs (proved), ruleset '$NAME' $verb, $label, $scan."
}

bad=0
for r in "$@"; do one "$r" || bad=1; done
[ "$apply" = no ] && echo "Nothing was changed. To do it: sh guard/ruleset.sh --apply $flag$*"
exit $bad
