import { listApps, type AppResource } from "../providers/digitalocean/apps/apps.js";
import {
    listCertificates,
    type CertificateResource
} from "../providers/digitalocean/certificates/certificates.js";
import {
    listCdnEndpoints,
    resolveCdnOrigin,
    type CdnEndpoint
} from "../providers/digitalocean/cdn/cdn.js";
import {
    listDatabases,
    type DatabaseResource
} from "../providers/digitalocean/databases/databases.js";
import { listAllDroplets, type DropletResource } from "../providers/digitalocean/droplet/droplet.js";
import { listAllFirewalls, type FireWallResponse } from "../providers/digitalocean/firewall/firewall.js";
import { listPrivateImages, type ImageResource } from "../providers/digitalocean/images/images.js";
import {
    listKubernetesClusters,
    type KubernetesCluster
} from "../providers/digitalocean/kubernetes/kubernetes.js";
import { listAlertPolicies, type AlertPolicy } from "../providers/digitalocean/monitoring/monitoring.js";
import {
    listAllDomainRecords,
    listAllDomains,
    type Domain,
    type DomainRecord
} from "../providers/digitalocean/networking/domains.js";
import {
    listAllLoadBalancers,
    type LoadBalancerResource
} from "../providers/digitalocean/networking/load-balancer.js";
import { listProjects, type Project } from "../providers/digitalocean/projects/projects.js";
import { listReservedIps, type ReservedIp } from "../providers/digitalocean/reserved-ips/reserved-ips.js";
import {
    getSpaceAcl,
    listSpaces,
    type SpaceAcl,
    type SpaceBucket
} from "../providers/digitalocean/spaces/spaces.js";
import { listSSHKeys, type SSHKeyResource } from "../providers/digitalocean/ssh/ssh.js";
import { listAllTags, type Tag } from "../providers/digitalocean/tags/tags.js";
import { listVolumes, volumeRegionSlug, type Volume } from "../providers/digitalocean/volumes/volumes.js";
import { listAllVPCs, type VPCResponse } from "../providers/digitalocean/vpc/vpc.js";
import { normalizeResources } from "./apply.js";
import { resolveDoToken } from "./credentials.js";
import { planGrapeConfig } from "./plan.js";
import type { GrapeConfig } from "./schema.js";

export type DiffStatus = "create" | "adopt" | "update" | "unchanged" | "refuse" | "ambiguous";

export interface DiffEntry {
    kind: string;
    name: string;
    status: DiffStatus;
    detail?: Record<string, unknown>;
}

export interface GrapeDiff {
    dry_run: true;
    provider: "digitalocean";
    region?: string;
    entries: DiffEntry[];
    summary: Record<DiffStatus, number>;
    warnings: string[];
}

/** Everything the comparison needs. Fetched by `diffGrapeConfig`; injected by tests. */
export interface DiffInventory {
    tags: Tag[];
    images: ImageResource[];
    ssh_keys: SSHKeyResource[];
    vpcs: VPCResponse[];
    droplets: DropletResource[];
    firewalls: FireWallResponse[];
    domains: Domain[];
    load_balancers: LoadBalancerResource[];
    alert_policies: AlertPolicy[];
    apps: AppResource[];
    databases: DatabaseResource[];
    spaces: SpaceBucket[];
    certificates: CertificateResource[];
    cdn: CdnEndpoint[];
    projects: Project[];
    volumes: Volume[];
    kubernetes_clusters: KubernetesCluster[];
    reserved_ips: ReservedIp[];
    domain_records: Record<string, DomainRecord[]>;
    space_acls: Record<string, SpaceAcl>;
}

type Match<T> =
    | { status: "none" }
    | { status: "one"; item: T }
    | { status: "many"; items: T[] };

function matchByName<T extends { name?: string }>(items: T[], name: string): Match<T> {
    const matches = items.filter((item) => item.name === name);
    return matches.length === 0
        ? { status: "none" }
        : matches.length === 1
          ? { status: "one", item: matches[0] }
          : { status: "many", items: matches };
}

function matchBy<T>(items: T[], predicate: (item: T) => boolean): Match<T> {
    const matches = items.filter(predicate);
    return matches.length === 0
        ? { status: "none" }
        : matches.length === 1
          ? { status: "one", item: matches[0] }
          : { status: "many", items: matches };
}

function emptySummary(): Record<DiffStatus, number> {
    return { create: 0, adopt: 0, update: 0, unchanged: 0, refuse: 0, ambiguous: 0 };
}

function dnsType(value: string): string {
    return value.trim().toUpperCase();
}

function dnsName(value: string): string {
    const trimmed = value.trim();
    return trimmed === "" ? "@" : trimmed;
}

function dnsData(type: string, data: string): string {
    const trimmed = data.trim();
    return ["CNAME", "ALIAS", "MX", "NS"].includes(dnsType(type))
        ? trimmed.replace(/\.$/, "")
        : trimmed;
}

/**
 * Pure comparison of a config to live inventory. No DigitalOcean calls.
 * Only identity and the fields apply actually reconciles are compared;
 * other adopted resources report `adopt`, not `unchanged`.
 */
export function compareGrapeConfig(config: GrapeConfig, inventory: DiffInventory): GrapeDiff {
    const resources = normalizeResources(config);
    const entries: DiffEntry[] = [];
    const summary = emptySummary();

    function add(
        kind: string,
        name: string,
        status: DiffStatus,
        detail?: Record<string, unknown>
    ): void {
        entries.push({ kind, name, status, ...(detail ? { detail } : {}) });
        summary[status] += 1;
    }

    function adoptOrCreate<T extends { name?: string }>(
        kind: string,
        name: string,
        items: T[],
        detail?: Record<string, unknown>
    ): void {
        const match = matchByName(items, name);
        if (match.status === "none") {
            add(kind, name, "create", detail);
        } else if (match.status === "many") {
            add(kind, name, "ambiguous", { matches: match.items.length, ...detail });
        } else {
            add(kind, name, "adopt", detail);
        }
    }

    function refuseOrCreate<T extends { name?: string }>(
        kind: string,
        name: string,
        items: T[],
        reason: string
    ): void {
        const match = matchByName(items, name);
        if (match.status === "none") {
            add(kind, name, "create");
        } else if (match.status === "many") {
            add(kind, name, "ambiguous", { matches: match.items.length });
        } else {
            add(kind, name, "refuse", { reason });
        }
    }

    for (const tag of resources.tags ?? []) {
        const name = typeof tag === "string" ? tag : tag.name;
        adoptOrCreate("tag", name, inventory.tags);
    }

    for (const key of resources.ssh_keys ?? []) {
        adoptOrCreate("ssh_key", key.name, inventory.ssh_keys);
    }

    for (const image of resources.images ?? []) {
        adoptOrCreate("image", image.name, inventory.images);
    }

    for (const vpc of resources.vpcs ?? []) {
        const region = vpc.region ?? config.region ?? "";
        const match = matchByName(inventory.vpcs, vpc.name);
        if (match.status === "none") {
            add("vpc", vpc.name, "create");
        } else if (match.status === "many") {
            add("vpc", vpc.name, "ambiguous", { matches: match.items.length });
        } else if (match.item.region !== region) {
            add("vpc", vpc.name, "refuse", {
                reason: `live region ${match.item.region} does not match ${region}`
            });
        } else {
            add("vpc", vpc.name, "adopt");
        }
    }

    for (const droplet of resources.droplets ?? []) {
        const name =
            "blueprint" in droplet && droplet.blueprint?.droplet
                ? droplet.blueprint.droplet.name
                : (droplet as { name: string }).name;
        adoptOrCreate("droplet", name, inventory.droplets);
    }

    for (const firewall of resources.firewalls ?? []) {
        adoptOrCreate("firewall", firewall.name, inventory.firewalls, {
            note: "rules are not compared"
        });
    }

    for (const domain of resources.domains ?? []) {
        const match = matchByName(inventory.domains, domain.name);
        if (match.status === "none") {
            add("domain", domain.name, "create");
            continue;
        }
        if (match.status === "many") {
            add("domain", domain.name, "ambiguous", { matches: match.items.length });
            continue;
        }
        const records = domain.records ?? [];
        if (records.length === 0) {
            add("domain", domain.name, "adopt");
            continue;
        }
        const liveRecords = inventory.domain_records[domain.name] ?? [];
        let createRecords = 0;
        let updateRecords = 0;
        const seen = new Set<string>();
        let ambiguousRecords = false;
        for (const record of records) {
            const key = `${dnsType(record.type)}:${dnsName(record.name)}`;
            if (seen.has(key)) {
                ambiguousRecords = true;
                break;
            }
            seen.add(key);
            const same = liveRecords.filter(
                (live) =>
                    dnsType(live.type) === dnsType(record.type) &&
                    dnsName(live.name) === dnsName(record.name)
            );
            if (same.length > 1) {
                ambiguousRecords = true;
            } else if (same.length === 0) {
                createRecords += 1;
            } else if (dnsData(same[0].type, same[0].data) !== dnsData(record.type, record.data)) {
                updateRecords += 1;
            }
        }
        if (ambiguousRecords) {
            add("domain", domain.name, "refuse", {
                reason: "duplicate declared record or multiple live records for a type/name"
            });
        } else if (createRecords > 0 || updateRecords > 0) {
            add("domain", domain.name, "update", {
                create_records: createRecords,
                update_records: updateRecords
            });
        } else {
            add("domain", domain.name, "unchanged");
        }
    }

    for (const loadBalancer of resources.load_balancers ?? []) {
        refuseOrCreate(
            "load_balancer",
            loadBalancer.name,
            inventory.load_balancers,
            "create-only"
        );
    }

    for (const policy of resources.alert_policies ?? []) {
        const match = matchBy(
            inventory.alert_policies,
            (live) => live.description === policy.description && live.type === policy.type
        );
        const name = `${policy.description} (${policy.type})`;
        if (match.status === "none") {
            add("alert_policy", name, "create");
        } else if (match.status === "many") {
            add("alert_policy", name, "ambiguous", { matches: match.items.length });
        } else {
            add("alert_policy", name, "refuse", { reason: "create-only" });
        }
    }

    for (const app of resources.apps ?? []) {
        const names = inventory.apps.map((live) => ({ id: live.id, name: live.spec.name }));
        refuseOrCreate("app", app.spec.name, names, "create-only");
    }

    for (const database of resources.databases ?? []) {
        refuseOrCreate("database", database.name, inventory.databases, "create-only");
    }

    for (const space of resources.spaces ?? []) {
        const region = space.region ?? config.region ?? "";
        if (!region) {
            add("space", space.name, "refuse", { reason: "missing region" });
            continue;
        }
        const match = matchByName(inventory.spaces, space.name);
        if (match.status === "none") {
            add("space", space.name, "create");
        } else if (match.status === "many") {
            add("space", space.name, "ambiguous", { matches: match.items.length });
        } else if (!space.acl) {
            add("space", space.name, "adopt", { note: "ACL is not declared" });
        } else {
            const liveAcl = inventory.space_acls[space.name];
            if (liveAcl === space.acl) {
                add("space", space.name, "unchanged", { acl: space.acl });
            } else {
                add("space", space.name, "update", {
                    acl: `${liveAcl ?? "unknown"} -> ${space.acl}`
                });
            }
        }
    }

    for (const certificate of resources.certificates ?? []) {
        adoptOrCreate("certificate", certificate.name, inventory.certificates);
    }

    const certificateIds = new Map(
        inventory.certificates.map((certificate) => [certificate.name, certificate.id])
    );
    for (const endpoint of resources.cdn ?? []) {
        const origin = resolveCdnOrigin({
            origin: endpoint.origin,
            space: endpoint.space,
            region: endpoint.region,
            spaceRegion: endpoint.space
                ? (resources.spaces ?? []).find((space) => space.name === endpoint.space)?.region
                : undefined,
            fallbackRegion: config.region
        });
        const match = matchBy(inventory.cdn, (live) => live.origin === origin);
        if (match.status === "none") {
            add("cdn", origin, "create");
            continue;
        }
        if (match.status === "many") {
            add("cdn", origin, "ambiguous", { matches: match.items.length });
            continue;
        }
        const desiredCertificateId =
            endpoint.certificate_id ??
            (endpoint.certificate ? certificateIds.get(endpoint.certificate) : undefined);
        if (endpoint.certificate && !desiredCertificateId) {
            add("cdn", origin, "refuse", {
                reason: `certificate "${endpoint.certificate}" not found`
            });
            continue;
        }
        const comparable =
            endpoint.ttl !== undefined ||
            endpoint.custom_domain !== undefined ||
            desiredCertificateId !== undefined;
        if (!comparable) {
            add("cdn", origin, "adopt", { note: "no mutable fields declared" });
            continue;
        }
        const changes: string[] = [];
        if (endpoint.ttl !== undefined && match.item.ttl !== endpoint.ttl) {
            changes.push(`ttl ${match.item.ttl ?? "unset"} -> ${endpoint.ttl}`);
        }
        if (
            endpoint.custom_domain !== undefined &&
            match.item.custom_domain !== endpoint.custom_domain
        ) {
            changes.push(
                `custom_domain ${match.item.custom_domain ?? "unset"} -> ${endpoint.custom_domain}`
            );
        }
        if (
            desiredCertificateId !== undefined &&
            match.item.certificate_id !== desiredCertificateId
        ) {
            changes.push(
                `certificate_id ${match.item.certificate_id ?? "unset"} -> ${desiredCertificateId}`
            );
        }
        add(
            "cdn",
            origin,
            changes.length > 0 ? "update" : "unchanged",
            changes.length > 0 ? { changes: changes.join("; ") } : undefined
        );
    }

    for (const project of resources.projects ?? []) {
        adoptOrCreate("project", project.name, inventory.projects);
    }

    for (const volume of resources.volumes ?? []) {
        const region = volume.region ?? config.region ?? "";
        const inRegion = inventory.volumes.filter(
            (live) => volumeRegionSlug(live) === region
        );
        adoptOrCreate("volume", volume.name, inRegion);
    }

    for (const cluster of resources.kubernetes_clusters ?? []) {
        adoptOrCreate("kubernetes_cluster", cluster.name, inventory.kubernetes_clusters);
    }

    for (const entry of resources.reserved_ips ?? []) {
        if (entry.ip) {
            const match = matchBy(inventory.reserved_ips, (live) => live.ip === entry.ip);
            if (match.status === "none") {
                add("reserved_ip", entry.ip, "refuse", { reason: "explicit IP is not on the account" });
            } else if (match.status === "many") {
                add("reserved_ip", entry.ip, "ambiguous", { matches: match.items.length });
            } else {
                add("reserved_ip", entry.ip, "adopt");
            }
            continue;
        }
        const dropletId =
            entry.droplet_id ??
            (entry.assign_to
                ? inventory.droplets.find((droplet) => droplet.name === entry.assign_to)?.id
                : undefined);
        const label = entry.assign_to ?? (entry.droplet_id ? String(entry.droplet_id) : "(unassigned)");
        if (dropletId === undefined) {
            add("reserved_ip", label, "refuse", { reason: "droplet not found" });
            continue;
        }
        const match = matchBy(
            inventory.reserved_ips,
            (live) => live.droplet?.id === dropletId
        );
        if (match.status === "none") {
            add("reserved_ip", label, "create");
        } else if (match.status === "many") {
            add("reserved_ip", label, "ambiguous", { matches: match.items.length });
        } else {
            add("reserved_ip", label, "adopt");
        }
    }

    return {
        dry_run: true,
        provider: "digitalocean",
        region: config.region,
        entries,
        summary,
        warnings: planGrapeConfig(config).warnings
    };
}

/** Fetch only the live lists the declared resources need, plus per-domain records and ACLs. */
export async function fetchDiffInventory(config: GrapeConfig): Promise<DiffInventory> {
    resolveDoToken(config.credentials);
    const resources = normalizeResources(config);
    const count = (value: unknown[] | undefined) => (value?.length ?? 0) > 0;
    const spaceOptions = {
        accessKeyEnv: config.credentials?.spaces_access_key_env,
        secretKeyEnv: config.credentials?.spaces_secret_key_env
    };
    const spaceListRegion = resources.spaces?.[0]?.region ?? config.region ?? "nyc3";

    const [
        tags,
        images,
        sshKeys,
        vpcs,
        droplets,
        firewalls,
        domains,
        loadBalancers,
        alertPolicies,
        apps,
        databases,
        spaces,
        certificates,
        cdn,
        projects,
        volumes,
        clusters,
        reservedIps
    ] = await Promise.all([
        count(resources.tags) ? listAllTags() : [],
        count(resources.images) ? listPrivateImages() : [],
        count(resources.ssh_keys) ? listSSHKeys() : [],
        count(resources.vpcs) ? listAllVPCs() : [],
        count(resources.droplets) ? listAllDroplets() : [],
        count(resources.firewalls) ? listAllFirewalls() : [],
        count(resources.domains) ? listAllDomains() : [],
        count(resources.load_balancers) ? listAllLoadBalancers() : [],
        count(resources.alert_policies) ? listAlertPolicies() : [],
        count(resources.apps) ? listApps() : [],
        count(resources.databases) ? listDatabases() : [],
        count(resources.spaces) ? listSpaces(spaceListRegion, spaceOptions) : [],
        count(resources.certificates) ? listCertificates() : [],
        count(resources.cdn) ? listCdnEndpoints() : [],
        count(resources.projects) ? listProjects() : [],
        count(resources.volumes) ? listVolumes() : [],
        count(resources.kubernetes_clusters) ? listKubernetesClusters() : [],
        count(resources.reserved_ips) ? listReservedIps() : []
    ]);

    const domainRecords: Record<string, DomainRecord[]> = {};
    for (const domain of resources.domains ?? []) {
        if (domain.records?.length) {
            domainRecords[domain.name] = await listAllDomainRecords(domain.name);
        }
    }

    const spaceAcls: Record<string, SpaceAcl> = {};
    for (const space of resources.spaces ?? []) {
        if (!space.acl) {
            continue;
        }
        const region = space.region ?? config.region ?? "";
        if (!region) {
            continue;
        }
        spaceAcls[space.name] = await getSpaceAcl(space.name, region, spaceOptions);
    }

    return {
        tags,
        images,
        ssh_keys: sshKeys,
        vpcs,
        droplets,
        firewalls,
        domains,
        load_balancers: loadBalancers,
        alert_policies: alertPolicies,
        apps,
        databases,
        spaces,
        certificates,
        cdn,
        projects,
        volumes,
        kubernetes_clusters: clusters,
        reserved_ips: reservedIps,
        domain_records: domainRecords,
        space_acls: spaceAcls
    };
}

export async function diffGrapeConfig(config: GrapeConfig): Promise<GrapeDiff> {
    return compareGrapeConfig(config, await fetchDiffInventory(config));
}
