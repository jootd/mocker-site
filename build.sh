#!/bin/sh
# Builds the site into ./dist.
set -eu
cd "$(dirname "$0")"
rm -rf dist
cp -R src dist
touch dist/.nojekyll
node build-docs.mjs
# A new address for changed files, so browsers don't keep old ones.
for path in style.css page.js docs/docs.css docs/docs.js; do
	f=$(basename "$path")
	sum=$(cksum <"src/$path" | cut -d' ' -f1)
	for page in "dist/$(dirname "$path")"/*.html; do
		sed "s/\"$f\"/\"$f?v=$sum\"/" "$page" >dist/new && mv dist/new "$page"
	done
done
du -sh dist
