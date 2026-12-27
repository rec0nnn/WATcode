#!/bin/sh
# Runs in the backup service. With no argument: a backup a day, for ever. With "now": one backup,
# for example before an update.
set -eu
umask 077 # dumps hold password hashes and everyone's code

backup() {
  file="/backups/watcode-$(date -u +%Y-%m-%dT%H%M%SZ).dump"
  # Only a complete, readable dump gets its final name.
  if pg_dump --format=custom --file="$file.part" && pg_restore --list "$file.part" >/dev/null; then
    mv "$file.part" "$file"
    echo "backup written: $(basename "$file") ($(du -h "$file" | cut -f1))"
  else
    rm -f "$file.part"
    echo 'BACKUP FAILED' >&2
    return 1
  fi
}

if [ "${1:-}" = now ]; then
  backup
  exit
fi

while true; do
  # By age rather than by clock, so a restart neither skips a day nor adds a backup.
  if [ -z "$(find /backups -name 'watcode-*.dump' -mmin -1435)" ]; then
    # Old ones go only after a new one succeeds, so failures never use up the good backups.
    if backup; then
      find /backups -name 'watcode-*.dump' -mtime "+$BACKUP_KEEP_DAYS" -delete
    fi
  fi
  sleep 300
done
