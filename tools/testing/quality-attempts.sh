#!/usr/bin/env bash
# A missing artifact cannot tell us whether a matrix leg was scheduled again.
set -eu
mkdir -p tmp
for ((n=2; n<=GITHUB_RUN_ATTEMPT; n++)); do
  gh api --paginate --slurp "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/attempts/$n/jobs?per_page=100" > "tmp/attempt-$n.json"
done
