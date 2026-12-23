#!/usr/bin/env bash
# Draait alle delen van site.test.mjs tegelijk. Faalt als een deel faalt.
cd "$(dirname "$0")/../.." || exit 1
uit=$(mktemp -d); declare -A pids; code=0
for d in laptop telefoon spellen uitspelen beheer lessen prettig voorlezen; do node tests/e2e/site.test.mjs "$d" > "$uit/$d" 2>&1 & pids[$d]=$!; done
for d in "${!pids[@]}"; do if wait "${pids[$d]}"; then echo "GOED  $d"; else code=1; echo "FOUT  $d"; tail -40 "$uit/$d"; fi; done
exit $code
