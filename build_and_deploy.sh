#!/usr/bin/env bash
set -euo pipefail

# Prepare the parallel V1 deployment. Leave the existing V2 beta in place.
pages=${1:-../HyruleWarriorsHelper-gh-pages}
if [[ $(git -C "$pages" branch --show-current) != gh-pages || ! -s "$pages/docs/v2/index.html" ]]; then
  echo "Expected a gh-pages worktree with docs/v2 at $pages" >&2
  exit 1
fi
if [[ -n $(git -C "$pages" status --porcelain -- docs) ]]; then
  echo "Review pending changes in $pages/docs before building." >&2
  exit 1
fi

npm run build-ghpages
npm run build -- --output-path dist/gh-pages/v1 --base-href /HyruleWarriorsHelper/v1/
cp src/404.html dist/gh-pages/404.html
cp -R dist/gh-pages/. "$pages/docs/"
git -C "$pages" status --short -- docs
