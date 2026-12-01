# Grapevine Live Smoke Test

An opt-in, destructive integration test for the first Citrode-style DigitalOcean stack. It is excluded from `yarn test` and only runs through the separate `test:live` script.

Source: `libraries/grapevine/src/live/smoke.live.test.ts`.

## Recorded contract harness (no spend)

`libraries/grapevine/src/contract/` replays hand-maintained DigitalOcean v2 response fixtures through the real provider functions. It runs in normal `yarn test`, fails on any request without a recorded exchange, and asserts the create payloads for App Platform, managed databases, load balancers, alert policies, and the VPC → droplet → firewall chain.

It verifies request/response shape, not live acceptance. Use the live smoke test below when a change needs a real account.

## Provider live contract (opt-in)

`libraries/grapevine/src/live/providers.live.test.ts` is a separate opt-in harness for the newer provider paths. It creates and destroys real resources and runs with:

```bash
GRAPEVINE_LIVE=1 DO_TOKEN=dop_v1_... \
yarn workspace @citrusworx/grapevine test:live:providers
```

Modules:

- Volume resize, attach, and detach on a small droplet.
- Functions namespace plus an access key (create/list/update/delete). Functions defaults to `nyc1`; override with `GRAPEVINE_LIVE_FUNCTIONS_REGION`.
- Container registry create/list/delete when `GRAPEVINE_LIVE_REGISTRY=1`.

Set `GRAPEVINE_LIVE_VOLUME=0` to skip the volume module. Spaces/CDN, DOKS, image import, and registry GC have their own harnesses below.

## Spaces/CDN live (opt-in)

```bash
GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_SPACES=1 \
DO_SPACES_ACCESS_KEY_ID=... DO_SPACES_SECRET_ACCESS_KEY=... \
yarn workspace @citrusworx/grapevine test:live:spaces
```

Creates a `public-read` bucket, exercises ACL/read/update, object put, presigned GET, copy, bulk delete, directory sync with pruning, and a CDN endpoint with edge wait and purge. Deletes the CDN, empties the bucket, and deletes it.

## DOKS live (opt-in, paid)

```bash
GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_DOKS=1 \
yarn workspace @citrusworx/grapevine test:live:doks
```

Creates a one-node cluster, waits for `running`, downloads kubeconfig, upgrades `1.36.6-do.0` → `1.37.2-do.0`, enables node-pool autoscaling, replaces a node, and deletes the cluster. Override with `GRAPEVINE_LIVE_DOKS_VERSION`, `GRAPEVINE_LIVE_DOKS_TARGET`, and `GRAPEVINE_LIVE_DOKS_SIZE`. This is the most expensive and slowest harness.

## Custom image live (opt-in)

```bash
GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_IMAGES=1 \
yarn workspace @citrusworx/grapevine test:live:images
```

Imports the Ubuntu minimal cloud image through `resources.images`, asserts it reaches `available`, runs `grape diff` against it, then destroys the config and checks the image is gone. Override the source with `GRAPEVINE_LIVE_IMAGE_URL`.

## Registry GC live (opt-in)

```bash
GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_REGISTRY_GC=1 \
yarn workspace @citrusworx/grapevine test:live:registry-gc
```

Uses the free Starter tier, runs a garbage collection to a terminal state, and deletes the registry. Garbage collection can take up to 15 minutes while write JWTs expire.

## Billing read live (opt-in)

```bash
GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_BILLING=1 \
yarn workspace @citrusworx/grapevine test:live:billing
```

Reads invoices, billing history, and the first invoice summary/CSV/PDF. Requires `billing:read`. A Full Access token is still capped by the creator's team role; a 403 means the role/organization lacks billing access, not that the scope is missing. GrapeVine’s billing errors now state that hint.

## App Platform live (opt-in)

```bash
GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_APPS=1 \
yarn workspace @citrusworx/grapevine test:live:apps
```

Creates a small nginx app from Docker Hub, asserts a second apply refuses the duplicate app name before creating, and deletes the app.

## Functions triggers live (manual)

The provider client can create/list/get/update/delete scheduled triggers once a function is deployed. Deploy one with:

```bash
doctl serverless install
doctl serverless namespaces create --label <label> --region nyc1
doctl serverless init <project>
doctl serverless deploy <project>
```

Then create a trigger with `function: "sample/hello"` (or your package/function). Trigger creation fails with `function not found` when the function is not deployed. Function actions/packages themselves have no public REST API; `doctl`/faas is the deployment path.

## What it creates

One uniquely named stack in a sandbox region:

- tag
- generated SSH key
- VPC
- 10 GB volume
- droplet with the volume attached
- reserved IP assigned to the droplet
- firewall
- a disposable subdomain zone under `GRAPEVINE_LIVE_DOMAIN`
- one `A @` record

Then it:

1. applies the config (waiting for the droplet to become active before reserved-IP creation);
2. verifies the volume is attached, the reserved IP is assigned, and the DNS record exists;
3. applies the same config again and asserts every identity is reused, with no new key material;
4. applies a config with changed DNS data and asserts the record is updated in place;
5. destroys the stack with retries for asynchronous droplet, VPC, tag, volume, and reserved-IP cleanup;
6. checks the resources are gone and runs destroy again to confirm the no-op path.

## Safety

- Never runs in normal CI. `vitest.config.ts` excludes `**/*.live.test.ts`.
- The domain is created as `gv-smoke-<run-id>.<GRAPEVINE_LIVE_DOMAIN>` and deleted. The base domain is never deleted.
- The SSH firewall source is `203.0.113.10/32` (TEST-NET), not the public internet.
- Set `GRAPEVINE_LIVE_KEEP=1` to leave the stack for dashboard inspection or debugging. The test then skips the destroy phase and cleanup, and prints the droplet, reserved IP, and domain names.
- Do not point it at a shared production account. It creates a real droplet and volume and incurs usage while they exist.
- The token is read from `GRAPEVINE_LIVE_TOKEN_ENV` (default `DO_TOKEN`) and is never printed.

## Required environment

```bash
GRAPEVINE_LIVE=1
GRAPEVINE_LIVE_DOMAIN=example.com   # a domain you control; used only as a suffix
DO_TOKEN=dop_v1_...                  # or set GRAPEVINE_LIVE_TOKEN_ENV
```

Optional:

```bash
GRAPEVINE_LIVE_REGION=nyc3
GRAPEVINE_LIVE_VPC_CIDR=10.250.0.0/16
GRAPEVINE_LIVE_TOKEN_ENV=DO_TOKEN
GRAPEVINE_LIVE_KEEP=1
```

## Run

```bash
yarn workspace @citrusworx/grapevine test:live
yarn workspace @citrusworx/grapevine test:live:providers
yarn workspace @citrusworx/grapevine test:live:spaces
yarn workspace @citrusworx/grapevine test:live:doks
yarn workspace @citrusworx/grapevine test:live:images
yarn workspace @citrusworx/grapevine test:live:registry-gc
```

Normal checks stay offline:

```bash
yarn workspace @citrusworx/grapevine test
yarn workspace @citrusworx/grapevine build
```

## What it does not cover

- The `test:live` smoke itself does not cover managed databases, App Platform, load balancers, or alert policies. The newer provider harnesses cover volume actions, Functions namespace/keys, Spaces/CDN, DOKS, image import, and registry GC.
- Functions triggers/actions: the API rejects a trigger whose function is not deployed (`function not found`), and actions/packages are deployed with `doctl`/faas rather than REST.
- SSH login to the droplet or cloud-init execution.
- Multi-value DNS records; apply intentionally manages one value per type+name.
- State-backed drift or reconcile.
