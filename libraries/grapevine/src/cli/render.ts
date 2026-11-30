import type { AuditReport } from "../config/audit.js";
import type { ApplyResult } from "../config/apply.js";
import type { DiffEntry, DiffStatus, GrapeDiff } from "../config/diff.js";
import type { DestroyResult, DestroyTarget } from "../config/destroy.js";
import type { GrapePlan, PlannedResource } from "../config/plan.js";
import { RESOURCE_KINDS, type ResourceCounts } from "../config/plan.js";
import type { LiveInventory } from "../config/live.js";
import { dropletAddresses, dropletRegion } from "../config/live.js";
import { volumeRegionSlug } from "../providers/digitalocean/volumes/volumes.js";
import { reservedIpRegionSlug } from "../providers/digitalocean/reserved-ips/reserved-ips.js";
import { dash, formatLabeled, formatTable, println } from "./format.js";

function countLine(counts: ResourceCounts): string {
    const parts = RESOURCE_KINDS.filter((kind) => counts[kind] > 0).map(
        (kind) => `${counts[kind]} ${kind}`
    );
    return parts.length > 0 ? parts.join(", ") : "none";
}

function formatDetail(resource: PlannedResource): string {
    const extras = Object.entries(resource.detail)
        .map(([key, value]) => `${key}=${value}`)
        .join("  ");
    return extras ? `${resource.name}  ${extras}` : resource.name;
}

export function renderPlan(plan: GrapePlan, heading = "Plan  (dry-run, no DigitalOcean mutations)"): void {
    println(heading);
    println();
    println(
        formatLabeled([
            ["Provider", plan.provider],
            ["Region", plan.region ?? "(none)"],
            ["Would create", `${plan.resources.length} resource(s) (${countLine(plan.counts)})`]
        ])
    );
    println();

    if (plan.resources.length === 0) {
        println("No resources declared.");
    } else {
        for (const resource of plan.resources) {
            println(`  ${resource.kind.toUpperCase().padEnd(14)}  ${formatDetail(resource)}`);
        }
    }

    if (plan.warnings.length > 0) {
        println();
        println("Warnings");
        for (const warning of plan.warnings) {
            println(`  - ${warning}`);
        }
    }
}

function formatDiffEntry(entry: DiffEntry): string {
    const extras = Object.entries(entry.detail ?? {})
        .map(([key, value]) => `${key}=${Array.isArray(value) ? value.join(",") : String(value)}`)
        .join("  ");
    return extras ? `${entry.name}  ${extras}` : entry.name;
}

export function renderDiff(diff: GrapeDiff, source: string): void {
    println("Diff  (read-only, no DigitalOcean mutations)");
    println();
    println(
        formatLabeled([
            ["Source", source],
            ["Provider", diff.provider],
            ["Region", diff.region ?? "(none)"],
            [
                "Summary",
                (Object.entries(diff.summary) as Array<[DiffStatus, number]>)
                    .filter(([, count]) => count > 0)
                    .map(([status, count]) => `${count} ${status}`)
                    .join(", ") || "no resources declared"
            ]
        ])
    );
    println();

    if (diff.entries.length === 0) {
        println("No resources declared.");
    } else {
        const order: DiffStatus[] = [
            "create",
            "update",
            "refuse",
            "ambiguous",
            "adopt",
            "unchanged"
        ];
        for (const status of order) {
            const rows = diff.entries.filter((entry) => entry.status === status);
            if (rows.length === 0) {
                continue;
            }
            println(status.toUpperCase());
            for (const entry of rows) {
                println(`  ${entry.kind.padEnd(18)}  ${formatDiffEntry(entry)}`);
            }
            println();
        }
    }

    if (diff.warnings.length > 0) {
        println("Warnings");
        for (const warning of diff.warnings) {
            println(`  - ${warning}`);
        }
    }
}

export function renderValidate(plan: GrapePlan, source: string, heading = "Valid grape config"): void {    println(heading);
    println();
    println(
        formatLabeled([
            ["Source", source],
            ["Provider", plan.provider],
            ["Region", plan.region ?? "(none)"],
            ["Resources", `${plan.resources.length} (${countLine(plan.counts)})`]
        ])
    );
    println();
    if (plan.resources.length === 0) {
        println("  (empty)");
        return;
    }
    for (const resource of plan.resources) {
        println(`  ${resource.kind.padEnd(14)}  ${resource.name}`);
    }
}

export function renderAudit(report: AuditReport, source: string, strict: boolean): void {
    println("Security audit  (offline, no DigitalOcean calls)");
    println();
    println(
        formatLabeled([
            ["Source", source],
            ["Provider", report.provider],
            ["Region", report.region ?? "(none)"],
            [
                "Findings",
                `${report.counts.error} errors, ${report.counts.warning} warnings, ${report.counts.info} info`
            ]
        ])
    );
    println();

    if (report.findings.length === 0) {
        println("No findings. Security audit passed.");
        return;
    }

    for (const severity of ["error", "warning", "info"] as const) {
        const items = report.findings.filter((finding) => finding.severity === severity);
        if (items.length === 0) {
            continue;
        }
        println(`${severity.toUpperCase()} (${items.length})`);
        for (const finding of items) {
            const resource = finding.resource ? ` [${finding.resource}]` : "";
            println(`  ${finding.code}${resource}  ${finding.message}`);
        }
        println();
    }

    const failed = report.counts.error > 0 || (strict && report.counts.warning > 0);
    println(failed ? `Result: FAIL${strict ? " (strict)" : ""}` : "Result: PASS");
}

export function renderApply(result: ApplyResult): void {
    println("Applied grape config");
    println();

    const lines: string[] = [];
    for (const tag of result.tags) {
        lines.push(`  tag             ${tag}`);
    }
    for (const key of result.ssh_keys) {
        const pathNote = key.private_key_path ? `  private_key_path=${key.private_key_path}` : "";
        lines.push(`  ssh_key         ${key.name}  id=${key.id}${pathNote}`);
    }
    for (const vpc of result.vpcs) {
        lines.push(`  vpc             ${vpc.name}  id=${vpc.id}  region=${vpc.region}`);
    }
    for (const database of result.databases) {
        const host = database.host ? `  host=${database.host}` : "";
        lines.push(
            `  database        ${database.name}  id=${database.id}  engine=${database.engine}  status=${database.status}${host}`
        );
    }
    for (const droplet of result.droplets) {
        lines.push(`  droplet         ${droplet.name}  id=${dash(droplet.id)}  status=${droplet.status}`);
    }
    for (const firewall of result.firewalls) {
        lines.push(`  firewall        ${firewall.name}  id=${firewall.id}`);
    }
    for (const domain of result.domains) {
        lines.push(`  domain          ${domain.name}  records=${domain.records}`);
    }
    for (const lb of result.load_balancers) {
        lines.push(`  load_balancer   ${dash(lb.name)}  id=${lb.id}`);
    }
    for (const policy of result.alert_policies) {
        lines.push(`  alert_policy    ${policy.description}  uuid=${policy.uuid}`);
    }
    for (const app of result.apps) {
        lines.push(`  app             ${app.name}  id=${app.id}`);
    }
    for (const space of result.spaces) {
        const acl = space.acl ? `  acl=${space.acl}` : "";
        lines.push(`  space           ${space.name}  region=${space.region}  origin=${space.origin}${acl}`);
    }
    for (const certificate of result.certificates) {
        lines.push(
            `  certificate     ${certificate.name}  id=${certificate.id}  type=${dash(certificate.type)}  state=${dash(certificate.state)}`
        );
    }
    for (const project of result.projects ?? []) {
        lines.push(`  project         ${project.name}  id=${project.id}`);
    }
    for (const volume of result.volumes ?? []) {
        lines.push(`  volume          ${volume.name}  id=${volume.id}  region=${volume.region}`);
    }
    for (const reserved of result.reserved_ips ?? []) {
        const droplet = reserved.droplet_id !== undefined ? `  droplet_id=${reserved.droplet_id}` : "";
        lines.push(`  reserved_ip     ${reserved.ip}  region=${reserved.region}${droplet}`);
    }
    for (const cluster of result.kubernetes_clusters ?? []) {
        const status = cluster.status ? `  status=${cluster.status}` : "";
        lines.push(`  kubernetes      ${cluster.name}  id=${cluster.id}${status}`);
    }
    for (const endpoint of result.cdn) {
        const custom = endpoint.custom_domain ? `  custom_domain=${endpoint.custom_domain}` : "";
        lines.push(`  cdn             ${endpoint.origin}  id=${endpoint.id}  endpoint=${dash(endpoint.endpoint)}${custom}`);
    }
    for (const stack of result.stacks) {
        lines.push(
            `  stack           ${stack.name}  droplet=${stack.droplet}  workdir=${stack.workdir}  files=${stack.files.length}`
        );
    }

    if (lines.length === 0) {
        println("No resources created.");
    } else {
        println("Created");
        for (const line of lines) {
            println(line);
        }
    }

    if (result.private_key_paths.length > 0) {
        println();
        println("Private keys written");
        for (const keyPath of result.private_key_paths) {
            println(`  ${keyPath}`);
            println(`  ssh -i ${keyPath}`);
        }
        println("  (key material is never printed)");
    }

    if (result.warnings.length > 0) {
        println();
        println("Warnings");
        for (const warning of result.warnings) {
            println(`  - ${warning}`);
        }
    }
}

function formatTarget(target: DestroyTarget): string {
    const id = target.id !== undefined ? `  id=${target.id}` : "";
    const region = target.region ? `  region=${target.region}` : "";
    const reason = target.reason ? `  (${target.reason})` : "";
    return `  ${target.kind.padEnd(14)}  ${target.name}${id}${region}${reason}`;
}

export function renderDestroy(result: DestroyResult): void {
    const heading = result.dry_run
        ? "Destroy plan  (dry-run, no deletions)"
        : "Destroy";
    println(heading);
    println();

    if (result.deleted.length === 0 && result.failed.length === 0) {
        println(result.dry_run ? "Nothing would be deleted." : "Nothing to destroy.");
    } else {
        println(result.dry_run ? `Would delete (${result.deleted.length})` : `Deleted (${result.deleted.length})`);
        for (const target of result.deleted) {
            println(formatTarget(target));
        }
    }

    if (result.failed.length > 0) {
        println();
        println(`Failed (${result.failed.length})`);
        for (const target of result.failed) {
            println(`${formatTarget(target)}  ${target.error}`);
        }
    }

    if (result.skipped.length > 0) {
        println();
        println(`Skipped (${result.skipped.length})`);
        for (const target of result.skipped) {
            println(formatTarget(target));
        }
    }

    if (result.warnings.length > 0) {
        println();
        println("Warnings");
        for (const warning of result.warnings) {
            println(`  - ${warning}`);
        }
    }
}

export function destroySummary(targets: DestroyTarget[]): string {
    if (targets.length === 0) {
        return "No matching DigitalOcean resources to destroy.";
    }
    const lines = targets.map(
        (target) => `  ${target.kind.padEnd(14)}  ${target.name}${target.id !== undefined ? `  id=${target.id}` : ""}`
    );
    return `This will delete ${targets.length} DigitalOcean resource(s):\n${lines.join("\n")}`;
}

export interface StatusOverlap {
    kind: string;
    name: string;
    state: "present" | "missing";
    id?: string | number;
    extra?: string;
}

export function overlapWithConfig(plan: GrapePlan, inventory: LiveInventory): StatusOverlap[] {
    const rows: StatusOverlap[] = [];

    for (const resource of plan.resources) {
        switch (resource.kind) {
            case "droplet": {
                const matches = inventory.droplets.filter((item) => item.name === resource.name);
                if (matches.length === 1) {
                    rows.push({
                        kind: "droplet",
                        name: resource.name,
                        state: "present",
                        id: matches[0].id,
                        extra: `status=${matches[0].status}`
                    });
                } else if (matches.length === 0) {
                    rows.push({ kind: "droplet", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "droplet",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "vpc": {
                const matches = inventory.vpcs.filter((item) => item.name === resource.name);
                if (matches.length === 1) {
                    rows.push({ kind: "vpc", name: resource.name, state: "present", id: matches[0].id });
                } else if (matches.length === 0) {
                    rows.push({ kind: "vpc", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "vpc",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "firewall": {
                const matches = inventory.firewalls.filter((item) => item.name === resource.name);
                if (matches.length === 1) {
                    rows.push({ kind: "firewall", name: resource.name, state: "present", id: matches[0].id });
                } else if (matches.length === 0) {
                    rows.push({ kind: "firewall", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "firewall",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "domain": {
                const match = inventory.domains.find((item) => item.name === resource.name);
                rows.push({
                    kind: "domain",
                    name: resource.name,
                    state: match ? "present" : "missing"
                });
                break;
            }
            case "ssh_key": {
                const matches = inventory.ssh_keys.filter((item) => item.name === resource.name);
                if (matches.length === 1) {
                    rows.push({ kind: "ssh_key", name: resource.name, state: "present", id: matches[0].id });
                } else if (matches.length === 0) {
                    rows.push({ kind: "ssh_key", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "ssh_key",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "tag": {
                const match = inventory.tags.find((item) => item.name === resource.name);
                rows.push({ kind: "tag", name: resource.name, state: match ? "present" : "missing" });
                break;
            }
            case "space": {
                if (!inventory.spaces_listed) {
                    rows.push({
                        kind: "space",
                        name: resource.name,
                        state: "missing",
                        extra: "spaces credentials not set"
                    });
                    break;
                }
                const matches = inventory.spaces.filter((item) => item.name === resource.name);
                if (matches.length === 1) {
                    rows.push({ kind: "space", name: resource.name, state: "present" });
                } else if (matches.length === 0) {
                    rows.push({ kind: "space", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "space",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "certificate": {
                const matches = inventory.certificates.filter((item) => item.name === resource.name);
                if (matches.length === 1) {
                    rows.push({
                        kind: "certificate",
                        name: resource.name,
                        state: "present",
                        id: matches[0].id,
                        extra: matches[0].state ? `state=${matches[0].state}` : undefined
                    });
                } else if (matches.length === 0) {
                    rows.push({ kind: "certificate", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "certificate",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "project": {
                const matches = inventory.projects.filter((item) => item.name === resource.name);
                if (matches.length === 1) {
                    rows.push({ kind: "project", name: resource.name, state: "present", id: matches[0].id });
                } else if (matches.length === 0) {
                    rows.push({ kind: "project", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "project",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "volume": {
                const region = resource.detail.region;
                const matches = inventory.volumes.filter(
                    (item) => item.name === resource.name && volumeRegionSlug(item) === region
                );
                if (matches.length === 1) {
                    rows.push({
                        kind: "volume",
                        name: resource.name,
                        state: "present",
                        id: matches[0].id,
                        extra: `region=${region}`
                    });
                } else if (matches.length === 0) {
                    rows.push({ kind: "volume", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "volume",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "kubernetes": {
                const matches = inventory.kubernetes_clusters.filter((item) => item.name === resource.name);
                if (matches.length === 1) {
                    rows.push({
                        kind: "kubernetes",
                        name: resource.name,
                        state: "present",
                        id: matches[0].id,
                        extra: matches[0].status?.state ? `status=${matches[0].status.state}` : undefined
                    });
                } else if (matches.length === 0) {
                    rows.push({ kind: "kubernetes", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "kubernetes",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "reserved_ip": {
                const ip = resource.detail.ip;
                const assignTo = resource.detail.assign_to;
                const matches = inventory.reserved_ips.filter((item) =>
                    ip ? item.ip === ip : assignTo ? item.droplet?.name === assignTo : false
                );
                if (matches.length === 1) {
                    rows.push({
                        kind: "reserved_ip",
                        name: matches[0].ip,
                        state: "present",
                        extra: matches[0].droplet?.id !== undefined ? `droplet_id=${matches[0].droplet.id}` : undefined
                    });
                } else if (matches.length === 0) {
                    rows.push({ kind: "reserved_ip", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "reserved_ip",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            case "cdn": {
                const origin = resource.detail.origin;
                const matches = inventory.cdn.filter((item) => item.origin === origin);
                if (matches.length === 1) {
                    rows.push({
                        kind: "cdn",
                        name: resource.name,
                        state: "present",
                        id: matches[0].id,
                        extra: `origin=${matches[0].origin}`
                    });
                } else if (matches.length === 0) {
                    rows.push({ kind: "cdn", name: resource.name, state: "missing" });
                } else {
                    rows.push({
                        kind: "cdn",
                        name: resource.name,
                        state: "present",
                        extra: `ambiguous (${matches.length} matches)`
                    });
                }
                break;
            }
            default:
                break;
        }
    }

    return rows;
}

export function renderLiveStatus(inventory: LiveInventory): void {
    const account = inventory.account;
    if (account) {
        println(
            `Account  ${account.email || "(no email)"}  status=${account.status}  droplet_limit=${account.droplet_limit}`
        );
        if (inventory.billing?.error) {
            println(`Billing  unavailable (${inventory.billing.error})`);
        } else if (inventory.billing?.balance) {
            println(
                `Billing  month_to_date_usage=${inventory.billing.balance.month_to_date_usage}  account_balance=${inventory.billing.balance.account_balance}`
            );
        }
        println();
    }

    println(`Droplets (${inventory.droplets.length})`);
    if (inventory.droplets.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.droplets.map((droplet) => {
                    const ips = dropletAddresses(droplet);
                    return {
                        name: droplet.name,
                        id: dash(droplet.id),
                        status: droplet.status,
                        region: dropletRegion(droplet) || "-",
                        public: ips.publicIp || "-",
                        private: ips.privateIp || "-",
                        tags: droplet.tags?.join(",") || "-"
                    };
                }),
                [
                    { key: "name", header: "NAME" },
                    { key: "id", header: "ID" },
                    { key: "status", header: "STATUS" },
                    { key: "region", header: "REGION" },
                    { key: "public", header: "PUBLIC IP" },
                    { key: "private", header: "PRIVATE IP" },
                    { key: "tags", header: "TAGS" }
                ]
            )
        );
    }

    println();
    println(`VPCs (${inventory.vpcs.length})`);
    if (inventory.vpcs.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.vpcs.map((vpc) => ({
                    name: vpc.name,
                    id: vpc.id,
                    region: vpc.region,
                    ip: vpc.ip_range,
                    def: vpc.default ? "yes" : "no"
                })),
                [
                    { key: "name", header: "NAME" },
                    { key: "id", header: "ID" },
                    { key: "region", header: "REGION" },
                    { key: "ip", header: "IP RANGE" },
                    { key: "def", header: "DEFAULT" }
                ]
            )
        );
    }

    println();
    println(`Firewalls (${inventory.firewalls.length})`);
    if (inventory.firewalls.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.firewalls.map((firewall) => ({
                    name: firewall.name,
                    id: firewall.id,
                    status: firewall.status,
                    droplets: String(firewall.droplet_ids?.length ?? 0),
                    tags: firewall.tags?.join(",") || "-"
                })),
                [
                    { key: "name", header: "NAME" },
                    { key: "id", header: "ID" },
                    { key: "status", header: "STATUS" },
                    { key: "droplets", header: "DROPLETS" },
                    { key: "tags", header: "TAGS" }
                ]
            )
        );
    }

    println();
    println(
        inventory.spaces_listed
            ? `Spaces (${inventory.spaces.length})`
            : "Spaces (not listed; set DO_SPACES_ACCESS_KEY_ID and DO_SPACES_SECRET_ACCESS_KEY)"
    );
    if (!inventory.spaces_listed || inventory.spaces.length === 0) {
        if (inventory.spaces_listed) {
            println("  (none)");
        }
    } else {
        println(
            formatTable(
                inventory.spaces.map((space) => ({
                    name: space.name,
                    created: space.creation_date ?? "-"
                })),
                [
                    { key: "name", header: "NAME" },
                    { key: "created", header: "CREATED" }
                ]
            )
        );
    }

    println();
    println(`CDN endpoints (${inventory.cdn.length})`);
    if (inventory.cdn.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.cdn.map((endpoint) => ({
                    origin: endpoint.origin,
                    id: endpoint.id,
                    endpoint: endpoint.endpoint,
                    domain: endpoint.custom_domain ?? "-"
                })),
                [
                    { key: "origin", header: "ORIGIN" },
                    { key: "id", header: "ID" },
                    { key: "endpoint", header: "ENDPOINT" },
                    { key: "domain", header: "CUSTOM DOMAIN" }
                ]
            )
        );
    }

    println();
    println(`Certificates (${inventory.certificates.length})`);
    if (inventory.certificates.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.certificates.map((certificate) => ({
                    name: certificate.name,
                    id: certificate.id,
                    type: certificate.type ?? "-",
                    state: certificate.state ?? "-"
                })),
                [
                    { key: "name", header: "NAME" },
                    { key: "id", header: "ID" },
                    { key: "type", header: "TYPE" },
                    { key: "state", header: "STATE" }
                ]
            )
        );
    }

    println();
    println(`Projects (${inventory.projects?.length ?? 0})`);
    if (!inventory.projects || inventory.projects.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.projects.map((project) => ({
                    name: project.name,
                    id: project.id,
                    env: project.environment ?? "-",
                    def: project.is_default ? "yes" : "no"
                })),
                [
                    { key: "name", header: "NAME" },
                    { key: "id", header: "ID" },
                    { key: "env", header: "ENVIRONMENT" },
                    { key: "def", header: "DEFAULT" }
                ]
            )
        );
    }

    println();
    println(`Volumes (${inventory.volumes?.length ?? 0})`);
    if (!inventory.volumes || inventory.volumes.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.volumes.map((volume) => ({
                    name: volume.name,
                    id: volume.id,
                    region: volumeRegionSlug(volume) || "-",
                    size: String(volume.size_gigabytes)
                })),
                [
                    { key: "name", header: "NAME" },
                    { key: "id", header: "ID" },
                    { key: "region", header: "REGION" },
                    { key: "size", header: "GIB" }
                ]
            )
        );
    }

    println();
    println(`Reserved IPs (${inventory.reserved_ips?.length ?? 0})`);
    if (!inventory.reserved_ips || inventory.reserved_ips.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.reserved_ips.map((reserved) => ({
                    ip: reserved.ip,
                    region: reservedIpRegionSlug(reserved) || "-",
                    droplet: reserved.droplet?.id !== undefined ? String(reserved.droplet.id) : "-"
                })),
                [
                    { key: "ip", header: "IP" },
                    { key: "region", header: "REGION" },
                    { key: "droplet", header: "DROPLET" }
                ]
            )
        );
    }

    println();
    println(`Kubernetes (${inventory.kubernetes_clusters?.length ?? 0})`);
    if (!inventory.kubernetes_clusters || inventory.kubernetes_clusters.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.kubernetes_clusters.map((cluster) => ({
                    name: cluster.name,
                    id: cluster.id,
                    region: cluster.region,
                    version: cluster.version,
                    status: cluster.status?.state ?? "-"
                })),
                [
                    { key: "name", header: "NAME" },
                    { key: "id", header: "ID" },
                    { key: "region", header: "REGION" },
                    { key: "version", header: "VERSION" },
                    { key: "status", header: "STATUS" }
                ]
            )
        );
    }

    println();
    if (inventory.registry_error) {
        println(`Registry  unavailable (${inventory.registry_error})`);
    } else if (!inventory.registry) {
        println("Registry  (none)");
    } else {
        println(
            `Registry  ${inventory.registry.name}  region=${inventory.registry.region ?? "-"}  repositories=${inventory.registry_repositories?.length ?? 0}`
        );
    }

    println();
    println(`Domains (${inventory.domains.length})`);
    if (inventory.domains.length === 0) {
        println("  (none)");
    } else {
        println(
            formatTable(
                inventory.domains.map((domain) => ({ name: domain.name })),
                [{ key: "name", header: "NAME" }]
            )
        );
    }
}

export function renderOverlap(rows: StatusOverlap[]): void {
    println("Config vs live");
    if (rows.length === 0) {
        println("  (no overlapping resource kinds to compare)");
        return;
    }
    for (const row of rows) {
        const id = row.id !== undefined ? `  id=${row.id}` : "";
        const extra = row.extra ? `  ${row.extra}` : "";
        println(`  ${row.kind.padEnd(12)}  ${row.name.padEnd(24)}  ${row.state}${id}${extra}`);
    }
}
