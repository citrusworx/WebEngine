# Grapevine Roadmap

## Current position

Grapevine is no longer just an idea for “YAML that might talk to a cloud.”

It is a DigitalOcean provisioning library with five visible layers:

- `grapeConfigSchema` in `config/schema.ts` (`provider` literal `"digitalocean"`)
- load from path or HTTP(S) in `config/load.ts`
- `applyGrapeConfig` create loops in `config/apply.ts`
- `grape` CLI (`validate` / `apply` / `status`) in `bin/cli.ts`
- HTTP helpers under `src/providers/digitalocean/`

The strongest part of Grapevine today is still the DigitalOcean-first model: one real adapter, a schema that refuses other clouds, and an apply order that makes `vpc:` / `droplets:` work **inside one process**. The next strongest areas are the function exports (list/get/delete) and the in-repo `01`–`04` blueprints.

The dashboard contract is the provider catalog (`grape catalog --json` and `catalog/digitalocean.json`). It describes DigitalOcean product areas, maturity, operations, YAML apply, and auth env vars. A second cloud is another `ProviderCatalog` with the same `schema_version`. No second provider is implemented.

The weakest areas are still:

- apply is create-first: tags, domains, droplets, VPCs, firewalls, SSH keys, Spaces, certificates, CDN origins, projects, volumes, and clusters adopt a unique live name; databases, apps, load balancers, and alert policies are create-only and refuse a duplicate identity. Firewall rules, one DNS record per type/name, Space ACLs, and CDN TTL/custom domain/certificate reconcile; most other adopted resources are still not updated
- `grape status` is not drift; `grape diff` is a read-only comparison, not a reconciler
- several schema ghosts (`services`, `monitoring`, boolean `networking.ssl` / `networking.cdn`) are now rejected at validation. Spaces, CDN endpoints, and certificates are real resources; full re-apply and an apply-driven static sync are not
- tests beyond mocked HTTP

Active development is the honest label. The DigitalOcean create path is real enough to teach in depth; it is not Terraform and not frozen.

---

## What is already true

### 1. DigitalOcean is a finished idea, not a sketch

The schema’s `provider` field is a literal. Tests reject `aws`. There is one provider directory. That loop is small, tested, and the identity of the library.

What that means for the roadmap: Grapevine does not need a fake multi-cloud interface. It needs better *edges* (idempotency, receipts) around this one adapter. A second provider is a later folder under `providers/`, not a YAML string.

### 2. Validate and apply are different jobs

`grape validate` never calls DigitalOcean. `grape apply` always creates. That split is enough to CI-check documents and to keep billed calls explicit.

A future `--dry-run` that pretends to know DigitalOcean uniqueness would be a step sideways unless it actually GETs live names. Teaching `validate` as the rehearsal is cheaper and already true.

### 3. Same-apply name maps are the composition model

`vpc: name` and `droplets: [name]` are not inventory queries. They are maps filled by earlier creates in `applyGrapeConfig`. That limitation is currently a feature: the runtime stays readable.

The roadmap should not “fix” this by silently searching the account unless that lookup is explicit (`vpc_uuid`, `droplet_ids`, or a new, documented `resolve: existing` field). Silent import is how people get attached to the wrong VPC.

### 4. Functions are a larger surface than YAML

List/get/update/delete exist for droplets, VPCs, firewalls, domains, LBs, apps, keys, tags, and more. Apply updates existing firewalls and DNS records; most other adopted resources still POST once.

That is a real SDK kernel for operators who outgrow a one-shot stack. It is not a second config format.

### 5. The CLI is the operator surface, not a control plane

`validate`, `plan`, `diff`, `apply`, `destroy`, `status`, `init`, plus `catalog`, `offerings`, and `telemetry` / `metrics`. Kiwi may delegate. grapeGUI does not exist. WebEngine should read the catalog and the live helpers; it should not grow a second DigitalOcean client.

The product story is a file plus a token, and a catalog a dashboard can trust. The roadmap should deepen that story, not pretend AWS or GCP exist.

---

## What is still holding Grapevine back

### 1. Create-first apply still surprises people

Re-apply as converge is the first habit from Terraform. Duplicate creates and partial failures are the first production scars.

The first workflow is now re-runnable: tags and domains adopt a unique live name, one live DNS record per type/name is updated in place, a same-apply volume can attach by name, and reserved IPs adopt by explicit address or assigned droplet. Droplets, VPCs, firewalls, SSH keys, Spaces, certificates, CDN origins, projects, volumes, and clusters also adopted. Firewall rules, Space ACLs, and CDN TTL/custom domain/certificate reconcile in place, and databases, apps, load balancers, and alert policies refuse a duplicate identity instead of POSTing again, but most other adopted resources are not updated. That is the remaining gap before "apply twice" is boring.

### 2. Generated SSH keys need an operator habit

`generate: true` writes the private key to `.grape/ssh/<name>` (or `private_key_path`) and reports the path. Authors who SSH without `-i` still fail. The remaining work is teaching, not missing writes.

### 3. `grape status` looks like drift

Account counts and file counts are both useful. Naming the command `status` invites a Terraform reading. Custom `credentials.env` is now honored when `-c` is passed; without `-c`, status reads `DO_TOKEN`.

That is teachable. Keep it sharp: print that live mode is account-wide; never claim a diff until a diff exists.

### 4. Schema fields that do not apply

Shipped: the schema now rejects `services` unless it is stack-shaped, top-level `monitoring`, and boolean `networking.ssl` / `networking.cdn`. The remaining schema-honesty work is keeping new fields from appearing before their apply path exists.

### 5. Tests do not cover live DigitalOcean

`apply.test.ts` and provider tests mock HTTP. A fixture-replayed contract harness now asserts create payloads and recorded response parsing in normal CI (`src/contract/`), but it is still not a live account. A 1.0 claim that “apply provisions a VPC” cannot rest on fixtures alone — at least one optional integration job belongs on the far side of this list.

Docs can be honest without those tests. A 1.0 claim cannot.

---

## Revised status

If Grapevine is viewed as an IaC platform, its current maturity looks roughly like this:

- DigitalOcean schema and client: strong
- validate CLI: strong
- apply as ordered creates plus selective unique-name adopt: strong for the first DigitalOcean workflow, with a sharp re-apply model for the rest
- function CRUD: useful and unevenly documented
- status CLI: useful and easy to over-read
- Docs as product surface: much stronger after the tutorial and topic pages
- State / drift: not started. `grape destroy` exists and is still conservative. Spaces/CDN/certs are emerging, not a finished Juice host
- Multi-cloud / GUI: not started, and not the current goal

In practical terms:

- Grapevine already feels like a real DigitalOcean provisioning layer for CitrusWorx
- Grapevine does not yet feel like a complete alternative to Terraform, and it should not try to until DigitalOcean create/delete is boring

That is a strong place to be.

---

## Priorities

### Priority 1. Keep the DigitalOcean-only model obvious

The next work that helps the most is not a new cloud. It is:

- examples that look like stacks, not invented OOP
- anti-patterns for dashboard and Terraform habits
- a guided tutorial that includes validate → apply → status on real blueprints

This docs set is that work. Keep it aligned with `libraries/grapevine/src` when the code moves.

### Priority 2. Make apply safer to re-run *or* louder when you must not

Shipped: unique-name adopt for tags and domains; one live DNS record per type/name updated in place with multiple matches as an explicit error; same-apply volume attachment by name; reserved IPs identified by explicit `ip` or assigned droplet. Tags, VPCs, droplets, firewalls, SSH keys, Spaces, certificates, CDN origins, projects, volumes, and clusters already adopted. Databases, apps, load balancers, and alert policies now refuse a duplicate identity before any create.

Remaining:

1. narrow adopt/update for databases, apps, load balancers, and alert policies, once update semantics exist
2. make those refusals resumable (an intentional `--adopt` or equivalent) without inventing a hidden state file

Do not add a hidden state file in `~/.grapevine` unless it is versioned, documented, and optional. A surprise backend is worse than create-only.

### Priority 3. Persist or refuse generated SSH keys

Shipped: `generate: true` writes an OpenSSH private key to `private_key_path` or `.grape/ssh/<name>` (mode `0600`), reports the path, and never prints key material. Remaining: keep `.grape/` gitignored and teach `ssh -i`.

### Priority 4. Give status an honest comparison

Shipped: `grape status` stays token + counts and `grape diff -c` performs a read-only live comparison with `create` / `adopt` / `update` / `unchanged` / `refuse` / `ambiguous`. It compares DNS records, Space ACLs, and CDN fields; other adopted resources report `adopt`.

Remaining: full desired-state drift, a state file, and automatic convergence. `grape diff` does not fix anything.

### Priority 5. Trim or honor schema ghosts

Shipped: loose `services`, top-level `monitoring`, and boolean `networking.ssl` / `networking.cdn` are rejected at validation. `services` is still accepted when stack-shaped (`droplet` + `compose`).

Remaining: CDN-edge wait and an apply-driven build-and-sync of a Vite `dist/` (Spaces object helpers exist).

### Priority 6. Secure recipes and audit

Shipped: `grape audit` (offline SSH/firewall/VPC/database/secret checks with `--strict`), firewall rule reconciliation, explicit reserved-IP/volume/DNS reconciliation, `06-citrode-secure-host` with `grape init --wizard citrode`, `07-citrode-secure-web` with `security.tls: app-managed` and a Traefik/Let's Encrypt stack, and the web profile in `grape init --wizard citrode --web`. Remaining: managed-database trusted sources, a secret-injection story that does not put long-lived secrets in `user_data`, and live TLS verification.

### Priority 7. Stay complementary to CitrusWorx

Grapevine should not grow a dashboard, a Juice theme, or a Nectarine compiler. If a pattern needs a UI, the answer is DigitalOcean’s UI or a future app — not grapeGUI in this package.

A second provider only when a real adapter exists.

---

## Recommended build order

1. Keep docs and examples locked to source (ongoing).
2. SSH generate persistence or removal from apply YAML.
3. Status help text / `credentials.env` consistency.
4. Schema ghosts: done — loose `services`, `monitoring`, and boolean `networking.ssl` / `cdn` are rejected.
5. Extend unique-name adopt to databases/apps/LBs/alerts **or** add a clearer duplicate error. Done: they refuse a duplicate identity.
6. Only then: `grape diff`, destroy-from-YAML, or a second provider — not all at once.

---

## What would not move Grapevine upward

- Shipping `provider: aws` in docs or schema without `src/providers/aws`
- grapeGUI before apply is idempotent-or-explicit
- a WebEngine dashboard that pretends to drive Grapevine without calling `applyGrapeConfig`
- inventing `DigitalOcean.Droplet.create` in documentation
- Terraform state compatibility as a 0.3 headline
- WordPress sketches treated as applyable blueprints
- Multi-cloud tables that list “coming soon” clouds

Those would blur the split that justifies this library: **honest DigitalOcean creates from a file.**

---

## Summary

Grapevine is in a meaningfully stronger place than a provider stub.

It now has:

- a credible DigitalOcean schema and HTTP client
- an apply engine with a documented order
- a CLI that validates without spending money
- in-repo blueprints that match that engine
- a documented split with Terraform, GUIs, and other clouds

The next stage is not inventing Grapevine from scratch.

The next stage is refinement:

- make apply less surprising to re-run
- make generated keys usable
- make status unable to pose as drift
- keep DigitalOcean-only until another adapter is real

That is a strong place to be. Until those land, the docs stay with [Status](./grapevine-status.md) and the APIs in `libraries/grapevine/src`.
