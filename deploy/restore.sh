#!/bin/sh
# Replaces the whole database with a backup. Stop the api and worker first (docs/deployment.md):
#   docker compose exec backup sh /deploy/restore.sh watcode-2026-01-31T040000Z.dump
set -eu
umask 077
dump="/backups/$(basename "${1:?usage: restore.sh <backup file name>}")"
[ -f "$dump" ] || { echo "no such backup: $dump" >&2; exit 1; }

echo 'Saving the current database first.'
sh /deploy/backup.sh now

sql=/backups/.restore.sql
trap 'rm -f "$sql"' EXIT
# Written out in full before anything is dropped, so an unreadable dump changes nothing.
{
  echo 'drop schema if exists public cascade;'
  echo 'drop schema if exists drizzle cascade;'
  echo 'create schema public;'
} >"$sql"
pg_restore --no-owner --file=- "$dump" >>"$sql"
# Hides the list of everything being dropped; warnings and errors still show.
export PGOPTIONS='-c client_min_messages=warning'
# All or nothing: any error leaves the database as it was.
psql --quiet --single-transaction --set=ON_ERROR_STOP=1 --file="$sql" >/dev/null
echo "restored $(basename "$dump")"
