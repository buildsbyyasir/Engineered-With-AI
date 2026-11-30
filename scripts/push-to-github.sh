#!/usr/bin/env bash
set -euo pipefail

REPO_URL="${1:-}"
if [[ -z "$REPO_URL" ]]; then
  echo "Usage: bash scripts/push-to-github.sh https://github.com/USERNAME/Engineered With AI.git"
  echo "Create an empty GitHub repository named Engineered With AI first, then pass its HTTPS or SSH URL."
  exit 2
fi

if [[ ! -d .git ]]; then
  git init
fi
git branch -M main
git add .
if ! git diff --cached --quiet; then
  git commit -m "Initial Engineered With AI SaaS MVP"
fi
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi
git push -u origin main
