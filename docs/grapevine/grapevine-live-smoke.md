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

Set `GRAPEVINE_LIVE_VOLUME=0` to skip the volume module. Spaces/CDN (needs Spaces keys), DOKS (cost/time), and custom image import are not in this harness.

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
```

Normal checks stay offline:

```bash
yarn workspace @citrusworx/grapevine test
yarn workspace @citrusworx/grapevine build
```

## What it does not cover

- Managed databases, App Platform, load balancers, alert policies, Spaces, CDN, or certificates.
- SSH login to the droplet or cloud-init execution.
- Live verification of day-two volume and DOKS helpers (they are covered by mocked provider tests only).
- Multi-value DNS records; apply intentionally manages one value per type+name.
- Drift detection or state.
