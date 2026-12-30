# Deploying to a server

One Linux server runs everything. `docker-compose.prod.yml` adds what a public site needs to the
normal stack: HTTPS with automatic certificates, a required database password, secure cookies and
daily backups.

## What you need

- A Linux server (x86-64) with 4 CPUs, 8 GB of memory and 40 GB of disk. Each C or C++ run may use
  1 GB, and 4 run at once by default. For a smaller server, lower `WORKER_CONCURRENCY`.
- [Docker Engine](https://docs.docker.com/engine/install/) 27 or newer, with Compose 2.24.4 or newer.
- A domain name whose DNS `A` record (and `AAAA`, if the server has IPv6) points at the server.
- Ports 80 and 443 open to the internet. Open nothing else except SSH. Docker's published ports
  bypass `ufw`, but only these two are published.

Running strangers' code is the point of this site, so give it a server of its own.

## First deployment

```sh
git clone https://github.com/rec0nnn/WATcode.git && cd WATcode

cat > .env <<END
COMPOSE_FILE=docker-compose.yml:docker-compose.prod.yml
DOMAIN=watcode.example.com
POSTGRES_PASSWORD=$(openssl rand -hex 24)
END
chmod 600 .env

docker compose up -d --build
```

`COMPOSE_FILE` makes every later `docker compose` command use both files. Write `.env` like this
rather than copying `.env.example`, whose values are for local use. The other settings are listed
there. Keep a copy of `.env` somewhere safe.

Check it:

```sh
docker compose ps                              # api, backup, postgres and redis say "healthy"
curl https://watcode.example.com/api/ready     # {"ok":true, ...}
```

Then, from two different networks (say, your phone's data and your home), open the site and check
that the API sees two different addresses, neither of them private (`172.…`, `10.…`):

```sh
docker compose logs api | grep -o '"remoteAddress":"[^"]*"' | sort | uniq -c
```

If everyone has the same address, everyone shares one sign-in limit. That happens when something
else, such as a CDN, sits in front of Caddy: it must then be added to Caddy's
[`trusted_proxies`](https://caddyserver.com/docs/caddyfile/options#trusted-proxies).

### Moving an existing database

`POSTGRES_PASSWORD` only sets the password of a new database. If this server already has one, change
its password to match `.env` first, then start the stack:

```sh
docker compose up -d postgres
docker compose exec postgres psql -U racket -d racket_practice -c '\password racket'
```

## Updating

```sh
docker compose exec backup sh /deploy/backup.sh now
git pull
docker compose up -d --build
```

Accounts, submissions and points are kept. The site is unavailable for about 10 seconds. Stopping the
worker can take up to 75 seconds, because it finishes the runs it has first.

## Backups

The `backup` service writes a dump of the whole database to `backups/` every day, and keeps 14 days
of them (`BACKUP_DIR`, `BACKUP_KEEP_DAYS`). `docker compose ps` shows it as unhealthy when the newest
one is more than 26 hours old.

**These are on the same disk as the database, so copy them to another machine too.** Run something
like this from cron on that machine. The files belong to root, because they hold password hashes and
everyone's code, so the account must be allowed to run `sudo rsync` without a password:

```sh
rsync -a --rsync-path='sudo rsync' you@watcode.example.com:WATcode/backups/ ~/watcode-backups/
```

To go back to a backup (it replaces everything, and saves the current database first):

```sh
docker compose stop api worker
docker compose exec backup sh /deploy/restore.sh watcode-2026-01-31T040000Z.dump
docker compose up -d
```

Try a restore on another machine before you need one.

## Monitoring

Point any uptime monitor at `https://<your domain>/api/ready`. It answers `200` when Postgres and
Redis respond and a worker is running, and `503` otherwise, saying which one is down. Nothing in this
repo sends alerts by itself.

| To see                                   | Run                                                   |
| ---------------------------------------- | ----------------------------------------------------- |
| What is running, and whether backups are | `docker compose ps`                                   |
| Errors                                   | `docker compose logs api worker \| grep '"level":50'` |
| Memory and CPU                           | `docker stats`                                        |
| Disk                                     | `df -h` and `docker system df`                        |

Each container keeps at most 50 MB of logs. Rebuilding leaves old images behind:
`docker image prune` removes them.

## Before a class uses it

- **Sign-ups:** one address may create 60 accounts an hour, and a whole lab can share one campus
  address. For a bigger class, set `MAX_SIGNUPS_PER_HOUR` in `.env` and run `docker compose up -d`.
- **Guests:** without an account, one address gets 5 runs an hour (`GUEST_RUNS_PER_HOUR`), so on
  campus they run out quickly. Ask the class to sign up.
- **Runs:** each person may have 3 unfinished runs (`MAX_PENDING_RUNS_PER_USER`). Keep
  `WORKER_CONCURRENCY` above that, so one person can never hold every slot.
- **Speed:** with 2 slots, 30 students submitting at the same moment were all graded within about
  30 seconds on a desktop computer. More slots help while there is a CPU and 1 GB of memory for each.

## Known limits

- Someone willing to make many accounts can still slow grading down for everyone. The sign-up limit
  only makes that take time.
- There is one server, so there is no failover.
- There is no email, so nobody can reset a forgotten password themselves.
