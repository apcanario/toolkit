#!/bin/sh
# Sets the rules of `main` on GitHub. For Pedro, on the laptop, with his own `gh` login (Git Bash or Linux).
#   sh guard/ruleset.sh ram                 dry run: reads GitHub, prints the plan, writes nothing
#   sh guard/ruleset.sh --apply ram rdr     writes. Run it again at any time: it updates the same ruleset.
# One line per repo. Exit 1 if a repo was refused or failed.
OWNER="${GUARD_OWNER:-apcanario}"
NAME="guard-main"
APP=15368   # GitHub Actions: only a check from Actions counts, not a status that a token wrote

apply=no
if [ "$1" = "--apply" ]; then apply=yes; shift; fi
if [ $# -eq 0 ]; then echo "Usage: sh guard/ruleset.sh [--apply] <repo> [<repo> ...]"; exit 2; fi
case "$*" in *--*) echo "Unknown option. --apply must come first."; exit 2 ;; esac
gh api user --jq .login >/dev/null 2>&1 || { echo "gh is not logged in. Run: gh auth login"; exit 2; }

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

has_job() {   # repo, name: is the job on main?
  gh api -H "Accept: application/vnd.github.raw+json" "repos/$OWNER/$1/contents/.github/workflows/$2.yml?ref=main" \
    2>/dev/null | tr -d '\r' | grep -q "^  $2:\$"
}

one() {
  r=$1
  private=$(gh api "repos/$OWNER/$r" --jq .private 2>/dev/null | tr -d '\r')
  case "$private" in
    false) ;;
    true) echo "$r: REFUSED. It is private: rulesets need a paid plan."; return 1 ;;
    *) echo "$r: FAILED. GitHub does not show this repo to you."; return 1 ;;
  esac
  for job in gate guard; do
    has_job "$r" "$job" || {
      echo "$r: REFUSED. No job '$job' on main yet: the rule would block every merge. Merge the guard first."; return 1; }
  done
  id=$(gh api "repos/$OWNER/$r/rulesets?includes_parents=false" --jq ".[] | select(.name == \"$NAME\") | .id" 2>/dev/null) \
    || { echo "$r: FAILED. GitHub does not show the rulesets."; return 1; }
  id=$(printf '%s' "$id" | tr -d '\r' | head -n 1)
  others=$(gh api "repos/$OWNER/$r/rulesets?includes_parents=false" \
    --jq "[.[] | select(.name != \"$NAME\") | .name] | join(\", \")" 2>/dev/null | tr -d '\r')
  [ -n "$others" ] && echo "$r: NOTE. Other rulesets stay active and add to this one: $others"
  gh api "repos/$OWNER/$r/branches/main/protection" >/dev/null 2>&1 \
    && echo "$r: NOTE. Classic branch protection on main stays active."
  if [ -n "$id" ]; then method=PUT; path="repos/$OWNER/$r/rulesets/$id"; verb=update
  else method=POST; path="repos/$OWNER/$r/rulesets"; verb=create; fi
  if [ "$apply" = no ]; then
    echo "$r: DRY RUN. Would $verb ruleset '$NAME' on main (pull request, 0 approvals; no force push; no deletion;" \
      "checks gate + guard from GitHub Actions), the label guard-change, and secret scanning with push protection."
    return 0
  fi
  if ! err=$(rules | gh api -X "$method" "$path" --input - 2>&1 >/dev/null); then
    echo "$r: FAILED to $verb the ruleset. $err"; return 1
  fi
  gh api "repos/$OWNER/$r/labels" -f name=guard-change -f color=ff6b6b \
    -f description="Pedro read this change to the rules" >/dev/null 2>&1
  gh api "repos/$OWNER/$r/labels/guard-change" >/dev/null 2>&1 && label="label OK" || label="label NOT made"
  if echo '{"security_and_analysis": {"secret_scanning": {"status": "enabled"},
      "secret_scanning_push_protection": {"status": "enabled"}}}' \
      | gh api -X PATCH "repos/$OWNER/$r" --input - >/dev/null 2>&1; then
    scan="secret scanning ON"
  else
    scan="secret scanning NOT set (Settings, Advanced Security)"
  fi
  echo "$r: DONE. Ruleset '$NAME' ${verb}d, $label, $scan."
}

bad=0
for r in "$@"; do one "$r" || bad=1; done
[ "$apply" = no ] && echo "Nothing was written. To write: sh guard/ruleset.sh --apply $*"
exit $bad
