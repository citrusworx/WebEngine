# KiwiPress managed blueprint

Classic DigitalOcean shape: **managed MySQL + managed Postgres** in a VPC, plus a droplet that runs WordPress, Traefik, and MinIO via Compose. Local MariaDB/Postgres containers are intentionally omitted.

Apply waits for each database to become `online`, then injects the **non-secret** private connection fields (host/port/user/database) into the droplet `.env` via `connection_env`. Apply JSON reports database id/name/engine/status/host only — never passwords. Database passwords come from the operator-provisioned secrets file (`security.secrets: external`), not from `user_data`.

Wizard plan/apply is `apps/kiwipress` (see that README). This pack does not start the platform app. KiwiPress back/front remain optional image hooks (`COMPOSE_PROFILES=kiwipress-app`).

## Commands

```bash
export DO_TOKEN=dop_v1_...

grape validate -c ./grape.config.yaml
grape plan     -c ./grape.config.yaml
grape apply    -c ./grape.config.yaml
```

`validate` / `plan` do not call DigitalOcean. `apply` creates tags → SSH key → VPC → **databases (wait)** → droplet with stack `user_data` → firewall.

```bash
grape init kiwipress-managed
grape validate -c ./kiwipress-managed/grape.config.yaml
```

## Placeholders (replace before apply)

| Placeholder | Where | Replace with |
| --- | --- | --- |
| `REPLACE_WITH_YOUR_IP` | `grape.config.yaml` firewall SSH source | Your public IPv4 (`/32`) |
| `REPLACE_ME` | `stack/secrets.env.example` (WP admin, DB passwords, MinIO, S3) | Local secrets — never commit |
| `example.test` hosts | non-secret `stack.env.keys` | A real public domain (Let's Encrypt cannot issue for `example.test`) |
| `ops@example.test` | `ACME_EMAIL` in `stack.env.keys` | Your ACME contact email |
| `db-s-1vcpu-1gb` / `s-2vcpu-2gb` / `nyc1` | databases + droplet | Size and region |

`WORDPRESS_DB_*` and `PG_*` host/port/user/database values are injected at apply from the managed database API before writing droplet `user_data`. Their passwords are **not** injected: retrieve each `doadmin` password from the DigitalOcean control panel (reset it there if needed), put them in `/etc/kiwipress/secrets.env` as `WORDPRESS_DB_PASSWORD` and `PG_PASS` (plus the other required keys), then rerun bootstrap.

```bash
sudo install -d -m 0750 /etc/kiwipress
sudo install -m 0600 secrets.env /etc/kiwipress/secrets.env
sudo WORKDIR=/opt/kiwipress bash /opt/kiwipress/scripts/bootstrap.sh
```

The first boot waits up to 5 minutes for the secrets file and then fails with an actionable message. `scripts/fetch-secrets.sh` also derives `S3_ACCESS_KEY`/`S3_SECRET_KEY` from the MinIO root credentials unless you provide them. `stack/.env.example` and `stack/secrets.env.example` are local references only — apply does not read them.

The pack also uses `security.tls: app-managed`. Traefik redirects HTTP to HTTPS and obtains Let's Encrypt certificates for the declared hostnames through the HTTP-01 challenge. Point real DNS at the droplet and set a real `ACME_EMAIL` before apply; `example.test` will not validate. The Traefik dashboard is routed on `TRAEFIK_HOST` over HTTPS and is no longer exposed on port 8080.

## Stack on the droplet

`/opt/kiwipress` receives compose + env + Traefik/MinIO assets. Bootstrap installs Docker, renders Traefik routes, merges `/etc/kiwipress/secrets.env` into `.env`, runs `docker compose up -d` (Traefik redirects HTTP to HTTPS), then waits on `http://127.0.0.1/`.

WordPress talks to DigitalOcean managed MySQL over the VPC (SSL flags in `WORDPRESS_CONFIG_EXTRA`). The optional KiwiPress back image would use managed Postgres (`PG_HOST` from `connection_env`; `PG_PASS` from the secrets file).

MinIO is provided by PGSTY Silo (`pgsty/silo`), the maintained AGPLv3 fork of the last open-source MinIO, plus `pgsty/mc`. The official MinIO community images were discontinued; pin both images together when updating.

The `api.` and `www.` hostnames are handled by a `kp-disabled` placeholder that returns 404 with a valid certificate while the `kiwipress-app` profile is off. Enabling the profile starts the back/front containers; their Docker-label routers have priority 10 and take over. WordPress, MinIO, the MinIO console, and the Traefik dashboard work without the optional app containers.

Bootstrap waits for the WordPress host and the `wp-bootstrap` installer before reporting healthy, so a fresh apply does not briefly serve 502.

## After apply

```bash
ssh -i .grape/ssh/kiwipress root@DROPLET_IP
docker compose -f /opt/kiwipress/docker-compose.yml ps
```

Destroy includes `resources.databases` by unique name (`grape destroy -c ./grape.config.yaml --yes`). Droplets finish asynchronously; re-run destroy if a VPC is still busy.

## Deferred

- Billing and multi-region HA
- Live ACME and managed-DB TLS verification against real public DNS
- Additional database firewall rules beyond the tag-based trusted source
