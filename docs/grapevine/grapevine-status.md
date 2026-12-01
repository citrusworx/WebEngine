# Grapevine Status

Honest snapshot of `@citrusworx/grapevine` against `libraries/grapevine/src`. The dashboard contract is `grape catalog --json` / `catalog/digitalocean.json`. DigitalOcean is the only provider. The catalog shape is how a second cloud would plug in later; AWS and GCP are not implemented.

The goal is the same as Juice’s and Sig’s maturity writing: make it easy to answer what is ready today, what is usable but still evolving, and what is still early.

**Active development**, DigitalOcean-only. The apply engine, CLI, and DO HTTP helpers are implemented. There is no multi-cloud abstraction layer, no GUI, no state file, and no drift reconciler.

Workspace index: “Active development” — agreed. Older docs that listed AWS/Linode as “coming soon” in a support table implied a provider interface that does not exist.

Related: [Roadmap](./grapevine-roadmap.md) for direction. [API](./grapevine-api.md) for the surface as it exists.

## Maturity levels

### `Stable`

The feature is usable today, central to the Grapevine experience, and unlikely to change dramatically in basic concept. Active development still means the package version can move; the *idea* is settled.

### `Emerging`

The feature is useful and present, but the API, conventions, or implementation details are still likely to evolve.

### `Early`

The feature exists, but it is still exploratory, incomplete, or not yet something Grapevine should strongly promise as a finished public surface.

### `Draft`

The feature is more of a direction than a hardened part of the runtime.

## Matrix

| Area | Maturity | Notes |
|---|---|---|
| `provider: digitalocean` schema | Stable | Literal only. Rejecting `aws` is the identity of the config. |
| `loadGrapeConfig` path / URL | Stable | YAML or JSON. Always pass `-c`. |
| `grape validate` | Stable | Zod + normalized counts. No DigitalOcean. |
| `grape audit` | Emerging | Offline SSH, firewall, VPC, database, secret, and deprecated-flag checks. `--strict` fails warnings. No DigitalOcean. |
| Apply create order | Stable | tags → SSH → VPC → databases → droplets (+ stack user_data) → firewalls → domains → LBs → alerts → apps → Spaces → certificates → CDN. Tested with mocks. |
| Same-apply `vpc:` / `droplets:` maps | Stable | Process-local. Easy to misuse; behavior is consistent. |
| `createDroplet` / `createVPC` / `createFireWall` | Stable | Real POSTs through `doRequest`. |
| `DO_TOKEN` / `credentials.env` | Stable | Env only. Live `status`/`destroy` use `credentials.env` when `-c` is passed. |
| CLI `grape apply` | Emerging | Create-first with selective adopt; firewall rules and declared attachments reconcile; `--dry-run` aliases `plan`; human receipt or `--json`; no rollback. |
| In-repo blueprints `01`-`07` + KiwiPress packs | Emerging | Honest starters; `grape init` copies files or pack directories. `06` is SSH-only; `07` and both KiwiPress packs use app-managed TLS. |
| Secure Citrode blueprint / wizard | Emerging | `06-citrode-secure-host` and `grape init --wizard citrode`; generated config is validated and strict-audited before write. |
| Secure web / TLS declaration | Emerging | `security.tls: app-managed \| managed \| none`; audit recognizes stacks vs certificates/CDN and no longer warns blindly when a TLS story is declared. `07-citrode-secure-web` and both KiwiPress packs use Traefik/Let's Encrypt; `grape init --wizard citrode --web` generates the `07` shape. |
| Function CRUD (list/get/update/delete) | Emerging | Broad HTTP surface; `destroy` uses unique-name / tag matching. |
| `grape status` | Emerging | Live tables (droplets/VPCs/firewalls/domains) plus optional config overlap. **Not drift.** |
| `grape diff` | Emerging | Read-only live comparison by identity: create/adopt/update/unchanged/refuse/ambiguous. Compares DNS records, Space ACLs, and CDN TTL/custom domain/certificate. No state file. |
| App Platform / LB / alerts / databases in apply | Early | Create-only. Apply lists the live resource first and refuses a duplicate name before creating anything. Domains adopt a unique name and update one live record per type/name; multiple is an explicit error. |
| Spaces + CDN + certificates | Emerging | `resources.spaces`, `resources.cdn`, `resources.certificates`. Unique-name adopt on apply; a declared bucket ACL and CDN TTL/custom domain/certificate are reconciled, and a declared `sync` directory is uploaded. Provider helpers add object put/list/delete, bulk delete, copy, presigned URLs, and CDN purge. `wait: true` polls the CDN edge. CDN is deleted before certificates and Spaces. Let's Encrypt is polled only when a same-apply CDN entry references the cert. No Vite build step. |
| Managed databases + `stack` | Emerging | `resources.databases` POST `/databases`; `trusted_sources` reconciles the database firewall after droplets; `stack` generates droplet cloud-init. |
| Provider catalog | Emerging | `digitalOceanCatalog` plus `catalog/digitalocean.json`. Honest maturity per product. `grape catalog` does not call the API. |
| Offerings | Emerging | `grape offerings` lists regions, sizes, public images, database options, and Kubernetes versions. Requires `DO_TOKEN`. Mocked tests only. |
| Telemetry | Emerging | Alert policies, uptime checks, and droplet bandwidth/CPU/memory. CPU and memory need the monitoring agent. |
| Projects / volumes / DOKS clusters | Emerging | List/get/create/delete. YAML apply adopts a unique name (clusters do not reconcile node pools). A droplet `volumes: [name]` resolves same-apply volume ids; day-two volume and DOKS helpers exist outside apply. |
| Reserved IPs / registry / account | Emerging | Reserved IPs are YAML via `resources.reserved_ips`, identified by explicit `ip` or by the droplet they are assigned to. Registry is list/get/create/delete plus repository and garbage-collection helpers. Account summary omits the token. |
| Billing | Early | Balance, invoice list/preview, invoice PDF/CSV/summary, and billing history. Payment methods are not in the public API. A 403 is reported with a team-role/organization hint. A missing billing scope is `billing.error`, not a failed inventory. |
| Images / Insight security | Early | YAML `resources.images` imports or adopts a custom image and waits for `available`; a droplet `image:` name resolves to it. Insight scans stay provider/CLI helpers with `waitForSecurityScan`. |
| `generate: true` SSH | Emerging | Writes OpenSSH private key to `.grape/ssh/<name>` (or `private_key_path`); apply reports the path. |
| Docs as product surface | Emerging to Stable | Tutorial, topics, patterns, anti-patterns now exist next to the API. |
| Idempotent apply / state | Emerging | Unique-name adopt for tags, domains, droplets, VPCs, firewalls, SSH keys, Spaces, certificates, CDN origins, projects, images, volumes, clusters, and reserved IPs; adoption lists paginate. Firewall rules and explicitly declared attachments reconcile in place. One DNS record per type/name is updated, multiple is an error. No state file. Databases, apps, load balancers, and alert policies are create-only and refuse a duplicate name. |
| Drift / reconcile | Draft | `grape diff` is a read-only comparison, not a reconciler. No state file or auto-converge. |
| Destroy-from-YAML | Emerging | Conservative unique-name / `--tag` teardown; requires `--yes` off-TTY. |
| grapeGUI / hosted dashboard | Draft | This package does not serve a UI. The catalog, offerings, and live inventory are what a WebEngine dashboard should read. |
| Second cloud provider | Draft | Not implemented. `ProviderCatalog` / `catalog/digitalocean.json` is the extension point. Schema `provider` is still the literal `digitalocean`. |
| Volumes / DOKS | Emerging | Cluster and volume create/list/delete; same-apply volume attachment by name. Day-two helpers cover volume resize/attach/detach and DOKS kubeconfig/upgrade/node-pool update/node delete. See the catalog. |
| Functions | Draft | Namespaces, scheduled triggers, and namespace access keys are wrapped. Function actions/packages are deployed with `doctl`/`faas`, not the REST API. No YAML apply. |

## What is shipped

| Area | Source | Used by `apply`? |
|---|---|---|
| Zod grape config | `config/schema.ts` | yes |
| Load file or HTTP(S) | `config/load.ts` | CLI |
| Normalize + apply | `config/apply.ts` | CLI `apply` |
| `grape` CLI | `bin/cli.ts` + `cli/` | apply / audit / plan / validate / status / destroy / init / catalog / offerings / telemetry |
| Security audit | `config/audit.ts` | CLI `audit` (`--strict`) |
| Droplets | `droplet/droplet.ts` | yes |
| VPC + peering | `vpc/vpc.ts` | VPC create yes; peering no |
| Firewalls | `firewall/firewall.ts` | yes (rules and declared attachments reconcile) |
| SSH keys | `ssh/ssh.ts` | yes |
| Tags | `tags/tags.ts` | yes |
| Domains + records | `networking/domains.ts` | yes |
| Load balancers | `networking/load-balancer.ts` | yes |
| Alert policies | `monitoring/monitoring.ts` | yes |
| App Platform | `apps/apps.ts` | yes |
| Managed databases | `databases/databases.ts` | yes (trusted sources reconcile) |
| Spaces | `spaces/spaces.ts` | yes (S3 SigV4; needs Spaces keys) |
| CDN endpoints | `cdn/cdn.ts` | yes |
| Certificates | `certificates/certificates.ts` | yes |
| Stack / compose bootstrap | `config/stack.ts` | yes (droplet `user_data`) |
| External secrets | `security.secrets: external`, `stack.secrets.script` | yes (script runs before compose-up; DB password/URI overlay skipped) |
| Images | `images/images.ts` | yes (import/adopt + wait; droplet image name resolves) |
| Projects | `projects/projects.ts` | yes (unique-name adopt) |
| Volumes | `volumes/volumes.ts` | yes (unique name in region; droplet attach by name) |
| Kubernetes clusters | `kubernetes/kubernetes.ts` | yes (cluster + initial node pools; adopt skips pool reconcile) |
| Reserved IPs | `reserved-ips/reserved-ips.ts` | yes (explicit ip or assigned droplet; assign/unassign actions) |
| Registry | `registry/registry.ts` | no (list/get/create/delete + GC) |
| Account / billing | `account/account.ts`, `billing/billing.ts` | no |
| Offerings | `offerings/offerings.ts` | no (read-only CLI) |
| Metrics / uptime | `monitoring/metrics.ts`, `monitoring/uptime.ts` | alerts yes; metrics and uptime checks no |
| Snapshots | `snapshots/snapshots.ts` | no (list/get/delete + droplet snapshot create/wait) |
| Provider catalog | `providers/catalog/catalog.ts` | n/a |
| Security (Insight) | `security/security.ts` | no (scan/settings/suppression + wait) |
| Droplet actions log | `deploy/deployment-log.ts` | no |
| `cleanPayload` / `parseYAML` | utilities | internally |
| Tests | `*.test.ts` + Vitest | CLI, schema, apply, several providers |

## What is rejected at validation

| Config field | Behavior |
|---|---|
| `services` (loose map) | Rejected unless stack-shaped (`droplet` + `compose`); use `stack` |
| `networking.ssl` / `networking.cdn` | Rejected. Use `resources.certificates` and `resources.cdn` |
| `monitoring.enabled` / `monitoring.alerts` | Rejected. Use `resources.alert_policies` |

## What is not shipped

| Claim you may have seen | Reality |
|---|---|
| AWS, Linode, Azure, GCP | No `src/providers/<name>` |
| grapeGUI / `yarn grapevine gui` | No binary |
| WebEngine dashboard | Not this package |
| `DigitalOcean` class with `.Droplet.create` | Flat function exports |
| SSH provisioning (run scripts over SSH) | `user_data` on droplet create only |
| State / plan / destroy | `grape plan` is a local dry-run. `grape destroy` matches unique live names. There is still no state file. Re-apply adopts tags, domains, Spaces, CDN origins, and certificate names; it updates one live DNS record per type/name and reconciles a declared Space ACL or CDN TTL/custom domain/certificate |
| Drift detection | `grape status` overlap is name presence. `grape diff` compares identity and selected reconciled fields; it is not a full desired-state diff |
| Dry-run | `grape plan` and `grape apply --dry-run` are local. They do not GET DigitalOcean |
| Cost estimation | No |
| Terraform / Docker drivers | No |
| Function actions/packages via REST | No public API; use `doctl serverless` / faas. Namespaces, triggers, and access keys are wrapped. |
| Cluster-level DOKS autoscaler configuration | No. Node-pool `auto_scale` / `min_nodes` / `max_nodes` are supported. |
| AWS, GCP as catalog entries | No. The catalog shape is the extension point; those ids are not listed |
| `grapevine init --config` | Invented CLI in an old infra README |
| WordPress YAML as grape apply | Use `examples/blueprints/kiwipress-*` packs; `src/blueprints/wordpress/` is a pointer README |

`NukeDroplet` / `deleteDroplet` still exist as functions. `grape destroy` is the YAML / `--tag` path; it is conservative and it does not empty Spaces.

## Strongest areas

These are the parts of Grapevine that are already carrying real value:

- DigitalOcean-only schema that refuses to lie about other clouds
- `grape validate` without HTTP
- apply order plus same-apply name maps
- in-repo `01`–`04` blueprints
- function exports that match DigitalOcean HTTP

These form the strongest case for Grapevine as a typed DO client plus a create engine.

## Most promising emerging areas

These are already useful, but still need refinement before they feel fully settled:

- CLI apply (receipts, partial failure, duplicate creates)
- applying domains / LBs / apps with the same teaching depth as droplets
- documentation as a product surface
- `grape destroy` (unique-name / tag teardown; not a full inverse of every create)

These areas are what will most directly move Grapevine from “active development” toward a calmer 1.0 story — still DigitalOcean-first.

## Early or draft areas

These should be treated more carefully in positioning:

- `grape status` as inventory
- Insight scans from YAML (images are applied; scans are actions)
- full drift/state/reconcile (`grape diff` is read-only)
- grapeGUI
- a second provider (catalog shape only; do not add a fake AWS/GCP entry)
- cluster-level DOKS autoscaler configuration
- full idempotent re-apply, a Vite build step before `spaces[].sync`, and full drift (Spaces/CDN/certs/sync exist; those gaps do not)

These can absolutely be valuable later. They should not yet be the center of the Grapevine promise.

## What “apply” actually means

Grapevine does not reconcile a desired state.

- `validate` parses a document.
- `apply` creates in order, and adopts a unique live name for some types (tag, domain, VPC, droplet, firewall, SSH key, Space, certificate, CDN origin, project, volume, Kubernetes cluster). A firewall updates its rules and explicitly declared attachments in place. A domain updates the sole live record with the same type/name, creates one when none exists, and errors when several exist. A reserved IP is identified by explicit address or by its assigned droplet.
- `status` prints token presence, live tables, and optional name overlap. It is not drift.

If you put `vpc: staging` without creating that VPC in the same run and it is not already a unique VPC of that name, you get a droplet without that `vpc_uuid`. A second apply adopts a unique existing tag or domain, updates one live DNS record per type/name, and adopts a reserved IP by address or assigned droplet. It refuses a database, app, load balancer, or alert policy whose identity already exists, and it skips a Space, certificate, or CDN origin that already matches uniquely without updating it.

## Tests

```bash
yarn workspace @citrusworx/grapevine test
yarn workspace @citrusworx/grapevine test:live   # opt-in; creates real DigitalOcean resources
```

Normal coverage is real and mostly mocked: schema, load, apply order, CLI parse/validate, several provider HTTP payloads, and a fixture-replayed contract harness (`src/contract/`) that fails on any unrecorded request. The live smoke and `test:live:*` harnesses are opt-in and excluded from `yarn test`; they cover volume actions, Functions namespaces/keys/triggers, Spaces/CDN, DOKS, image import, registry GC, billing, and the App Platform duplicate guard. See [Live smoke](./grapevine-live-smoke.md). Docs examples were checked against source, not billed from this change.

## Integration (what is real)

**Kiwi.** Optional. The `kiwi` CLI can delegate to `grape` on `PATH`. Grapevine does not import Kiwi.

**Nectarine / Juice / Sig.js / Seltzer.** No special clients. `05-static-site-spaces.yaml` can provision the DigitalOcean side of a public Juice static site (Space + CDN + certificate). Grapevine still does not build `@citrusworx/juiceapp`, but `spaces[].sync` uploads a built directory and `wait: true` can poll the CDN edge. What's next for Juice: idempotent re-apply across resource types, a build step before sync, and full drift. App Platform is a different path and is not the Juice static-site choice.

**`@citrusworx/types`.** Declared dependency. Unused in `libraries/grapevine/src`. Shared deployment types are not a second config format.

**WebEngine.** Does not invoke `applyGrapeConfig` from this package’s source. There is no dashboard here.

## Recommended positioning right now

If Grapevine is being described externally or internally, the most honest current positioning is:

> Grapevine is a DigitalOcean provisioning library: a Zod grape config, an apply engine (create, plus unique-name adopt for some types), a `grape` CLI (`validate` / `plan` / `diff` / `apply` / `status` / `destroy` / `catalog` / `offerings` / `telemetry`), and function wrappers around DigitalOcean HTTP. `grape catalog --json` is the dashboard contract for offerings, inventory, and telemetry coverage. It is not Terraform, not multi-cloud, and not a GUI. A second provider is not implemented. It does not build the Juice static site; it can sync a built directory.

That framing matches the strongest current reality.

Less accurate positioning right now would be:

- a multi-cloud IaC platform
- desired-state / drift-aware infrastructure
- a WebEngine control plane
- a blueprint marketplace
- `DigitalOcean.Droplet.create` OOP

## Practical interpretation

If you are building with Grapevine today:

- confidently use `01`–`04`, `grape validate` / `apply`, `createDroplet` / `createVPC` / `createFireWall`
- use `grape status` only as token + counts
- use `grape diff -c` for a read-only create/adopt/refuse/update comparison
- use function deletes when you are done
- treat state, destroy-from-YAML, other clouds, and GUIs as things you live without

That is the cleanest adoption model for the current state of the system.

## Suggested reading

- [README](./README.md) — model and showcase
- [Tutorial](./grapevine-tutorial.md) — guided stack
- [Getting Started](./grapevine-getting-started.md)
- [Roadmap](./grapevine-roadmap.md)
- [Troubleshooting](./grapevine-troubleshooting.md)
