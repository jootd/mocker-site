#!/bin/sh
# Builds the page into ./dist.
set -eu
cd "$(dirname "$0")"
rm -rf dist
cp -R src dist
touch dist/.nojekyll
# A new address for changed files, so browsers don't keep old ones.
for f in style.css page.js; do
	sum=$(cksum <"src/$f" | cut -d' ' -f1)
	sed "s/\"$f\"/\"$f?v=$sum\"/" dist/index.html >dist/new && mv dist/new dist/index.html
done
du -sh dist
