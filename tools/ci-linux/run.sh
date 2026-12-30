#!/usr/bin/env bash
set -eu

parallel=1
case "${1:-}" in
  prerelease|engines) export QUARELLE_RUN_ID="$(cat /proc/sys/kernel/random/uuid)" ;;
  ci|verify-release|verify-coverage)
    parallel=${QUARELLE_PARALLEL:-2}
    [[ "$parallel" =~ ^[1-4]$ ]] || { echo "Expected QUARELLE_PARALLEL=1..4" >&2; exit 2; }
    export QUARELLE_RUN_ID="$(cat /proc/sys/kernel/random/uuid)"
    if (( parallel > 1 )); then export VITEST_MAX_WORKERS=2; fi
    ;;
esac
export QUARELLE_RUN_ID="${QUARELLE_RUN_ID:-manual}"
[[ "$QUARELLE_RUN_ID" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 2
base=node_modules/.cache/contrast-reports
export QUARELLE_TIMING_DIR="$base/$QUARELLE_RUN_ID"
mkdir -p "$QUARELLE_TIMING_DIR"
echo "Test reports: $QUARELLE_TIMING_DIR"
if [[ ${1:-} == ci || ${1:-} == verify-release || ${1:-} == verify-coverage ]]; then
  # Freeze the previous successful profile for the whole graph, including merge.
  export QUARELLE_TIMING_PROFILE="$QUARELLE_TIMING_DIR/input.json"
  if [[ -f $base/latest.json ]]; then
    cp "$base/latest.json" "$QUARELLE_TIMING_PROFILE"
  else
    cp tools/testing/shard-profile.json "$QUARELLE_TIMING_PROFILE"
  fi
fi

# Keep existing entry points for targeted runs. The graph owns all checks.
case "${1:-}" in
  ci|prerelease|verify-release|verify-coverage) target=$1 ;;
  checks) target=ci-static,ci-packages ;;
  apps) target=ci-apps ;;
  engines) target=ci-browsers ;;
  merge) exec node tools/testing/ci-shard.mjs merge ;;
  [1-8]) target=ci-shard-$1 ;;
  *) echo 'Usage: run.sh {ci|prerelease|verify-release|verify-coverage|apps|1|2|3|4|merge|engines|checks}' >&2; exit 2 ;;
esac

if [[ $target == prerelease || $target == verify-release || $target == verify-coverage ]]; then
  node tools/testing/check-min-node.mjs
fi

if [[ $target == ci || $target == verify-release || $target == verify-coverage || $target == ci-static,* ]]; then
  git rev-parse --git-dir >/dev/null 2>&1 || git init --quiet
  export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=4096}"
  if [[ -d /var/cache/quarelle-checks ]]; then
    key=$(sha256sum pnpm-lock.yaml .nvmrc .prettierrc.json .prettierignore eslint.config.js tsconfig.json | sha256sum | cut -d' ' -f1)
    cache="/var/cache/quarelle-checks/$key"
    mkdir -p "$cache" node_modules/.cache
    exec 9>"$cache/lock"
    flock 9
    for tool in prettier eslint tsc; do
      mkdir -p "$cache/$tool"
      ln -sfnT "$cache/$tool" "node_modules/.cache/$tool"
    done
  fi
fi

save_diagnostics() {
  local result=$?
  set +e
  if [[ -d /diagnostics ]]; then
    local dest="/diagnostics/$target-$QUARELLE_RUN_ID-$HOSTNAME"
    mkdir -p "$dest"
    if [[ -d tmp/grid-e2e ]]; then cp -r tmp/grid-e2e "$dest/"; fi
    if [[ -f /diagnostics/"$target-history.json" ]]; then cp /diagnostics/"$target-history.json" "$dest/history.json"; fi
    local outcome=success
    if [[ $result != 0 ]]; then outcome=failure; fi
    local profile=manual
    case "$target" in
      ci|prerelease|verify-release|verify-coverage) profile="docker-$target" ;;
    esac
    local inputs=("$QUARELLE_TIMING_DIR" tmp/grid-e2e)
    if [[ $target == verify-coverage && -d coverage ]]; then
      inputs+=(coverage)
      cp -r coverage "$dest/"
    fi
    if QUALITY_PROFILE="$profile" QUALITY_JOBS="{\"$target\":{\"result\":\"$outcome\"}}" node tools/testing/quality-report.mjs "$dest" "${inputs[@]}" &&
      cp "$dest/history.json" "/diagnostics/$target-history.json" &&
      { [[ $profile == manual ]] || node tools/testing/quality-gate.mjs "$dest/report.json"; }; then
      echo "Report: $dest/index.html"
      # A green task graph can still have a missing or incomplete report.
      if [[ $result == 0 && ( $target == ci || $target == verify-release || $target == verify-coverage ) ]]; then
        cp "$QUARELLE_TIMING_DIR/profile.json" "$base/$QUARELLE_RUN_ID.tmp" &&
          mv "$base/$QUARELLE_RUN_ID.tmp" "$base/latest.json" || result=1
      fi
    else
      echo "Quality report failed: $dest" >&2
      if [[ $result == 0 ]]; then result=1; fi
    fi
  fi
  if [[ $result != 0 && -d /diagnostics ]]; then
    mkdir -p "$dest"
    find apps libs tests tools/storybook -type d -name __screenshots__ -prune -exec cp -r --parents {} "$dest" \;
    if [[ -d .vitest-attachments ]]; then cp -r .vitest-attachments "$dest"; fi
    echo "Diagnostics: $dest" >&2
  fi
  exit "$result"
}
trap save_diagnostics EXIT
pnpm exec nx run-many -p @quarelle/workspace -t "$target" --parallel="$parallel" --output-style=static
