# MiaMakes container stack

Traefik, the nginx-served web front, the Seltzer API, Postgres, MinIO, a one-shot
MinIO bucket init, and a scheduled backup job.

## First run

1. Point DNS for `MM_HOST` at this machine. Ports 80 and 443 must be reachable.
2. `cp .env.example .env`, then replace every `REPLACE_ME` and example host.
3. `docker compose up -d --build`
4. Traefik obtains a certificate; open `https://<MM_HOST>`.
5. Register with the `INVITE_CODE` from `.env`.

The demo account is not seeded in production. The first real account uses the
invite code; every later account needs it too.

## Services

| Service | Image / build | Role |
| --- | --- | --- |
| `traefik` | `traefik:v3.6` | TLS, HTTP→HTTPS redirect, host and path routing |
| `front` | `Dockerfile` target `front` | nginx serving the Vite build with SPA fallback |
| `api` | `Dockerfile` target `api` | Seltzer + Nectarine, node:24 |
| `postgres` | `postgres:16-alpine` | `pg_data` volume, healthchecked |
| `minio` | `minio/minio` | private, versioned `miamakes-media` bucket |
| `minio-init` | `minio/mc` | creates the bucket, disables anonymous access, enables versioning |
| `backup` | `backup/Dockerfile` | `pg_dump` + `mc mirror` on a schedule |

## Routing

One host, so cookies stay first-party and the browser never needs CORS:

- `/` → `front`
- `/api` and `/media` → `api` (priority 100; the front router is priority 10)

MinIO is not published through Traefik. The API reads and writes the bucket and
streams `/media/:name`, so clients never hold MinIO credentials.

## Data and backups

- Named volumes: `pg_data`, `minio_data`, `acme_data`.
- `${BACKUP_DIR:-./backups}` receives `miamakes-*.dump` and a `media/` mirror of
  the MinIO bucket.
- The backup job runs every `BACKUP_INTERVAL_SECONDS` (default 86400). Dumps
  older than `BACKUP_RETENTION_DAYS` (default 30) are deleted.
- The MinIO bucket is private and versioned. Recipe photos are never expired;
  the mirror is the off-host copy. Copy the backup directory to another disk or
  host.
- Restore: `pg_restore -h <host> -U <user> -d miamakes <dump>`, then copy
  `backups/media` back into the bucket.

## Operations

```bash
docker compose ps
docker compose logs -f api
docker compose logs -f backup
docker compose down
```

The API runs migrations on boot and expects one API replica. If you add a second
replica, move migrations to a one-shot service first.

## Mobile

`apps/miamakes/mobile` is not part of this stack. Build it with EAS/Expo using:

```bash
EXPO_PUBLIC_API_URL=https://<MM_HOST>
```

The API returns the bearer token for `X-Client: mobile`; cookies are only for the
web front.

### Local mobile testing (LAN)

The production stack keeps the API internal. To test the Expo app against the
same Postgres and MinIO containers:

1. Set `SEED_DEMO=1` in `.env` if you want the demo account on an empty database.
   Leave it unset for production.
2. Publish the API on the LAN with the local override:
   ```bash
   docker compose -f docker-compose.yml -f compose.local.yml up -d api
   ```
3. Point the mobile `.env` at the LAN API and restart Expo with a cleared cache:
   ```bash
   EXPO_PUBLIC_API_URL=http://<host-lan-ip>:3010
   yarn workspace @citrusworx/miamakes-mobile start --clear
   ```

The override publishes only `3010`, bypassing Traefik for the phone. Postgres,
MinIO, and the API stay the production containers and volumes. The web front
still goes through `https://<MM_HOST>`.

If the database already has users, `SEED_DEMO` does not re-seed; register with
the `INVITE_CODE` instead.

## Notes

- Production requires `INVITE_CODE`; the API refuses to boot without it.
- `MEDIA_DRIVER=s3` in this stack; local development still uses `back/media`.
- `COOKIE_SECURE=1`, `NODE_ENV=production`, and `SEED_DEMO` unset.
- The API container uses the whole Yarn workspace so workspace symlinks stay
  valid; the image is larger than a pruned bundle, which is acceptable here.
