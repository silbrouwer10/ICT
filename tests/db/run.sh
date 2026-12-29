#!/usr/bin/env bash
# Test supabase/schema.sql en links.sql op een lege, tijdelijke database. Verbinding via de gewone PG*-variabelen.
#   PGHOST=localhost PGUSER=postgres PGPASSWORD=postgres tests/db/run.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
db="ictassen_test_$$"
createdb "$db"; trap 'dropdb --if-exists "$db"' EXIT
sql() { PGOPTIONS='--client-min-messages=warning' psql -X -q -v ON_ERROR_STOP=1 -d "$db" "$@" >/dev/null; }
sql -f tests/db/stub.sql
if [ -n "${OUD_SCHEMA:-}" ]; then sql -f "$OUD_SCHEMA"; echo "Vorige versie van het schema geladen"; fi
sql -f supabase/schema.sql
sql -f supabase/links.sql
sql -f supabase/links.sql    # moet zonder schade nog een keer kunnen
sql -f supabase/schema.sql   # ook dit, en de rechten van links.sql blijven dan goed staan
psql -X -q -d "$db" -f tests/db/test.sql 2>&1 >/dev/null | sed -E 's/^psql:[^ ]+ (NOTICE|ERROR): +/\1 /; s/^NOTICE //' | tee "/tmp/$db.log"
! grep -q 'ERROR\|FATAL' "/tmp/$db.log"
echo "Alle $(grep -c '^ok' "/tmp/$db.log") databasetests geslaagd"
