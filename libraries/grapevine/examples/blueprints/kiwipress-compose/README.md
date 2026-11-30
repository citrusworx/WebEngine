# KiwiPress compose blueprint

Service-based DigitalOcean pack: one droplet in a VPC, firewall, generated SSH key, and cloud-init that installs Docker and brings up a Compose stack.

The stack shape follows the Blackwater reference (Traefik + MinIO + WordPress + MariaDB + Postgres) with **KiwiPress-generic** names. KiwiPress back/front are image hooks behind the `kiwipress-app` Compose profile — this pack does not wire `apps/kiwipress`.

## Commands

```bash
export DO_TOKEN=dop_v1_...

# From this directory, or after: grape init kiwipress-compose
grape validate -c ./grape.config.yaml
grape plan     -c ./grape.config.yaml
grape apply    -c ./grape.config.yaml
```

`validate` / `plan` do not call DigitalOcean. `apply` creates tags → SSH key → VPC → droplet (with generated `user_data`) → firewall.

Scaffold from the packaged copy:

```bash
grape init kiwipress-compose
grape validate -c ./kiwipress-compose/grape.config.yaml
```

## Placeholders (replace before apply)

| Placeholder | Where | Replace with |
| --- | --- | --- |
| `REPLACE_WITH_YOUR_IP` | `grape.config.yaml` firewall SSH source | Your public IPv4 (`/32`) |
| `REPLACE_ME` | `stack/secrets.env.example` | Secrets you generate locally — never commit them |
| `example.test` hosts | non-secret `stack.env.keys` / Traefik routes | A real public domain (Let's Encrypt cannot issue for `example.test`) |
| `ops@example.test` | `ACME_EMAIL` in `stack.env.keys` | Your ACME contact email |
| `s-2vcpu-4gb` / `nyc1` | droplet + region | Size and region you want to pay for |

This pack uses `security.secrets: external`. Non-secret values live in `grape.config.yaml` `stack.env.keys` and are written to `/opt/kiwipress/.env`; secret values are **not** written into cloud-init `user_data`. Provision them out-of-band as `/etc/kiwipress/secrets.env` (mode `0600`); `scripts/fetch-secrets.sh` merges them into `.env` before `docker compose up` and derives `S3_ACCESS_KEY`/`S3_SECRET_KEY` from the MinIO root credentials unless you provide them. `stack/.env.example` and `stack/secrets.env.example` are local references only — apply does not read them.

The pack also uses `security.tls: app-managed`. Traefik redirects HTTP to HTTPS and obtains Let's Encrypt certificates for the declared hostnames through the HTTP-01 challenge. Point real DNS at the droplet and set a real `ACME_EMAIL` before apply; `example.test` will not validate. The Traefik dashboard is routed on `TRAEFIK_HOST` over HTTPS and is no longer exposed on port 8080.

```bash
# On the droplet, before or after apply:
sudo install -d -m 0750 /etc/kiwipress
sudo install -m 0600 secrets.env /etc/kiwipress/secrets.env
sudo WORKDIR=/opt/kiwipress bash /opt/kiwipress/scripts/bootstrap.sh
```

The first boot waits up to 5 minutes for the secrets file and then fails with an actionable message. Re-running `bootstrap.sh` after provisioning reconciles the stack.

## What lands on the droplet

Cloud-init writes `/opt/kiwipress/` then runs `scripts/bootstrap.sh`:

1. Install Docker (Compose plugin)
2. Render Traefik route templates from `.env`
3. Merge `/etc/kiwipress/secrets.env` into `.env` (mode `0600`)
4. `docker compose up -d` (Traefik redirects HTTP to HTTPS)
5. Wait for `http://127.0.0.1/` (Traefik)

Default services: Traefik, Postgres (KiwiPress app DB), MariaDB (WordPress), WordPress, WP CLI bootstrap, MinIO + bucket init.

MinIO is provided by PGSTY Silo (`pgsty/silo`), the maintained AGPLv3 fork of the last open-source MinIO, plus `pgsty/mc`. The official MinIO community images were discontinued; pin both images together when updating.

Optional KiwiPress app containers (not started unless you set images and enable the profile):

```bash
# in grape.config.yaml stack.env.keys before apply
KIWIPRESS_BACK_IMAGE=your-registry/kiwipress-back:tag
KIWIPRESS_FRONT_IMAGE=your-registry/kiwipress-front:tag
COMPOSE_PROFILES=kiwipress-app
```

The `api.` and `www.` hostnames are handled by a `kp-disabled` placeholder that returns 404 with a valid certificate while the `kiwipress-app` profile is off. Enabling the profile starts the back/front containers; their Docker-label routers have priority 10 and take over. WordPress, MinIO, the MinIO console, and the Traefik dashboard work without the optional app containers.

Bootstrap waits for the WordPress host and the `wp-bootstrap` installer before reporting healthy, so a fresh apply does not briefly serve 502.

## After apply

Connect with the generated key path printed by apply (`ssh -i <path> root@<droplet-ip>`). Key material is never printed.

```bash
ssh -i .grape/ssh/kiwipress root@DROPLET_IP
docker compose -f /opt/kiwipress/docker-compose.yml ps
```

## Deferred

- Billing and multi-region HA
- Live ACME verification against real public DNS (the config uses app-managed TLS)
- Re-apply / drift (Grapevine apply is create-oriented)

Wizard plan/apply is `apps/kiwipress` (see that README). This pack does not start the platform app.
