#!/bin/sh
# Builds the page and puts it on the gh-pages branch, which GitHub Pages serves.
set -eu
cd "$(dirname "$0")"
[ -z "$(git status --porcelain)" ] || { echo "Commit your changes first." >&2; exit 1; }
./build.sh
index=$(mktemp -d)/index
trap 'rm -rf "$(dirname "$index")"' EXIT
GIT_INDEX_FILE=$index git --work-tree=dist add -A -f .
tree=$(GIT_INDEX_FILE=$index git write-tree)
git fetch -q origin gh-pages 2>/dev/null && parent="-p FETCH_HEAD" || parent=
# shellcheck disable=SC2086
commit=$(git commit-tree "$tree" $parent -m "Publish $(git rev-parse --short HEAD)")
git push origin "$commit:refs/heads/gh-pages"
