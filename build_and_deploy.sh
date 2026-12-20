#!/usr/bin/env bash
set -euo pipefail

# Only update the archived V1 site. V2 owns the project root and 404 page.
pages=${1:-../HyruleWarriorsHelper-gh-pages}
if [[ $(git -C "$pages" branch --show-current) != gh-pages || ! -s "$pages/docs/v1/index.html" ]]; then
  echo "Expected a gh-pages worktree with docs/v1 at $pages" >&2
  exit 1
fi
if [[ -n $(git -C "$pages" status --porcelain -- docs/v1) ]]; then
  echo "Review pending changes in $pages/docs/v1 before building." >&2
  exit 1
fi

npm run build-ghpages
cp -R dist/gh-pages/v1/. "$pages/docs/v1/"
git -C "$pages" status --short -- docs/v1
