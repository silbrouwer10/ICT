#!/usr/bin/env bash
# Draait alle delen van site.test.mjs tegelijk en daarna hobby.test.mjs (die speelt op tijd, dus niet onder volle last). Faalt als een deel faalt.
cd "$(dirname "$0")/../.." || exit 1
uit=$(mktemp -d); code=0
ronde() { # ronde <testbestand> <delen...>
  local t=$1; shift; declare -A pids
  for d in "$@"; do node "tests/e2e/$t.test.mjs" "$d" > "$uit/$t-$d" 2>&1 & pids[$d]=$!; done
  for d in "${!pids[@]}"; do if wait "${pids[$d]}"; then echo "GOED  $t $d"; else code=1; echo "FOUT  $t $d"; tail -40 "$uit/$t-$d"; fi; done
}
ronde site laptop telefoon spellen uitspelen beheer feedback lessen prettig voorlezen
ronde hobby spellen makers
ronde les alles
exit $code
