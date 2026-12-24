#!/bin/sh
# Each kind of the template from two commits of this repo: the files must be the same, apart from .copier-answers.yml and the pinned commit.
#   sh docs/plans/tpl-2/same.sh [<old> [<new>]]      default: origin/main and HEAD. Needs copier==9.19.1. Exit 1 on a difference.
set -e
top=$(git rev-parse --show-toplevel) out=$(mktemp -d)
trap 'rm -r "$out"' EXIT
make() { # <side> <name> <answers...>
  side=$1 name=$2; shift 2
  python3 -m copier copy --trust --defaults --quiet --skip-tasks --vcs-ref HEAD -d name=scratch -d "title=It's" -d 'description=A "line"' "$@" "$out/$side.git" "$out/$side/$name" 2> "$out/$side.err" || { cat "$out/$side.err"; exit 1; }
}
for side in old new; do
  ref=$(git -C "$top" rev-parse "$([ $side = old ] && echo "${1:-origin/main}" || echo "${2:-HEAD}")^{commit}")
  git init -q -b main "$out/$side.git" && git -C "$out/$side.git" fetch -q --depth 1 "$top" "$ref" && git -C "$out/$side.git" checkout -q -B main FETCH_HEAD
  make $side page; make $side page-android -d 'targets=[web, android]'; make $side only-android -d 'targets=[android]'
  make $side old-repo -d adopt=true; make $side old-android -d adopt=true -d 'targets=[web, android]'
  make $side app -d kind=app; make $side app-look -d kind=app -d look=esc
  make $side app-all -d kind=app -d 'engines=[clock, haptics, pitch, random, sound-start, stage, wake-lock]' -d look=rcl -d 'targets=[web, android]'
  if grep -q '": engine$' "$out/$side.git/copier.yml"; then
    make $side site -d kind=site; make $side site-look -d kind=site -d look=esc; make $side engine -d kind=engine
  fi
  find "$out/$side" -name package.json -exec sed -i 's/toolkit#[0-9a-f]\{40\}/toolkit#COMMIT/' {} +
done
[ -d "$out/old/site" ] || rm -r "$out/new/site" "$out/new/site-look" "$out/new/engine"      # the old side has not got them
diff -r -x .copier-answers.yml "$out/old" "$out/new" && echo "the same: $(ls "$out/old" | wc -l) products, $(find "$out/old" -type f | wc -l) files"
