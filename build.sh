#!/bin/sh
# Builds the site into ./dist.
set -eu
cd "$(dirname "$0")"
rm -rf dist
cp -R src dist
touch dist/.nojekyll
# A new address for changed files, so browsers don't keep old ones.
for path in style.css page.js docs/docs.css docs/docs.js; do
	f=$(basename "$path")
	page=dist/$(dirname "$path")/index.html
	sum=$(cksum <"src/$path" | cut -d' ' -f1)
	sed "s/\"$f\"/\"$f?v=$sum\"/" "$page" >dist/new && mv dist/new "$page"
done
du -sh dist
