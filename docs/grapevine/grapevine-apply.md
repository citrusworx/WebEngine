# Grapevine Apply Lifecycle

What `applyGrapeConfig` actually does, in the order `libraries/grapevine/src/config/apply.ts` does it.

`grape apply -c …` is load + this function + print JSON. There is no other apply engine.

## Picture

```text
config (already validated)
        │
 resolveToken          →  getDoToken(credentials.env)
        │
 normalizeResources    →  fold networking / firewall / ssh
        │
 (validation already rejected loose `services`, `monitoring`, `networking.ssl`/`cdn`)
        │
 tags → projects → ssh_keys → vpcs → volumes → kubernetes
      → images → databases → droplets (+ stack user_data) → reserved_ips
      → firewalls → domains → load_balancers → alert_policies → apps
      → spaces → certificates → cdn
        │
 return ApplyResult
```

Most loops are **create**. Tags, domains, droplets, VPCs, firewalls, SSH keys, Spaces, certificates, CDN origins, projects, images, volumes (unique name in the region), Kubernetes clusters, and reserved IPs also adopt an existing identity and skip create. Adoption lists use `doList`, so they follow `links.pages.next` across the whole account. Domains reconcile one live record per type/name: create when none exists, update the sole match, and error when several match. A declared Space ACL and a declared CDN TTL/custom domain/certificate reconcile in place. Adopting a cluster does not reconcile node pools, and other adopted resources are not updated: droplet size and volume size are unchanged. There is no state file and no rollback.

## 0. Preconditions

The config must already be a `GrapeConfig`. The CLI guarantees that via `loadGrapeConfig`. TypeScript callers should `validateGrapeConfig` or `loadGrapeConfig` first; `applyGrapeConfig` does not re-parse Zod.

A token must exist. `resolveToken` reads `config.credentials.env` (default `DO_TOKEN`) through `getDoToken`. Missing or empty → `DigitalOceanError`. If the env name is not `DO_TOKEN`, the value is copied onto `process.env.DO_TOKEN` so `authHeaders()` can find it.

## 1. Normalize

`normalizeResources` copies `config.resources` arrays, then appends:

| Shortcut | Becomes |
|---|---|
| `networking.vpc === true` | VPC `{ name: "digitalocean-vpc", region, description: "Created by grape apply" }` |
| `networking.vpc` object | that object, with `region` defaulting to config `region` |
| `networking.domain` | a domain `{ name }` unless that name is already in `resources.domains` |
| top-level `firewall` with any rules | a firewall named `firewall.name` or `digitalocean-firewall` |
| top-level `ssh` | pushed onto `ssh_keys` |

`networking.ssl` and `networking.cdn` are rejected at validation. Use `resources.certificates` and `resources.cdn`. Top-level `monitoring` is rejected; use `resources.alert_policies`.

CLI `validate` and `grape status -c` also call `normalizeResources` for counts. Folding is not apply-only.

## 2. `services` rejection vs applied `stack`

If `config.services` has keys and is **not** stack-shaped (`droplet` + `compose`), validation fails:

```text
services is not applied unless it is stack-shaped (droplet + compose). Use the top-level stack field instead.
```

A top-level `stack` (or stack-shaped `services`) is applied: assets are resolved relative to the config file, cloud-init `user_data` is generated, and it is merged onto the target droplet before `createDroplet`.

## 3. In-memory maps

Three structures exist for the rest of the run:

- `vpcIds: Map<name, uuid>` — filled as VPCs are created
- `dropletIds: Map<name, number>` — filled as droplets are created
- `sshKeyIds: Array<id>` — filled as keys are uploaded

They are discarded when the function returns. They are not written to disk. A second apply starts empty.

## 4. Create loops

### Tags

Apply lists account tags with `listAllTags` (following pagination). For each entry, a unique live name is adopted; otherwise `createTag(name)` runs. Then, if the entry is an object with `resources`, `tagResource(name, resources)` runs whether the tag was created or adopted.

String tags have no attachment step. Object tags can attach **existing** DigitalOcean resources by id/type. They cannot attach “the droplet I am about to create” — droplets have no id yet.

### SSH keys

For each key:

1. `public_key ?? publicKey`
2. else if `generate`, `createSSHKey(name)`, persist the private key, use `publicKey`
3. else throw `SSH key "<name>" is missing public_key (or set generate: true)`
4. `uploadSSHKey({ name, public_key })`

When `generate` is true, the OpenSSH private key is written (mode `0600`) to `private_key_path` or `.grape/ssh/<name>` under the process cwd **before** upload. Existing files are refused. The uploaded resource (id, fingerprint, public_key, name) is pushed to `result.ssh_keys` with `private_key_path` set. The absolute path is also appended to `result.private_key_paths` and a warning. Key material is never added to `ApplyResult`.

### VPCs

`createVPC({ name, description, region, ip_range })` with `region` from the VPC or `config.region` or `""`. The created `id` is stored under `created.name`.

If DigitalOcean returns a different name than you sent, the map key is whatever came back.

### Volumes

`listVolumes` is fetched once, and each entry adopts a unique `name` in its region or calls `createVolume`. The created or adopted id is stored in `volumeIds` under the volume name. Apply does not run day-two actions; the provider exposes `resizeVolume`, `attachVolume`, and `detachVolume` for that.

### Images

For each `resources.images` entry:

1. Resolve `region` from the image or `config.region`; missing region throws.
2. List private images and adopt a unique `name`.
3. Otherwise `createCustomImage` (`POST /images`) with `name`, `url`, `region`, and optional `distribution` / `description` / `tags`.
4. Unless `wait: false`, poll `GET /images/:id` until `status` is `available`; `error_message`, `deleted`, and `retired` throw.

A droplet `image:` string that matches a declared image name is replaced with the created/adopted image id. The result records `images: Array<{ id, name, status }>`.

### Databases

Apply lists `/databases` first and throws when a declared `name` already exists. Managed databases have no adopt/update path, so a second apply refuses instead of creating another cluster.

For each `resources.databases` entry:

1. Resolve `private_network_uuid` from the field, `vpc_uuid`, or `vpcIds.get(vpc)`
2. `createDatabase` → POST `/databases`
3. If `status !== "online"` and `wait !== false`, poll `GET /databases/:id` until online
4. If `connection_env` is set, map the private connection onto stack env keys (passwords stay off `ApplyResult`)

### Droplets

For each entry:

1. `unwrapDropletEntry` (flat or `{ blueprint: { droplet } }`)
2. `vpc_uuid` from the field, or `vpcIds.get(vpc)` if `vpc` was a name
3. `region` from the droplet or `config.region` or `""`
4. `ssh_keys` from the droplet, or **all** `sshKeyIds` from this run if the droplet omitted the field
5. `volumes` entries resolve through `volumeIds`; a full volume id passes through unchanged. An unknown name that is not a volume id throws before `createDroplet`.
6. If a `stack` targets this droplet, generate cloud-init `user_data` (compose/env/bootstrap) and merge with any existing `user_data`
7. `createDroplet(blueprint)` → POST `/droplets`
8. if `created.id` is defined, `dropletIds.set(created.name, created.id)`

Unresolved `vpc: some-name` becomes `vpc_uuid: undefined` and the droplet lands on DigitalOcean’s default network behavior for a missing VPC — it does **not** search the account for a VPC with that name.

### Reserved IPs

Reserved IPs have no name, so apply uses one of two explicit identities:

- `ip: 203.0.113.10` adopts exactly that address and errors if it is not on the account. `region`, when present, must match.
- `assign_to: web-01` (or `droplet_id`) adopts the unique reserved IP already assigned to that droplet, or creates one assigned to it if none exists.

Apply never searches by region alone. If an adopted IP is unassigned and a droplet is declared, `assignReservedIp` attaches it; an IP already assigned to a different droplet is an error. Before creating or assigning an IP, apply waits for the target droplet to become `active`, because DigitalOcean rejects the action while the droplet has a pending event. Use `ip` when the address must survive droplet replacement; `assign_to` adopts whatever is currently assigned to that droplet. The result records `ip`, `region`, and `droplet_id`.

### Firewalls

`droplet_ids` is the union of numeric `droplet_ids` and names in `droplets` resolved through `dropletIds`. An unknown same-apply droplet name throws before the firewall is created or updated.

Apply lists firewalls, adopts a unique name, and compares the recipe with the live firewall:

- rules are canonicalized by protocol, sources, destinations, and a port set, so reordered rules, `80` + `443` versus `"80,443"`, and `all` versus `1-65535` compare equal;
- if rules differ, `updateFirewall` PUTs the existing id with the desired rules;
- if the recipe declares `droplets` / `droplet_ids` or `tags`, those attachments are reconciled; when omitted, the existing attachments are preserved;
- an explicit empty attachment list clears that attachment;
- an unchanged firewall keeps the existing “adopting … skipping create” warning;
- a changed firewall reports `Updated existing firewall ...; rules differ` (or `attachments differ`).

Rules: `inbound_rules ?? inbound`, `outbound_rules ?? outbound`, then `normalizeRules`:

- `ports` stringified
- string source lists split into `addresses` / `tags` (`tag:` prefix) / `droplet_ids` (`droplet:` prefix + `Number(...)`)

New firewalls still use `createFireWall` (capital W — that is the export). No duplicate firewall is created when the name already exists.

### Domains

Apply lists domains with `listAllDomains` (following pagination) and adopts a unique live name; otherwise it calls `createDomain({ name, ip_address })`. An adopted domain does not apply `ip_address`; it is only sent on create, and apply warns when it was provided. When `records[]` is present it lists that domain’s records. Matching ignores case in the record type, treats `""` and `"@"` as the apex, and ignores a trailing dot on `CNAME`/`ALIAS`/`MX`/`NS` data.

For each declared record, apply looks at live records with the same type and name:

- **zero** → `createDomainRecord`
- **one** → skip when the data matches; otherwise `updateDomainRecord` with the live record’s type/name and the declared data, preserving TTL and other options
- **more than one** → throw an explicit drift error listing the record ids

Two declared records with the same type and name are rejected before any write. Result records the domain name and the number of declared records reconciled (matched, updated, or created), not record ids.

### Load balancers

Apply lists load balancers first and throws when a declared `name` already exists. It does not adopt or update an existing balancer.

`createLoadBalancer({ …lb, region: lb.region ?? config.region })`. No name→id map for later steps. Firewalls have already run, so they cannot auto-attach this LB’s uid in the same apply.

### Alert policies

Apply lists `/monitoring/alerts` first and throws when a declared policy’s `description` and `type` both match a live policy. Alert policies have no name and no adopt/update path.

`createAlertPolicy` with `alerts` defaulting to `{ email: [] }` if omitted.

### Apps

Apply lists `/apps` first and throws when `spec.name` already exists. App specs have no adopt/update path in apply. Grapevine does not wait for a deployment to go active; `waitForAppDeployment` is not implemented. Use `updateApp` plus `createDeployment` to change an existing app.

### Spaces

For each `resources.spaces` entry, region comes from the Space or `config.region` (missing region throws). Apply lists buckets with the Spaces key (`DO_SPACES_ACCESS_KEY_ID` / `DO_SPACES_SECRET_ACCESS_KEY`, overridable via `credentials.spaces_*_env`) and adopts a unique name. Otherwise `createSpace` sends `PUT /` to `{name}.{region}.digitaloceanspaces.com` with `x-amz-acl` (`private` when `acl` is omitted, or `public-read`). When an adopted Space declares `acl`, apply reads `GET /?acl` and sends `PUT /?acl` only if the live ACL differs; an omitted `acl` preserves the live ACL.

A declared `sync` uploads every file under `dir` (resolved relative to the config) with a path-derived content type, optional `prefix`, and optional `cache_control`. `delete: true` lists objects under the prefix and removes keys absent locally. The result records `space_syncs: Array<{ space, uploaded, deleted }>`. Listing uses one regional host (the first Space's region, else the config region, else `nyc3`); DigitalOcean documents that list as account-wide.

### Certificates

`POST /certificates`. `lets_encrypt` sends `dns_names`. `custom` sends PEM fields from the document or from the named env vars. A unique existing name is adopted.

If a `resources.cdn` entry references the certificate by name and `wait` is not `false`, apply polls until `state` is `verified` so the CDN create can send `certificate_id`. `error` fails immediately. A certificate nothing references is not waited on, even when Let's Encrypt leaves it `pending`. That wait is only for CDN attach. It does not wait for the CDN hostname to serve traffic.

### CDN endpoints

Origin is `origin`, or `{space}.{region}.digitaloceanspaces.com` using the CDN region, the same-apply Space region, or `config.region`. Apply lists `GET /cdn/endpoints` and adopts a unique origin. For an adopted endpoint, a declared `ttl`, `custom_domain`, or resolved `certificate_id` is compared with the live value and `PUT /cdn/endpoints/{id}` sends only the differing fields. Otherwise `POST /cdn/endpoints` with optional `ttl`, `certificate_id`, and `custom_domain`. `wait: true` polls the edge hostname with `waitForCdnEdge` until it answers with a non-5xx status. The `purgeCdnCache(id, files?)` helper purges all or selected paths; apply does not purge.

Destroy removes CDN endpoints before certificates and Spaces. DigitalOcean will not delete a certificate or a Space that a CDN endpoint still references. Space delete also fails while the bucket has objects; destroy does not empty it.

## 5. Result

```ts
interface ApplyResult {
  tags: string[];
  ssh_keys: AppliedSSHKey[]; // SSHKeyResource + optional private_key_path
  vpcs: VPCResponse[];
  databases: AppliedDatabase[]; // id, name, engine, status, host — no passwords
  droplets: DropletResource[];
  firewalls: Array<{ id: string; name: string }>;
  domains: Array<{ name: string; records: number }>;
  load_balancers: Array<{ id: string; name?: string }>;
  alert_policies: Array<{ uuid: string; description: string }>;
  apps: Array<{ id: string; name: string }>;
  spaces: AppliedSpace[]; // name, region, origin, optional acl — no Spaces secret
  certificates: AppliedCertificate[]; // id, name, type, state — no PEM material
  cdn: AppliedCdn[]; // id, origin, endpoint, custom_domain
  projects: Array<{ id: string; name: string }>;
  volumes: Array<{ id: string; name: string; region: string }>;
  kubernetes_clusters: Array<{ id: string; name: string; status?: string }>;
  reserved_ips: Array<{ ip: string; region: string; droplet_id?: number }>;
  stacks: AppliedStack[];
  private_key_paths: string[];
  warnings: string[];
}
```

The CLI prints this as JSON after `Applied grape config`. `grape destroy -c` can later match unique names from the same file. It still does not read this JSON, and it does not roll back a failed apply.

## What apply does not do

| Expectation | Reality |
|---|---|
| Full idempotent apply | Unique-name adopt for tags, domains, droplets, VPCs, firewalls, SSH keys, Spaces, certificates, CDN origins, projects, images, volumes, clusters, and reserved IPs. One live DNS record per type/name is updated in place; multiple is an error. Space ACL and CDN TTL/custom domain/certificate reconcile. Databases, apps, load balancers, and alert policies refuse a duplicate identity. Other adopted resources are not updated |
| Update an existing droplet | No PUT in this function |
| Empty a Space, then delete it | Destroy deletes an empty bucket only |
| Rollback | Partial failure leaves earlier creates |
| Import existing names | Same-apply maps, plus the unique-name adopt above. Ambiguous names throw on apply and are skipped on destroy |
| Drift | `grape diff -c` is a read-only identity/selected-field comparison. No state file or reconciler |
| Run SSH commands | `user_data` on create only |
| Resize or detach volumes | Provider helpers `resizeVolume` / `attachVolume` / `detachVolume`; apply does not run them |
| Upload a Vite `dist/` or run the Juice build | Not in these loops. `05-static-site-spaces.yaml` only provisions Space + cert + CDN |
| `waitForAppDeployment` or CDN edge wait | Not implemented. Certificate wait exists only for same-apply CDN attach |
| Apply loose `services` / `monitoring` | Rejected at validation (`stack` is applied) |
| Apply `networking.ssl` / `networking.cdn` | Rejected at validation. Use `resources.certificates` and `resources.cdn` |

`createDroplet` itself may send a `volumes` id list if you set it. Apply does not create those volumes first.

## Error handling

API failures become `DigitalOceanError` (status, DigitalOcean `id`, `request_id`). The CLI writes the message to stderr and exits 1.

There is no `try` per resource that continues the loop. The first thrown error stops the function. `ApplyResult` is not returned.

SSH misconfiguration throws a plain `Error` before `uploadSSHKey`.

## Apply vs function calls

Use `applyGrapeConfig` when the document is the source of truth for **this create**.

Use `createDroplet` / `createFireWall` / … when you already have ids, when you need GET/PUT/DELETE, or when you are writing a one-off script. Those helpers are a larger surface than apply — list/get/update/delete exist for most resources — but they do not honor grape YAML.

`deployByBlueprint(path)` is droplet-only: parse a `{ blueprint: { droplet } }` file, `cleanPayload`, POST `/droplets`. It does not run the nine-step loop.

## Tests that lock this down

`libraries/grapevine/src/config/apply.test.ts` mocks every create helper and checks:

- `normalizeResources` for `networking` / `firewall`
- order tags → VPC → droplet (`vpc_uuid`, `ssh_keys`) → firewall (name → id, rule normalization) → domain
- classic blueprint hoist before apply
- tag and domain adoption, including object-tag attachment on adoption
- DNS record matching and a retry after a partial domain apply
- the `CNAME` trailing-dot and same-name/different-data paths

There is no live integration test. Docs examples were checked against this source, not billed on DigitalOcean from this package.

## Related

- [Configuration](./grapevine-config.md)
- [Tutorial](./grapevine-tutorial.md)
- [Live status](./grapevine-live-status.md)
- [Anti-Patterns](./grapevine-anti-patterns.md)
