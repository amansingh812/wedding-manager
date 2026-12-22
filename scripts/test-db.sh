#!/bin/sh
# Applies every migration and the seed to a throwaway database, then runs the permission tests.
# Needs a local Postgres 15+ with an admin user. Set PGHOST / PGPORT / PGUSER to point at it.
set -e
cd "$(dirname "$0")/.."
DB=pmm_rules_test
psql -q -d postgres -c "drop database if exists $DB" -c "create database $DB" 2>/dev/null
run() { PGOPTIONS="--client-min-messages=${2:-warning}" psql -q -v ON_ERROR_STOP=1 -d $DB -f "$1" >/dev/null; }
run supabase/tests/stub.sql
for f in supabase/migrations/*.sql; do run "$f"; done
run supabase/seed.sql
PGOPTIONS="--client-min-messages=notice" psql -q -v ON_ERROR_STOP=1 -d $DB -f supabase/tests/rules.sql 2>&1 >/dev/null | sed "s/^.*NOTICE:  //"
