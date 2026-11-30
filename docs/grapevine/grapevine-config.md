# Grapevine Configuration

Reference for documents that pass `grapeConfigSchema` in `libraries/grapevine/src/config/schema.ts`.

The filename is your choice. Examples use `grape.config.yaml` or `0N-*.yaml`. Older docs said `grapevine.config.yaml` at the repo root — that is a convention, not a loader default. Always pass `-c`.

This page is the config-model deep dive. Apply behavior lives in [Apply lifecycle](./grapevine-apply.md). Starter files live in [Blueprints](./grapevine-blueprints.md).

## Minimal valid document

```yaml
provider: digitalocean
```

`version` defaults to `"0.1"`. `credentials` defaults to `{ source: env, env: DO_TOKEN }`. `resources` defaults to `{}`.

`provider` is **only** `"digitalocean"`. `safeValidateGrapeConfig({ provider: "aws" })` fails. There is no other literal in the schema.

An empty resources object validates and applies as a no-op create loop (token is still required for apply).

## How a file becomes a `GrapeConfig`

```text
readConfigSource (fs or axios GET)
        │
parseConfigText (JSON if it looks like JSON, else YAML)
        │
hoistBlueprintDocument
        │
grapeConfigSchema.parse
```

`loadGrapeConfig(source)` is that pipeline. `validateGrapeConfig(input)` is hoist + parse for an already-in-memory value. CLI `validate` / `apply` always go through `loadGrapeConfig`.

Empty files throw. JSON that fails `JSON.parse` falls through to YAML, so some `.json` URLs that actually serve YAML still load.

## Root fields

| Field | Type | Required | Default | Applied? |
|---|---|---|---|---|
| `version` | string | no | `"0.1"` | stored only |
| `grapevine` | string | no | — | stored only |
| `provider` | `"digitalocean"` | **yes** | — | selects the only adapter |
| `credentials` | `{ source: "env", env }` | no | `DO_TOKEN` | apply reads `env` |
| `region` | string | no | — | fallback for VPC / droplet / LB |
| `security` | `{ tls?, secrets? }` | no | — | audit + apply; `tls`: `app-managed` / `managed` / `none`; `secrets`: `user-data` / `external` |
| `blueprint` | `{ name?, droplet?, vpc?, firewall? }` | no | — | hoisted into `resources` |
| `resources` | see below | no | `{}` | yes |
| `networking` | `{ vpc?, domain?, ssl?, cdn? }` | no | — | vpc/domain folded; `ssl`/`cdn` are rejected at validation |
| `firewall` | partial firewall | no | — | folded if it has rules |
| `ssh` | ssh key object | no | — | folded into `ssh_keys` |
| `monitoring` | `{ enabled?, alerts? }` | no | — | rejected at validation; use `resources.alert_policies` |
| `stack` | object or array | no | — | **yes** — compose/env/bootstrap → droplet `user_data` |
| `services` | `Record<string, unknown>` | no | — | applied only when stack-shaped (`droplet` + `compose`); loose maps are rejected |

Grapevine does not validate DigitalOcean slugs (`nyc1`, `s-1vcpu-1gb`, `ubuntu-24-04-x64`) beyond “non-empty string.” Wrong values fail at the API.

## `security`

`security.tls` tells `grape audit` how public HTTP is protected:

```yaml
security:
  tls: app-managed   # app-managed | managed | none
```

- `app-managed` — a stack on the droplet terminates TLS. The audit requires a stack targeting a declared droplet.
- `managed` — DigitalOcean certificates or a CDN terminate TLS. The audit requires `resources.certificates` or `resources.cdn`.
- `none` — explicitly no TLS; public HTTP is an audit error.

If omitted, public HTTP without a certificate/CDN remains an `http-without-managed-tls` warning. `security` is not used by `apply`; it is an explicit policy declaration for the audit.

## `credentials`

```yaml
credentials:
  source: env
  env: DO_TOKEN
```

`source` is the literal `"env"`. There is no `file`, `vault`, or `flag` variant in Zod. The token value itself must never appear in YAML — only the **name** of the environment variable.

Apply calls `getDoToken(envName)` and, if `envName !== "DO_TOKEN"`, copies the value onto `process.env.DO_TOKEN` for `doRequest`. See [Secrets and env](./grapevine-secrets.md).

## `resources`

```yaml
resources:
  tags: [prod]                    # or { name, resources: [{ resource_id, resource_type }] }
  ssh_keys:
    - name: laptop
      public_key: ssh-ed25519 …
      # publicKey: …              # alias
      # generate: true
      # private_key_path: .grape/ssh/laptop  # optional; default .grape/ssh/<name>
  vpcs:
    - name: main
      description: Application VPC
      region: nyc1
      ip_range: 10.10.0.0/16
  images:
    - name: base-image
      url: https://example.com/base.img
      region: nyc1
      # wait: false                # skip waiting for status=available
  volumes:
    - name: data
      region: nyc1
      size_gigabytes: 20
  droplets:
    - name: web-01
      size: s-1vcpu-1gb
      image: ubuntu-24-04-x64
      region: nyc1
      ssh_keys: [123456]
      backups: false
      ipv6: false
      monitoring: true
      tags: [prod]
      user_data: |
        #!/bin/bash
        echo hi
      vpc: main                   # name of a VPC created in this apply
      vpc_uuid: ""                # or a known UUID
      volumes: [data]             # same-apply volume name, or a full volume id
      with_droplet_agent: true
  firewalls:
    - name: web
      droplets: [web-01]          # names from this apply
      droplet_ids: []
      tags: [prod]
      inbound:
        - protocol: tcp
          ports: "80,443"
          sources: ["0.0.0.0/0"]
      outbound:
        - protocol: tcp
          ports: "all"
          destinations: ["0.0.0.0/0"]
  domains:
    - name: example.com
      ip_address: 203.0.113.20
      records:
        - type: A
          name: www
          data: 203.0.113.20
  reserved_ips:
    - assign_to: web-01          # or ip: 203.0.113.10 for an explicit address
  load_balancers:
    - name: web-lb
      region: nyc1
      droplet_ids: [111]
      forwarding_rules: []
      health_check: {}
      tag: prod
      vpc_uuid: ""
      redirect_http_to_https: true
  alert_policies:
    - description: High CPU
      type: v1/insights/droplet/cpu
      value: 80
      window: 5m
      compare: GreaterThan
      alerts:
        email: [ops@example.com]
  apps:
    - spec:
        name: my-app
        region: nyc
        services: []
        static_sites: []
        databases: []
        domains: []
  databases:
    - name: kiwipress-mysql
      engine: mysql
      version: "8.4"
      size: db-s-1vcpu-1gb
      vpc: main
      wait: true
      trusted_sources:
        - type: tag
          value: citrode
        - type: droplet
          value: web-01
      connection_env:
        host: WORDPRESS_DB_HOST
        user: WORDPRESS_DB_USER
        password: WORDPRESS_DB_PASSWORD
        database: WORDPRESS_DB_NAME
```

### Databases

Required: `name`, `engine`, `size`. `region` falls back to config `region`. `vpc` / `vpc_uuid` / `private_network_uuid` attach the cluster to a VPC (`vpc` is a same-apply name). `wait` (default true) polls until DigitalOcean reports `online` before droplets are created. `connection_env` maps the private connection onto stack env keys; those values are written onto the droplet and **not** included in apply JSON. Under `security.secrets: external`, only the password and URI fields are withheld; host/port/user/database are still written.

`trusted_sources` manages the DigitalOcean database firewall (`GET`/`PUT /databases/{id}/firewall`). Rules are `{ type, value }` with `ip_addr`, `droplet`, `tag`, `k8s`, or `app`. A `droplet` value may be a same-apply droplet name or a numeric id; it is resolved after droplets are created. Omit `trusted_sources` to leave the live firewall untouched; an explicit empty list clears it and is audited as a warning. `0.0.0.0/0` and `::/0` are rejected before the database is created.

### Stack

Top-level `stack` (object or array) is applied. It names a droplet from this config and points at compose/env/bootstrap assets. Paths are resolved relative to the config file.

```yaml
stack:
  name: kiwipress
  droplet: web-01
  workdir: /opt/kiwipress
  compose:
    file: ./stack/docker-compose.yml
  env:
    file: ./stack/.env.example
  bootstrap:
    script: ./scripts/bootstrap.sh
  health:
    url: http://127.0.0.1/
    wait_seconds: 180
```

`grape plan` lists the stack and bootstrap steps. Apply generates `#cloud-config` `user_data` (install Docker, write files, `docker compose up -d`, health wait) and merges it with any droplet `user_data` already set.

#### External secrets

```yaml
security:
  secrets: external

stack:
  droplet: web-01
  compose:
    file: ./stack/docker-compose.yml
  env:
    keys:
      DOMAIN: app.example.com
  secrets:
    script: ./scripts/fetch-secrets.sh
    env_file: .env.secrets
```

With `security.secrets: external`:

- secret-like `stack.env.keys` are rejected before apply;
- `stack.env.file` is rejected (it may contain secrets);
- `database.connection_env` password/URI fields are not written into user_data; the secrets script must supply them. Host/port/user/database remain in `.env`;
- `stack.secrets.script` is required, copied to the droplet, and executed after the non-secret `.env` is written and before `compose up`;
- `stack.secrets.env_file`, when set, is passed to the script as `SECRETS_ENV_FILE`;
- `grape audit` reports missing scripts/env files or secret-like user_data as errors.

The script is yours: fetch from a secret manager, cloud KMS, or an operator-managed channel. GrapeVine does not store the secret values. Your compose file must reference the secrets file (for example `env_file: .env.secrets`) or consume the values the script makes available.

Omit `security.secrets` to keep the legacy `user-data` behavior; the audit then warns about secret-like values.

### Tags

A tag may be a string or `{ name, resources? }`. Apply always `createTag(name)`. If `resources` is present, it then `tagResource(name, resources)` with `{ resource_id, resource_type }` pairs. That attachment is for **already-known** DigitalOcean ids, not names from this apply.

### SSH keys

Required: `name`. You must supply `public_key` / `publicKey` or `generate: true`. Missing both throws at apply, not at Zod (`public_key` is optional in the schema).

`generate: true` calls `createSSHKey(name)` (RSA 4096), writes the OpenSSH private key to `private_key_path` or `.grape/ssh/<name>`, then uploads `publicKey`. The apply result reports the saved path (`ssh_keys[].private_key_path`, `private_key_paths`, and a warning). It never includes private key material.

### VPCs

Required: `name`. `region` falls back to config `region`. `ip_range` is optional at schema; DigitalOcean may still require a usable range.

### Droplets

Required on the blueprint: `name`, `size`, `image`. `region` is optional on the object because apply fills `config.region`.

Two on-disk shapes are valid entries:

**Flat** (preferred in the numbered blueprints):

```yaml
droplets:
  - name: web-01
    size: s-1vcpu-1gb
    image: ubuntu-24-04-x64
    vpc: main
```

**Wrapped** (used in `examples/grape.config.yaml`):

```yaml
droplets:
  - blueprint:
      name: web
      droplet:
        name: web-01
        size: s-1vcpu-1gb
        image: ubuntu-24-04-x64
```

`unwrapDropletEntry` pulls `.blueprint.droplet` out. `volumes` is `string[]`. Apply resolves names from `resources.volumes` created or adopted in the same run into volume ids; a full volume id passes through. An unknown name that is not a volume id throws before the droplet is created.

### Firewalls

Required: `name`. Attach with `droplets` (names from this apply), `droplet_ids` (numbers), and/or `tags`.

Rules accept `inbound` / `outbound` or `inbound_rules` / `outbound_rules`. `sources` / `destinations` may be:

- a string list (`"0.0.0.0/0"`, `tag:prod`, `droplet:123`)
- a DigitalOcean object (`addresses`, `droplet_ids`, `load_balancer_uids`, `kubernetes_ids`, `tags`)

`kubernetes_ids` and `load_balancer_uids` are payload shape only. Apply does not create DOKS clusters, and load balancers are created **after** firewalls, so a same-apply LB uid will not be available yet.

### Domains, load balancers, alerts, apps

All four arrays are first-class apply resources. Domain records require `type`, `name`, `data`. For each declared record, apply creates it when no live record has the same type/name, updates the sole match in place, and errors when several match. Two declared records with the same type/name are rejected. Alert policies require `description`, `type`, `value` (`window` defaults `"5m"`, `enabled` defaults `true`). Apps require `spec.name`; the rest of `spec` is passed through to App Platform, including top-level `ingress`, `workers`, `jobs`, `envs`, and `features`. Routing can also live on component `routes`; App Platform compiles those into ingress rules.

### Volumes and reserved IPs

`resources.volumes` creates or adopts a volume by unique name in its region. A droplet `volumes: [name]` attaches it at create time.

`resources.reserved_ips` has no name. Use `ip` to adopt exactly that address, or `assign_to` / `droplet_id` to adopt the unique reserved IP assigned to that droplet or create one. Apply never searches by region alone. If an explicit IP is unassigned, apply assigns it; if it is assigned to a different droplet, apply errors.

Grapevine does not compile a Juice/Sig app into `spec`. You write the App Platform document yourself. The Juice static site path is Spaces + CDN + a certificate, not App Platform.

### Spaces, certificates, CDN

```yaml
spaces:
  - name: replace-space-name   # DNS-style, 3–63 chars
    region: nyc3
    acl: public-read            # or private (the create default)
    sync:                       # optional: upload a local directory after create/adopt
      dir: apps/juice/dist
      prefix: ""
      delete: true              # remove remote keys under the prefix that are absent locally
      cache_control: public, max-age=31536000, immutable
certificates:
  - name: juice-static
    type: lets_encrypt          # default
    dns_names: [static.example.com]
    # wait: false               # skip the CDN-attach poll
cdn:
  - space: replace-space-name
    ttl: 3600                   # 60 | 600 | 3600 | 86400 | 604800
    custom_domain: static.example.com
    certificate: juice-static   # name, or set certificate_id
```

Spaces calls need `DO_SPACES_ACCESS_KEY_ID` and `DO_SPACES_SECRET_ACCESS_KEY` (or `credentials.spaces_access_key_env` / `spaces_secret_key_env`). CDN and certificates use `DO_TOKEN`. Custom certificates take `private_key` / `leaf_certificate` / `certificate_chain`, or the same fields with an `_env` suffix. Apply does not print that PEM material.

Grapevine's Spaces provider helpers (`putSpaceObject`, `listSpaceObjects`, `deleteSpaceObject`, bulk/copy/presigned URLs) and a `spaces[].sync` directory can upload or remove files. `grape apply` syncs a declared `sync.dir`; a public Juice Vite build still needs a separate build step before that sync.

## Top-level shortcuts (folded into `resources`)

```yaml
networking:
  vpc: true                       # creates { name: digitalocean-vpc, region }
  # vpc: { name: main, ip_range: 10.10.0.0/16 }
  domain: example.com             # appends resources.domains unless already present
  # ssl: true                     # rejected; use resources.certificates
  # cdn: true                     # rejected; use resources.cdn

firewall:
  name: main
  inbound: […]
  outbound: […]

ssh:
  name: main
  public_key: ssh-ed25519 …
```

Folding happens in `normalizeResources` **after** schema parse, during apply (and during CLI count). A document that only uses shortcuts still needs `provider: digitalocean`.

Top-level `firewall` is pushed only if at least one of `inbound`, `outbound`, `inbound_rules`, `outbound_rules` is present. A name-only firewall block is ignored.

`networking.vpc: true` names the VPC `${provider}-vpc` → `digitalocean-vpc`. Prefer an explicit `resources.vpcs` entry so droplet `vpc:` can use a name you chose.

## `blueprint` (legacy hoist)

```yaml
provider: digitalocean
blueprint:
  name: web
  droplet:
    name: web-01
    size: s-1vcpu-1gb
    image: ubuntu-24-04-x64
    region: nyc1
  vpc:
    name: main
    region: nyc1
  firewall:
    name: web
    inbound: []
```

`hoistBlueprintDocument` copies these into `resources.droplets/vpcs/firewalls` **before** parse. If `provider` is missing on a hoisted document, the hoist inserts `"digitalocean"`.

Hoist is not recursive into WordPress-shaped YAML. A file with `runtime:` and `services.database` is not this `blueprint` object and will not become a grape config.

## Fields that are rejected

```yaml
services:
  frontend:
    type: app
    entry: apps/front
```

Loose `services` maps fail validation: they parse, but apply would ignore them, so the schema rejects them with a message pointing at `stack`. A stack-shaped object (`droplet` + `compose`) is accepted and applied as `stack`.

Do not write `type: postgres` under a loose `services` map and expect a managed database. Use `resources.databases` or a compose service on a droplet.

Top-level `monitoring` is rejected; alert policies belong under `resources.alert_policies`. Boolean `networking.ssl` / `networking.cdn` are rejected too; use `resources.certificates` and `resources.cdn`.

## JSON is allowed

The loader does not require YAML:

```json
{
  "provider": "digitalocean",
  "region": "nyc1",
  "resources": {
    "tags": ["grapevine"]
  }
}
```

`parseConfigText` treats a trimmed document that starts with `{` or `[`, or a source ending in `.json`, as JSON first.

## CLI

```text
grape validate -c <path|url>
grape plan     -c <path|url>
grape apply    -c <path|url> [--dry-run] [--json]
grape destroy  [-c <path|url>] [--tag <tag>] [--yes]
grape status   [-c <path|url>] [--json]
grape init     [blueprint] [--list] [--force]
grape help
```

`kiwi --grape -c ./grape.config.yaml` delegates to `grape apply`. Extra flags live on the `grape` binary.

`destroy --tag` matches droplets and clearly attached firewalls. A tag created by a just-completed apply can take a few seconds to appear on the droplets; if the tag is found but no tagged droplets are, wait briefly and re-run. Deleting the tag immediately can leave droplets behind.

## Related

- [Apply lifecycle](./grapevine-apply.md)
- [Tutorial](./grapevine-tutorial.md)
- [API Reference](./grapevine-api.md)
