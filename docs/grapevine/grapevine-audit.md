# Grapevine Security Audit

`grape audit` runs offline security checks against a grape config. It never calls DigitalOcean.

```bash
grape audit -c ./grape.config.yaml
grape audit -c ./grape.config.yaml --strict
grape audit -c ./grape.config.yaml --json
```

Source: `libraries/grapevine/src/config/audit.ts`.

## Exit codes

| Mode | Exit 0 | Exit 1 |
|---|---|---|
| default | no `error` findings | at least one `error` |
| `--strict` | no `error` and no `warning` | any `error` or `warning` |

`info` findings never fail the audit.

## Checks

| Code | Severity | What it catches |
|---|---|---|
| `droplet-without-ssh-key` | error | droplets with no declared SSH key, or an explicit `ssh_keys: []` |
| `droplet-without-vpc` | warning | droplet not placed in a declared VPC |
| `droplet-unknown-vpc` | error | droplet `vpc:` name not declared in the config |
| `droplet-without-firewall` | error | no firewall covers the droplet by name or tag |
| `firewall-coverage-unverifiable` | info | only numeric `droplet_ids` are attached; offline coverage cannot be proven |
| `firewall-unknown-droplet` | error | firewall references a droplet name not declared in the config |
| `firewall-unattached` | warning | firewall has no droplet, tag, or droplet-id attachment |
| `firewall-rule-no-sources` | warning | inbound rule has no sources |
| `firewall-outbound-default-allow` | warning | no outbound rules; DigitalOcean allows all outbound by default |
| `firewall-outbound-no-destination` | warning | outbound rule has no destinations |
| `firewall-no-inbound-rules` | info | firewall denies all inbound traffic |
| `ssh-open-to-world` | error | TCP 22 open to `0.0.0.0/0` or `::/0` |
| `firewall-world-all-ports` | error | all TCP/UDP ports open to the world |
| `sensitive-port-open-to-world` | error | database, Docker, or Kubernetes API ports open to the world |
| `http-without-managed-tls` | warning | public HTTP(S), no `security.tls` declaration, and no `resources.certificates`/`resources.cdn` |
| `tls-app-managed-unverified` | info | `security.tls: app-managed` and a stack targets a droplet; verify the stack terminates HTTPS |
| `tls-app-managed-without-stack` | error | `security.tls: app-managed` but no stack targets a declared droplet |
| `tls-managed-without-resource` | error | `security.tls: managed` but no certificate/CDN resource is declared |
| `tls-explicitly-disabled` | error | `security.tls: none` while public HTTP(S) is exposed |
| `database-public` | error | managed database has no VPC/private network |
| `database-unknown-vpc` | error | database references a VPC name not declared in the config |
| `database-public-connection` | warning | `private: false` prefers the public connection |
| `database-trusted-sources-unmanaged` | info | VPC is present but `trusted_sources` is omitted; the database firewall is unmanaged |
| `database-trusted-sources-empty` | warning | explicit empty `trusted_sources` list |
| `database-world-open` | error | database trusts `0.0.0.0/0` or `::/0` |
| `database-unknown-droplet-trusted-source` | error | `droplet` trusted source is neither a declared droplet nor a numeric id |
| `database-connection-env-in-user-data` | warning | stack targets receive DB connection values through cloud-init (legacy secrets mode) |
| `database-connection-env-external` | info | external secrets mode; the script must supply `connection_env` keys |
| `stack-env-secret` | warning | stack env keys look like secrets (legacy mode) |
| `user-data-secret` | warning | droplet `user_data` contains a secret-looking assignment (legacy mode) |
| `secret-in-user-data` | error | secret-like values under `security.secrets: external` |
| `external-secrets-without-script` | error | `security.secrets: external` without `stack.secrets.script` |
| `external-secrets-env-file` | error | `stack.env.file` under external secrets |
| `certificate-inline-private-key` | warning | certificate carries an inline private key; prefer `private_key_env` |
| `deprecated-networking-ssl` | warning | `networking.ssl` is not applied |
| `deprecated-networking-cdn` | warning | `networking.cdn` is not applied |
| `services-not-applied` | info | loose `services` is warn-only |

## Declaring TLS

Public `80`/`443` needs an explicit TLS story:

```yaml
security:
  tls: app-managed
```

- `app-managed` — a stack on the droplet terminates TLS (Traefik/Caddy/etc.). The audit requires a stack targeting a declared droplet and reports `tls-app-managed-unverified` as info.
- `managed` — DigitalOcean certificates or a CDN terminate TLS. The audit requires `resources.certificates` or `resources.cdn`.
- `none` — explicitly no TLS. Public HTTP is an error.

If `security.tls` is omitted, the audit falls back to `http-without-managed-tls` when public HTTP has no certificate/CDN.

## Example

```text
$ grape audit -c ./grape.config.yaml
Security audit  (offline, no DigitalOcean calls)

Source     ./grape.config.yaml
Provider   digitalocean
Region     nyc1
Findings   1 errors, 1 warnings, 0 info

ERROR (1)
  ssh-open-to-world [web]  Firewall "web" allows TCP 22 (SSH) from the world.

WARNING (1)
  firewall-outbound-default-allow [web]  Firewall "web" has no outbound rules; DigitalOcean allows all outbound traffic by default.

Result: FAIL
```

```bash
grape audit -c ./grape.config.yaml --strict
```

## JSON

```json
{
  "source": "./grape.config.yaml",
  "strict": true,
  "passed": false,
  "provider": "digitalocean",
  "region": "nyc1",
  "counts": { "error": 1, "warning": 1, "info": 0 },
  "findings": [
    {
      "code": "ssh-open-to-world",
      "severity": "error",
      "message": "Firewall \"web\" allows TCP 22 (SSH) from the world.",
      "resource": "web"
    }
  ]
}
```

## Limits

The audit is a config check, not a live scan.

- It does not prove that app-level TLS is configured correctly.
- It checks database trusted sources but cannot verify that the live rules match unless you run apply.
- It flags secret-like `user_data`/stack env values but cannot remove them. `security.secrets: external` turns those into errors and requires a `stack.secrets.script`.
- It cannot verify Windows ACLs on generated private keys.
- It does not audit DOKS network policies or App Platform runtime configuration.
