#!/usr/bin/env bash
# A cancelled run may have no history artifact. Keep looking on master.
set -eu
workflow=$1
event=$2
artifact=$3
out=$4
runs=$(gh run list --workflow "$workflow" --branch master --event "$event" --limit 10 \
  --json databaseId,status --jq '.[] | select(.status=="completed") | .databaseId') || {
  echo '::notice::Previous history unavailable'
  exit 0
}
for previous in $runs; do
  if [[ "$previous" == "$GITHUB_RUN_ID" ]]; then continue; fi
  if gh run download "$previous" -n "$artifact" -D "$out"; then exit 0; fi
done
echo '::notice::No recent history artifact'
