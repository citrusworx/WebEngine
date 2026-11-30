# Grapevine Diff

`grape diff -c <config>` is a **read-only** comparison between a grape config and the live DigitalOcean resources it declares. It never creates, updates, or deletes anything.

```bash
npx grape diff -c ./grape.config.yaml
npx grape diff -c ./grape.config.yaml --json
```

It requires `DO_TOKEN`. If `resources.spaces` declares an ACL, Spaces keys are also required to read the live bucket ACL.

## Statuses

| Status | Meaning |
|---|---|
| `create` | No live identity exists; apply would create it |
| `adopt` | A unique live identity exists; apply would skip create |
| `update` | A field apply reconciles differs |
| `unchanged` | The compared fields match |
| `refuse` | Apply would throw before creating (create-only duplicate, VPC region mismatch, explicit reserved IP missing, duplicate DNS match) |
| `ambiguous` | More than one live resource matches the declared identity |

## Coverage

Identity checks: tags, images, SSH keys, VPCs, droplets, firewalls, domains, load balancers, alert policies, apps, databases, Spaces, certificates, CDN endpoints, projects, volumes, Kubernetes clusters, and reserved IPs.

Field comparison is intentionally narrower:

- DNS records: type, name, and data
- Space ACL
- CDN `ttl`, `custom_domain`, and `certificate_id`

Other adopted resources report `adopt` rather than `unchanged` because apply does not reconcile their fields. Firewall rules, droplet size, volume size, node pools, object contents, and directory syncs are not compared.

## Limits

- No state file and no reconciler. `grape diff` does not fix anything.
- `-y/--yes` and `--dry-run` are accepted by shared CLI plumbing but are unused.
- The command exits 0 when the comparison succeeds, even when it reports differences. Discovery or API errors exit non-zero.
- The output is identity-level. A `create`/`adopt` result does not prove every field in the declaration matches the live resource.
