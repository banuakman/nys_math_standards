#!/usr/bin/env bash
# Builds the private site (decision 25) with the question images.
# Usage: bash web/scripts/build-private.sh <path to a checkout of nys_math_questions_content>
# On Cloudflare (docs/2026-12-20-private-site-setup.md) the build runs in the content repository,
# which clones this public repository into ./site first.
set -euo pipefail

content="$(cd "${1:?give the path to the content repository checkout}" && pwd)"
repo="$(cd "$(dirname "$0")/../.." && pwd)"

test -f "$content/questions.json" || { echo "No questions.json in $content" >&2; exit 1; }
cd "$repo"
npm ci --no-audit --no-fund
QB_QUESTION_CONTENT="$content" NEXT_TELEMETRY_DISABLED=1 npm run build -w web
echo "Private site built in $repo/web/out"
