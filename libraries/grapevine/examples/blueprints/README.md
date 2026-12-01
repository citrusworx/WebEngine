# Downloadable DigitalOcean blueprints

Progressive Grapevine starters for DigitalOcean. **Grapevine-only** — KiwiEngine is not required.

The numbered `01`–`07` starters follow a live smoke-test path: tag and VPC first (no droplet cost), then a droplet in that VPC, then a firewall for an existing droplet, then a one-shot full stack. `08`–`10` are app-shape packs that provision a complete web host, managed database, and Spaces bucket, then wire the database and Spaces settings into the stack.

| File | What it creates | Cost |
| --- | --- | --- |
| [`01-vpc-and-tag.yaml`](./01-vpc-and-tag.yaml) | Tag `grapevine` + VPC `grapevine` (`10.120.0.0/16`, `nyc1`) | Free |
| [`02-droplet-in-vpc.yaml`](./02-droplet-in-vpc.yaml) | Tag, generated SSH key, VPC, droplet `grapevine-web-01` | Droplet (`s-1vcpu-1gb`) |
| [`03-web-firewall.yaml`](./03-web-firewall.yaml) | Firewall attached to an **existing** droplet | Free |
| [`04-full-web-stack.yaml`](./04-full-web-stack.yaml) | Tag + SSH + VPC + droplet + firewall in one apply | Droplet (`s-1vcpu-1gb`) |
| [`05-static-site-spaces.yaml`](./05-static-site-spaces.yaml) | Space + Let's Encrypt certificate + CDN endpoint for a static site (Juice-style) | Space storage + CDN (no droplet) |
| [`06-citrode-secure-host.yaml`](./06-citrode-secure-host.yaml) | Secure Citrode host: VPC, SSH-only firewall, volume, reserved IP, backups | Droplet + volume + backups |
| [`07-citrode-secure-web.yaml`](./07-citrode-secure-web.yaml) | Secure Citrode web host: Traefik/Let's Encrypt TLS, VPC, volume, reserved IP, firewall | Droplet + volume + backups |
| [`08-webstore-app/`](./08-webstore-app/) | WebStore app pack: secure droplet, managed Postgres, private Space, DB-wired Traefik stack, phase-2 DNS | Droplet (`s-2vcpu-2gb`) + managed DB + Space |
| [`09-blog-app/`](./09-blog-app/) | Blog app pack: secure droplet, managed Postgres, private Space, DB-wired Traefik stack, phase-2 DNS | Droplet (`s-1vcpu-2gb`) + managed DB + Space |
| [`10-social-network-app/`](./10-social-network-app/) | Social network app pack: larger secure droplet, managed Postgres, private Space, DB-wired Traefik stack, phase-2 DNS | Droplet (`s-2vcpu-4gb`) + managed DB + Space |
| [`kiwipress-compose/`](./kiwipress-compose/) | KiwiPress compose: VPC + droplet + firewall + Docker Compose stack | Droplet (`s-2vcpu-4gb`) |
| [`kiwipress-managed/`](./kiwipress-managed/) | Managed MySQL + Postgres + droplet compose app layer | Droplet + 2× managed DB |

## Prerequisites

1. Install `@citrusworx/grapevine` so the `grape` CLI is on your `PATH` (`npx grape` also works).
2. Export a DigitalOcean personal access token:

   ```bash
   export DO_TOKEN=dop_v1_...
   ```

3. Copy a starter into the current directory, or validate a file in place:

   ```bash
   grape init --list
   grape init 01                    # writes ./grape.config.yaml
   grape init --wizard citrode      # interactive secure Citrode host
   grape init --wizard citrode --web # interactive secure web profile
   grape init kiwipress-compose     # writes ./kiwipress-compose/
   grape validate -c ./grape.config.yaml
   grape audit -c ./grape.config.yaml --strict
   grape plan -c ./grape.config.yaml
   grape apply -c ./grape.config.yaml
   ```

   App packs copy a directory, so pass their explicit config paths:

   ```bash
   grape init webstore              # writes ./08-webstore-app/
   grape init blog                  # writes ./09-blog-app/
   grape init social                # writes ./10-social-network-app/
   grape validate -c ./08-webstore-app/grape.config.yaml
   grape audit -c ./08-webstore-app/grape.config.yaml --strict
   grape plan -c ./08-webstore-app/grape.config.yaml
   grape apply -c ./08-webstore-app/grape.config.yaml
   grape apply -c ./08-webstore-app/grape.dns.yaml   # after replacing the reserved IP
   ```

   Or:

   ```bash
   grape validate -c ./01-vpc-and-tag.yaml
   grape apply -c ./01-vpc-and-tag.yaml
   ```

`validate` checks the Grapevine schema only. `audit --strict` checks security-relevant configuration offline. `apply` calls the DigitalOcean API in dependency order (tags → SSH keys → VPCs → volumes → databases → droplets → reserved IPs → firewalls → domains → load balancers → alerts → apps → Spaces → certificates → CDN). The KiwiPress packs and the `08`–`10` app-shape packs also generate droplet `user_data` from the `stack` section.

`05-static-site-spaces.yaml` is the static-site path (Spaces + CDN + a certificate), aimed at a public Vite build such as `apps/juice` (`@citrusworx/juiceapp`). It does **not** run `yarn workspace @citrusworx/juiceapp build` and it does **not** upload `dist/`. Replace `replace-space-name`, `example.com`, and `static.example.com` before apply. Spaces calls need `DO_SPACES_ACCESS_KEY_ID` and `DO_SPACES_SECRET_ACCESS_KEY` in addition to `DO_TOKEN`. The `08`–`10` app-shape packs also create a Space, so they need those keys too. `grape validate` and `grape plan` do not need any tokens.

`06-citrode-secure-host.yaml` is the secure host starter: VPC, generated SSH key, volume, droplet, reserved IP, backups, monitoring, and an SSH-only firewall with explicit outbound DNS/HTTP(S)/NTP rules. It deliberately does not open `80`/`443` until you have a TLS story. `grape audit -c 06-citrode-secure-host.yaml --strict` should pass before you replace the SSH CIDR or add public HTTP. The `grape init --wizard citrode` flow generates the same shape from prompts.

`07-citrode-secure-web.yaml` adds public `80`/`443` and `security.tls: app-managed` with a Traefik + Let's Encrypt stack. Replace `REPLACE_WITH_RESERVED_IP`, `app.example.com`, and `ops@example.com` before apply. The app service is a `traefik/whoami` placeholder; replace it with your real app and keep the TLS labels. The audit reports `tls-app-managed-unverified` as info, not a warning.

`08`, `09`, and `10` are **app-shape packs**, not another smoke-test ladder. Each directory contains:

```text
grape.config.yaml          phase 1: infra + app host
grape.dns.yaml             phase 2: domain + A/CNAME records
scripts/fetch-secrets.sh   merges operator secrets into .env
stack/.env.example         non-secret env reference
stack/secrets.env.example  required secret keys
```

Phase 1 provisions one secure web host, a private managed Postgres cluster in the VPC, a private Spaces bucket, a reserved IP, and a firewall with explicit outbound rules (including the managed Postgres private port). It also wires the database and Spaces settings into the stack:

- `connection_env` writes `PG_HOST`, `PG_PORT`, `PG_USER`, and `PG_DB` into `.env`; `PG_PASS` is withheld.
- `security.secrets: external` plus `scripts/fetch-secrets.sh` supplies `PG_PASS`, `S3_ACCESS_KEY`, and `S3_SECRET_KEY` on the droplet.
- The app container receives `PORT`, `PG_*`, and `S3_*`.
- The stack still defaults to `traefik/whoami`; replace `APP_IMAGE` and `APP_PORT` in `stack.env.keys` with the real image and port.

| Pack | Droplet | Database | Space |
| --- | --- | --- | --- |
| `08-webstore-app/` | `s-2vcpu-2gb` | `db-s-1vcpu-1gb` | `webstore-media` |
| `09-blog-app/` | `s-1vcpu-2gb` | `db-s-1vcpu-1gb` | `blog-media` |
| `10-social-network-app/` | `s-2vcpu-4gb` | `db-s-1vcpu-2gb` | `social-media` |

DNS is a separate phase so the first apply does not depend on an IP that does not exist yet. Apply `grape.config.yaml`, copy the reserved IP from the result into `grape.dns.yaml`, then apply that file. Each pack's README has the exact commands and the secrets provisioning steps.

Each KiwiPress pack has its own README (`kiwipress-compose/README.md`, `kiwipress-managed/README.md`) for compose assets, non-secret env keys, operator-provisioned secrets, and what is deferred (wizard API). Both packs use `security.secrets: external`: apply writes only non-secret values into `user_data`, and `scripts/fetch-secrets.sh` merges `/etc/kiwipress/secrets.env` into `.env` on the droplet. Both also use `security.tls: app-managed`: Traefik redirects HTTP to HTTPS and obtains Let's Encrypt certificates. Replace the `example.test` hostnames and `ACME_EMAIL` with a real domain and contact address before apply. MinIO is provided by PGSTY Silo, the maintained fork of the discontinued MinIO community edition.

## Placeholders

`03-web-firewall.yaml`, `04-full-web-stack.yaml`, `06-citrode-secure-host.yaml`, `07-citrode-secure-web.yaml`, and the `08`–`10` app-shape packs include values you must replace with your own:

| Placeholder | Used in | Replace with |
| --- | --- | --- |
| `REPLACE_DROPLET_ID` | `03` | Numeric DigitalOcean droplet id (not a name) |
| `REPLACE_WITH_YOUR_IP` | `03`, `04`, KiwiPress packs | Your public IPv4 address for SSH (`/32`) |
| `203.0.113.10/32` | `06`, `07`, `08`–`10` | Your admin IPv4 `/32` or CIDR; never `0.0.0.0/0` for SSH |
| `REPLACE_WITH_RESERVED_IP` | `07`, `08`–`10` phase-2 DNS | An existing reserved IP assigned to the droplet (used by the DNS A record) |
| `app.example.com`, `ops@example.com` | `07` | Your hostname and ACME contact email |
| `shop.example.com`, `blog.example.com`, `social.example.com` | `08`–`10` | Your public hostname for the app |
| `webstore-media`, `blog-media`, `social-media` | `08`–`10` | DNS-style Space names unique in your account |
| `example.com` | `08`–`10` `grape.dns.yaml` | The DNS zone that hosts your app hostname |
| `REPLACE_ME` | KiwiPress and `08`–`10` `stack/secrets.env.example` | Local secrets (never commit real passwords) |

Fill **`REPLACE_DROPLET_ID` before `grape validate`**. The schema expects `droplet_ids` to be numbers, so the placeholder string will fail validation until you substitute a real id.

`REPLACE_WITH_YOUR_IP` is a string, so `04` can validate with the placeholder still in place — replace it before `apply` so SSH is not opened to a bogus source.

Do not commit real IPs, droplet ids, or VPC UUIDs.

## SSH keys (`generate: true`)

Blueprints `02`, `04`, `06`, and `07` create an account SSH key with `generate: true`. Grapevine uploads the public key and writes the matching OpenSSH private key (mode `0600`) to `private_key_path`, or to `.grape/ssh/<name>` under the process cwd when that field is omitted. Apply JSON reports the saved path (`private_key_path` / `private_key_paths` / a warning) and never includes key material.

`.grape/` is local-only — do not commit it. Connect with `ssh -i <saved-path>`. Use an existing key (`public_key: ssh-ed25519 …`) if you already control a keypair.
