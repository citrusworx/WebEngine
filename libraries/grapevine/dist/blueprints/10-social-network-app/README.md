# Social network app-shape pack

Phase-1 infrastructure and phase-2 DNS for the Social network reference app.

## What it creates

- Tag `social-network`, generated SSH key, VPC `social-network` (`10.93.0.0/16`)
- Private managed Postgres `social-network-pg` (`db-s-1vcpu-2gb`) in the VPC
- Droplet `social-web-01` (`s-2vcpu-4gb`) with backups and monitoring
- Reserved IP assigned to the droplet
- Firewall `social-network-web`: SSH from your admin CIDR, public `80`/`443`, explicit outbound DNS/HTTP(S)/NTP, and TCP `25060` to the VPC
- Private Space `social-media`
- Tag-scoped CPU alert
- Docker Compose stack with Traefik/Let's Encrypt and a placeholder app

## Pack layout

```text
grape.config.yaml          phase 1: infra + app host
grape.dns.yaml             phase 2: domain + A/CNAME records
scripts/fetch-secrets.sh   merges operator secrets into .env
stack/.env.example         non-secret env reference
stack/secrets.env.example  required secret keys
```

## Phase 1: infrastructure and app host

```bash
export DO_TOKEN=dop_v1_...
export DO_SPACES_ACCESS_KEY_ID=...
export DO_SPACES_SECRET_ACCESS_KEY=...

grape validate -c ./grape.config.yaml
grape audit -c ./grape.config.yaml --strict
grape plan -c ./grape.config.yaml
grape apply -c ./grape.config.yaml --json
```

Apply creates the managed database first and waits for it, then merges the
non-secret private connection fields into the droplet `.env`:

```text
PG_HOST PG_PORT PG_USER PG_DB
```

`PG_PASS` is withheld. The stack's secrets script supplies it, plus
`S3_ACCESS_KEY` and `S3_SECRET_KEY`.

The apply JSON reports the reserved IP as `reserved_ips[0].ip`.

## App image

The stack defaults to `traefik/whoami:v1.11` and port `80` so the host
serves HTTPS immediately. Replace these in `stack.env.keys`:

```yaml
APP_IMAGE: "your-registry/your-app:tag"
APP_PORT: "8080"
```

The compose service injects `PORT`, the `PG_*` variables, and the `S3_*`
variables into the app container. Your image must listen on `APP_PORT`.

## Phase 2: DNS

After phase 1, copy the reserved IP into `grape.dns.yaml`:

```yaml
- type: A
  name: social
  data: 203.0.113.20
- type: CNAME
  name: www.social
  data: social.example.com.
```

Replace `example.com` with the zone that hosts `social.example.com`, then:

```bash
grape validate -c ./grape.dns.yaml
grape audit -c ./grape.dns.yaml --strict
grape plan -c ./grape.dns.yaml
grape apply -c ./grape.dns.yaml
```

Traefik retries the ACME HTTP challenge after DNS resolves. No second phase-1
apply is needed.

## Secrets

Apply writes only non-secret values into cloud-init/user_data. Provision the
secret file on the droplet and rerun bootstrap:

```bash
sudo install -d -m 0750 /etc/social
sudo install -m 0600 secrets.env /etc/social/secrets.env
sudo WORKDIR=/opt/social bash /opt/social/scripts/bootstrap.sh
```

Required keys: `PG_PASS`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`. Retrieve the
managed database password from the DigitalOcean console (or reset it there).

## Placeholders

| Placeholder | Replace with |
| --- | --- |
| `203.0.113.10/32` | Your admin IPv4/CIDR for SSH; never `0.0.0.0/0` |
| `social.example.com` | Your public app hostname |
| `ops@example.com` | Your ACME and alert contact email |
| `social-media` | A DNS-style Space name unique in your account |
| `REPLACE_WITH_RESERVED_IP` | The reserved IP from phase 1 |
| `example.com` | The DNS zone that hosts `social.example.com` |

## Create-only resources

Managed databases and alert policies are create-only. A second apply refuses a
duplicate identity instead of adopting it. Use `grape destroy -c
./grape.config.yaml --yes` to remove the pack's resources.

## Deferred

- The real WebEngine app image and its health endpoint
- Live ACME verification against public DNS
- Application-level migrations and seed data
