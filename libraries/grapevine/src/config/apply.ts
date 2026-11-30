import path from "node:path";
import { createApp, listApps, type AppSpec } from "../providers/digitalocean/apps/apps.js";
import {
    createCdnEndpoint,
    listCdnEndpoints,
    resolveCdnOrigin,
    updateCdnEndpoint,
    waitForCdnEdge,
    type CdnEndpoint,
    type CdnUpdate
} from "../providers/digitalocean/cdn/cdn.js";
import {
    createCertificate,
    listCertificates,
    waitForCertificate,
    type CertificateResource
} from "../providers/digitalocean/certificates/certificates.js";
import {
    createSpace,
    getSpaceAcl,
    listSpaces,
    putSpaceAcl,
    spaceOriginHostname,
    type SpaceCallOptions
} from "../providers/digitalocean/spaces/spaces.js";
import { syncSpaceDirectory } from "../providers/digitalocean/spaces/sync.js";
import {
    createDatabase,
    getDatabaseFirewall,
    listDatabases,
    pickDatabaseConnection,
    updateDatabaseFirewall,
    waitForDatabase,
    type DatabaseFirewallRule,
    type DatabaseResource
} from "../providers/digitalocean/databases/databases.js";
import {
    createDroplet,
    getDroplet,
    listAllDroplets,
    type DropletBlueprint,
    type DropletResource
} from "../providers/digitalocean/droplet/droplet.js";
import { createKubernetesCluster, listKubernetesClusters } from "../providers/digitalocean/kubernetes/kubernetes.js";
import {
    createCustomImage,
    listPrivateImages,
    waitForImage,
    type ImageResource
} from "../providers/digitalocean/images/images.js";
import { createProject, listProjects } from "../providers/digitalocean/projects/projects.js";
import { createVolume, listVolumes, volumeRegionSlug } from "../providers/digitalocean/volumes/volumes.js";
import {
    createFireWall,
    listAllFirewalls,
    updateFirewall,
    type FireWall
} from "../providers/digitalocean/firewall/firewall.js";
import { createAlertPolicy, listAlertPolicies } from "../providers/digitalocean/monitoring/monitoring.js";
import {
    createDomain,
    createDomainRecord,
    listAllDomainRecords,
    listAllDomains,
    updateDomainRecord,
    type Domain,
    type DomainRecord
} from "../providers/digitalocean/networking/domains.js";
import { createLoadBalancer, listAllLoadBalancers } from "../providers/digitalocean/networking/load-balancer.js";
import { createSSHKey, listSSHKeys, uploadSSHKey, type SSHKeyResource } from "../providers/digitalocean/ssh/ssh.js";
import { createTag, listAllTags, tagResource, type Tag } from "../providers/digitalocean/tags/tags.js";
import { createVPC, listAllVPCs, type VPCResponse } from "../providers/digitalocean/vpc/vpc.js";
import {
    assignReservedIp,
    createReservedIp,
    listReservedIps,
    reservedIpRegionSlug,
    type ReservedIp
} from "../providers/digitalocean/reserved-ips/reserved-ips.js";
import {
    adoptCdnByOrigin,
    adoptDroplet,
    adoptFirewall,
    adoptKubernetesCluster,
    adoptProject,
    adoptSSHKey,
    adoptVolume,
    adoptVPC,
    assertNoDuplicateAlertPolicy,
    assertNoDuplicateByName,
    findUniqueByName
} from "./adopt.js";
import { resolveDoToken } from "./credentials.js";
import { firewallRulesEqual, normalizeFirewallRules } from "./firewall-rules.js";
import type {
    DatabaseTrustedSourceConfig,
    DropletBlueprintConfig,
    GrapeConfig,
    GrapeDropletEntry,
    GrapeResources
} from "./schema.js";
import { persistGeneratedPrivateKey, readExistingPrivateKeyPublic, resolvePrivateKeyPath } from "./ssh-private-key.js";
import { getConfigSourceDir, type GrapeRunOptions } from "./source.js";
import {
    declaredStacks,
    generateStackUserData,
    mergeUserData,
    resolveStack
} from "./stack.js";

export type { GrapeRunOptions } from "./source.js";

export interface AppliedSSHKey extends SSHKeyResource {
    /** Absolute path of a generated private key. Never contains key material. */
    private_key_path?: string;
}

export interface AppliedImage {
    id: number;
    name: string;
    status?: string;
}

export interface AppliedDatabase {
    id: string;
    name: string;
    engine: string;
    status: string;
    host?: string;
}

export interface AppliedSpace {
    name: string;
    region: string;
    origin: string;
    acl?: string;
}

export interface AppliedSpaceSync {
    space: string;
    uploaded: number;
    deleted: number;
}

export interface AppliedCertificate {
    id: string;
    name: string;
    type?: string;
    state?: string;
}

export interface AppliedCdn {
    id: string;
    origin: string;
    endpoint?: string;
    custom_domain?: string;
}

export interface AppliedReservedIp {
    ip: string;
    region: string;
    droplet_id?: number;
}

export interface AppliedStack {
    name: string;
    droplet: string;
    workdir: string;
    files: string[];
    steps: string[];
    user_data_generated: boolean;
}

export interface ApplyResult {
    tags: string[];
    images: AppliedImage[];
    ssh_keys: AppliedSSHKey[];
    vpcs: VPCResponse[];
    databases: AppliedDatabase[];
    droplets: DropletResource[];
    firewalls: Array<{ id: string; name: string }>;
    domains: Array<{ name: string; records: number }>;
    load_balancers: Array<{ id: string; name?: string }>;
    alert_policies: Array<{ uuid: string; description: string }>;
    apps: Array<{ id: string; name: string }>;
    spaces: AppliedSpace[];
    space_syncs: AppliedSpaceSync[];
    certificates: AppliedCertificate[];
    cdn: AppliedCdn[];
    projects: Array<{ id: string; name: string }>;
    volumes: Array<{ id: string; name: string; region: string }>;
    kubernetes_clusters: Array<{ id: string; name: string; status?: string }>;
    reserved_ips: AppliedReservedIp[];
    stacks: AppliedStack[];
    /** Absolute paths of private keys written during this apply (generate: true). */
    private_key_paths: string[];
    warnings: string[];
}

export function unwrapDropletEntry(entry: GrapeDropletEntry): DropletBlueprintConfig {
    if ("blueprint" in entry && entry.blueprint?.droplet) {
        return entry.blueprint.droplet;
    }
    return entry as DropletBlueprintConfig;
}

export function normalizeResources(config: GrapeConfig): GrapeResources {
    const resources: GrapeResources = {
        tags: [...(config.resources?.tags ?? [])],
        ssh_keys: [...(config.resources?.ssh_keys ?? [])],
        vpcs: [...(config.resources?.vpcs ?? [])],
        droplets: [...(config.resources?.droplets ?? [])],
        firewalls: [...(config.resources?.firewalls ?? [])],
        domains: [...(config.resources?.domains ?? [])],
        load_balancers: [...(config.resources?.load_balancers ?? [])],
        alert_policies: [...(config.resources?.alert_policies ?? [])],
        apps: [...(config.resources?.apps ?? [])],
        databases: [...(config.resources?.databases ?? [])],
        spaces: [...(config.resources?.spaces ?? [])],
        certificates: [...(config.resources?.certificates ?? [])],
        cdn: [...(config.resources?.cdn ?? [])],
        projects: [...(config.resources?.projects ?? [])],
        images: [...(config.resources?.images ?? [])],
        volumes: [...(config.resources?.volumes ?? [])],
        kubernetes_clusters: [...(config.resources?.kubernetes_clusters ?? [])],
        reserved_ips: [...(config.resources?.reserved_ips ?? [])]
    };

    if (config.networking?.vpc) {
        if (config.networking.vpc === true) {
            resources.vpcs?.push({
                name: `${config.provider}-vpc`,
                region: config.region,
                description: "Created by grape apply"
            });
        } else {
            resources.vpcs?.push({
                ...config.networking.vpc,
                region: config.networking.vpc.region ?? config.region
            });
        }
    }

    if (config.networking?.domain) {
        const exists = resources.domains?.some((domain) => domain.name === config.networking?.domain);
        if (!exists) {
            resources.domains?.push({ name: config.networking.domain });
        }
    }

    if (config.firewall && (config.firewall.inbound || config.firewall.outbound || config.firewall.inbound_rules || config.firewall.outbound_rules)) {
        resources.firewalls?.push({
            name: config.firewall.name ?? `${config.provider}-firewall`,
            droplet_ids: config.firewall.droplet_ids,
            tags: config.firewall.tags,
            inbound: config.firewall.inbound,
            outbound: config.firewall.outbound,
            inbound_rules: config.firewall.inbound_rules,
            outbound_rules: config.firewall.outbound_rules
        });
    }

    if (config.ssh) {
        resources.ssh_keys?.push(config.ssh);
    }

    return resources;
}

function spacesCallOptions(config: GrapeConfig): SpaceCallOptions {
    return {
        accessKeyEnv: config.credentials?.spaces_access_key_env,
        secretKeyEnv: config.credentials?.spaces_secret_key_env
    };
}

function certificateMaterial(inline: string | undefined, envName: string | undefined, label: string): string | undefined {
    if (inline?.trim()) {
        return inline;
    }
    if (!envName) {
        return undefined;
    }
    const value = process.env[envName]?.trim();
    if (!value) {
        throw new Error(`Certificate ${label} is not set in ${envName}`);
    }
    return value;
}

function connectionEnvOverlay(
    mapping: NonNullable<GrapeResources["databases"]>[number]["connection_env"],
    database: DatabaseResource,
    preferPrivate: boolean,
    includeSecrets = true
): Record<string, string> {
    if (!mapping) {
        return {};
    }
    const connection = pickDatabaseConnection(database, preferPrivate);
    if (!connection) {
        return {};
    }
    const overlay: Record<string, string> = {};
    const host = connection.host ?? "";
    const port = connection.port !== undefined ? String(connection.port) : "";
    if (mapping.host && host) {
        overlay[mapping.host] = host;
    }
    if (mapping.port && port) {
        overlay[mapping.port] = port;
    }
    if (mapping.user && connection.user) {
        overlay[mapping.user] = connection.user;
    }
    if (includeSecrets && mapping.password && connection.password) {
        overlay[mapping.password] = connection.password;
    }
    if (mapping.database && connection.database) {
        overlay[mapping.database] = connection.database;
    }
    if (includeSecrets && mapping.uri && connection.uri) {
        overlay[mapping.uri] = connection.uri;
    }
    return overlay;
}

const sleepMs = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function waitForDropletActive(dropletId: number, timeoutMs = 5 * 60 * 1000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    let current = await getDroplet(dropletId);
    while (current.status !== "active") {
        if (Date.now() > deadline) {
            throw new Error(
                `Timed out waiting for droplet ${dropletId} to become active before assigning a reserved IP (last status: ${current.status})`
            );
        }
        await sleepMs(5_000);
        current = await getDroplet(dropletId);
    }
}

function resolveDatabaseTrustedSources(
    databaseName: string,
    sources: DatabaseTrustedSourceConfig[],
    dropletIds: Map<string, number>
): DatabaseFirewallRule[] {
    return sources.map((source) => {
        const value = source.value.trim();
        if (source.type === "ip_addr" && (value === "0.0.0.0/0" || value === "::/0")) {
            throw new Error(
                `Database "${databaseName}" trusted source cannot be open to the world ("${value}")`
            );
        }
        if (source.type === "droplet") {
            const id = dropletIds.get(value);
            if (id !== undefined) {
                return { type: "droplet", value: String(id) };
            }
            if (/^\d+$/.test(value)) {
                return { type: "droplet", value };
            }
            throw new Error(
                `Database "${databaseName}" trusted source references droplet "${value}" which was not created or adopted in this apply, and is not a droplet id`
            );
        }
        return { type: source.type, value };
    });
}

function databaseFirewallRulesEqual(
    left: DatabaseFirewallRule[],
    right: DatabaseFirewallRule[]
): boolean {
    const key = (rule: DatabaseFirewallRule) => `${rule.type}:${rule.value.trim()}`;
    const a = [...new Set(left.map(key))].sort();
    const b = [...new Set(right.map(key))].sort();
    return a.length === b.length && a.every((value, index) => value === b[index]);
}

function sameNumberSet(left: number[] | undefined, right: number[]): boolean {
    const a = [...new Set(left ?? [])].sort((x, y) => x - y);
    const b = [...new Set(right)].sort((x, y) => x - y);
    return a.length === b.length && a.every((value, index) => value === b[index]);
}

function sameStringSet(left: string[] | undefined, right: string[]): boolean {
    const a = [...new Set(left ?? [])].sort();
    const b = [...new Set(right)].sort();
    return a.length === b.length && a.every((value, index) => value === b[index]);
}

const VOLUME_ID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function setVolumeId(volumeIds: Map<string, string>, name: string, id: string): void {
    const existing = volumeIds.get(name);
    if (existing && existing !== id) {
        throw new Error(
            `Volume name "${name}" resolved to multiple ids; reference a volume id explicitly on the droplet`
        );
    }
    volumeIds.set(name, id);
}

function resolveDropletVolumes(
    refs: string[] | undefined,
    volumeIds: Map<string, string>,
    dropletName: string
): string[] | undefined {
    if (!refs?.length) {
        return undefined;
    }
    return refs.map((ref) => {
        const byName = volumeIds.get(ref);
        if (byName) {
            return byName;
        }
        if (VOLUME_ID_PATTERN.test(ref)) {
            return ref;
        }
        throw new Error(
            `Droplet "${dropletName}" references volume "${ref}" which was not created or adopted in this apply and is not a volume id`
        );
    });
}

function findReservedIpByAddress(items: ReservedIp[], ip: string): ReservedIp {
    const matches = items.filter((item) => item.ip === ip);
    if (matches.length === 0) {
        throw new Error(
            `Reserved IP "${ip}" was not found on the account; create it first or omit ip and assign_to a droplet`
        );
    }
    if (matches.length > 1) {
        throw new Error(`Reserved IP "${ip}" matched ${matches.length} live resources`);
    }
    return matches[0];
}

function findReservedIpForDroplet(items: ReservedIp[], dropletId: number): ReservedIp | undefined {
    const matches = items.filter((item) => item.droplet?.id === dropletId);
    if (matches.length > 1) {
        throw new Error(
            `Droplet id ${dropletId} has ${matches.length} reserved IPs; declare ip explicitly instead of relying on assign_to`
        );
    }
    return matches[0];
}

function normalizeDnsRecordType(type: string): string {
    return type.trim().toUpperCase();
}

function normalizeDnsRecordName(name: string): string {
    const trimmed = name.trim();
    // DigitalOcean returns "@" for the zone apex; accept an empty name too.
    return trimmed === "" ? "@" : trimmed;
}

function normalizeDnsRecordData(type: string, data: string): string {
    const trimmed = data.trim();
    // DigitalOcean canonicalizes host-like targets with a trailing dot.
    return ["CNAME", "ALIAS", "MX", "NS"].includes(normalizeDnsRecordType(type))
        ? trimmed.replace(/\.$/, "")
        : trimmed;
}

/**
 * A DNS record is the same when its type, name, and value match. TTL and the
 * other record options are intentionally ignored: apply does not update an
 * existing record yet, so a TTL change must not create a second value.
 */
function dnsRecordMatches(
    live: DomainRecord,
    desired: { type: string; name: string; data: string }
): boolean {
    return (
        normalizeDnsRecordType(live.type) === normalizeDnsRecordType(desired.type) &&
        normalizeDnsRecordName(live.name) === normalizeDnsRecordName(desired.name) &&
        normalizeDnsRecordData(live.type, live.data) === normalizeDnsRecordData(desired.type, desired.data)
    );
}

export async function applyGrapeConfig(
    config: GrapeConfig,
    options: GrapeRunOptions = {}
): Promise<ApplyResult> {
    resolveDoToken(config.credentials);
    const resources = normalizeResources(config);
    const warnings: string[] = [];
    const baseDir = options.baseDir ?? getConfigSourceDir(config);

    const result: ApplyResult = {
        tags: [],
        images: [],
        ssh_keys: [],
        vpcs: [],
        databases: [],
        droplets: [],
        firewalls: [],
        domains: [],
        load_balancers: [],
        alert_policies: [],
        apps: [],
        spaces: [],
        space_syncs: [],
        certificates: [],
        cdn: [],
        projects: [],
        volumes: [],
        kubernetes_clusters: [],
        reserved_ips: [],
        stacks: [],
        private_key_paths: [],
        warnings
    };

    // These four types have no update/adopt path. Fail before any create so a
    // second apply cannot silently duplicate a resource DigitalOcean already
    // has. See docs/grapevine/grapevine-apply.md.
    const declaredApps = resources.apps ?? [];
    if (declaredApps.length > 0) {
        const liveApps = await listApps();
        const liveNamedApps = liveApps.map((app) => ({ id: app.id, name: app.spec.name }));
        for (const app of declaredApps) {
            assertNoDuplicateByName("App", app.spec.name, liveNamedApps);
        }
    }

    const declaredDatabases = resources.databases ?? [];
    if (declaredDatabases.length > 0) {
        const liveDatabases = await listDatabases();
        for (const database of declaredDatabases) {
            assertNoDuplicateByName("Database", database.name, liveDatabases);
        }
    }

    const declaredLoadBalancers = resources.load_balancers ?? [];
    if (declaredLoadBalancers.length > 0) {
        const liveLoadBalancers = await listAllLoadBalancers();
        for (const loadBalancer of declaredLoadBalancers) {
            assertNoDuplicateByName("Load balancer", loadBalancer.name, liveLoadBalancers);
        }
    }

    const declaredAlertPolicies = resources.alert_policies ?? [];
    if (declaredAlertPolicies.length > 0) {
        const liveAlertPolicies = await listAlertPolicies();
        for (const policy of declaredAlertPolicies) {
            assertNoDuplicateAlertPolicy(liveAlertPolicies, policy.description, policy.type);
        }
    }

    const vpcIds = new Map<string, string>();
    const dropletIds = new Map<string, number>();
    const declaredDropletNames = new Set(
        (resources.droplets ?? []).map((entry) => unwrapDropletEntry(entry).name)
    );
    const volumeIds = new Map<string, string>();
    const imageIds = new Map<string, number>();
    const readyDroplets = new Set<number>();
    const sshKeyIds: Array<string | number> = [];

    const liveTags: Tag[] = (resources.tags ?? []).length > 0 ? await listAllTags() : [];
    for (const tag of resources.tags ?? []) {
        const name = typeof tag === "string" ? tag : tag.name;
        const existing = findUniqueByName("Tag", name, liveTags);
        if (existing) {
            warnings.push(`Adopting existing tag "${name}"; skipping create`);
        } else {
            liveTags.push(await createTag(name));
        }
        result.tags.push(name);
        if (typeof tag !== "string" && tag.resources?.length) {
            await tagResource(name, tag.resources);
        }
    }

    const accountKeys = (resources.ssh_keys ?? []).length > 0 ? await listSSHKeys() : [];
    const liveVpcs = (resources.vpcs ?? []).length > 0 ? await listAllVPCs() : [];
    const liveDroplets = (resources.droplets ?? []).length > 0 ? await listAllDroplets() : [];
    const liveFirewalls = (resources.firewalls ?? []).length > 0 ? await listAllFirewalls() : [];
    const liveProjects = (resources.projects ?? []).length > 0 ? await listProjects() : [];
    const liveVolumes = (resources.volumes ?? []).length > 0 ? await listVolumes() : [];
    const liveReservedIps = (resources.reserved_ips ?? []).length > 0 ? await listReservedIps() : [];
    const liveClusters =
        (resources.kubernetes_clusters ?? []).length > 0 ? await listKubernetesClusters() : [];
    const liveImages = (resources.images ?? []).length > 0 ? await listPrivateImages() : [];

    for (const project of resources.projects ?? []) {
        const adopted = adoptProject(liveProjects, project.name);
        if (adopted) {
            result.projects.push({ id: adopted.id, name: adopted.name });
            warnings.push(`Adopting existing project "${adopted.name}" (id ${adopted.id})`);
            continue;
        }
        const created = await createProject({
            name: project.name,
            description: project.description,
            purpose: project.purpose,
            environment: project.environment
        });
        result.projects.push({ id: created.id, name: created.name });
    }

    for (const key of resources.ssh_keys ?? []) {
        let publicKey = key.public_key ?? key.publicKey;
        let privateKeyPath: string | undefined;
        let reusedPrivateKey = false;
        const resolvedKeyPath = resolvePrivateKeyPath(key.name, key.private_key_path);

        if (!publicKey && key.generate) {
            const existingPublic = readExistingPrivateKeyPublic(resolvedKeyPath);
            if (existingPublic) {
                publicKey = existingPublic;
                privateKeyPath = resolvedKeyPath;
                reusedPrivateKey = true;
                warnings.push(`Reusing existing private key at ${resolvedKeyPath}`);
            }
        }

        const adopted = adoptSSHKey(accountKeys, key.name, reusedPrivateKey ? publicKey : undefined);
        if (adopted) {
            result.ssh_keys.push(privateKeyPath ? { ...adopted, private_key_path: privateKeyPath } : adopted);
            sshKeyIds.push(adopted.id);
            warnings.push(`Adopting existing SSH key "${adopted.name}" (id ${adopted.id})`);
            continue;
        }

        if (!publicKey && key.generate) {
            const generated = createSSHKey(key.name);
            publicKey = generated.publicKey;
            privateKeyPath = persistGeneratedPrivateKey(resolvedKeyPath, generated.keys.privateKey);
            result.private_key_paths.push(privateKeyPath);
            warnings.push(`Generated SSH private key for "${key.name}" saved to ${privateKeyPath}`);
        }
        if (!publicKey) {
            throw new Error(`SSH key "${key.name}" is missing public_key (or set generate: true)`);
        }
        const uploaded = await uploadSSHKey({ name: key.name, public_key: publicKey });
        result.ssh_keys.push(privateKeyPath ? { ...uploaded, private_key_path: privateKeyPath } : uploaded);
        sshKeyIds.push(uploaded.id);
    }

    for (const vpc of resources.vpcs ?? []) {
        const region = vpc.region ?? config.region ?? "";
        const adopted = adoptVPC(liveVpcs, vpc.name, region);
        if (adopted) {
            result.vpcs.push(adopted);
            vpcIds.set(adopted.name, adopted.id);
            warnings.push(`Adopting existing VPC "${adopted.name}" (id ${adopted.id})`);
            continue;
        }
        const created = await createVPC({
            name: vpc.name,
            description: vpc.description ?? "",
            region,
            ip_range: vpc.ip_range
        });
        result.vpcs.push(created);
        vpcIds.set(created.name, created.id);
    }

    for (const volume of resources.volumes ?? []) {
        const region = volume.region ?? config.region ?? "";
        if (!region) {
            throw new Error(`Volume "${volume.name}" is missing region`);
        }
        const adopted = adoptVolume(liveVolumes, volume.name, region);
        if (adopted) {
            result.volumes.push({ id: adopted.id, name: adopted.name, region: volumeRegionSlug(adopted) });
            setVolumeId(volumeIds, adopted.name, adopted.id);
            warnings.push(
                `Adopting existing volume "${adopted.name}" (id ${adopted.id}) in ${region}; skipping create`
            );
            continue;
        }
        const created = await createVolume({
            name: volume.name,
            region,
            size_gigabytes: volume.size_gigabytes,
            description: volume.description,
            filesystem_type: volume.filesystem_type,
            filesystem_label: volume.filesystem_label,
            tags: volume.tags
        });
        result.volumes.push({ id: created.id, name: created.name, region: volumeRegionSlug(created) || region });
        setVolumeId(volumeIds, created.name, created.id);
    }

    for (const cluster of resources.kubernetes_clusters ?? []) {
        const region = cluster.region ?? config.region ?? "";
        if (!region) {
            throw new Error(`Kubernetes cluster "${cluster.name}" is missing region`);
        }
        let vpcUuid = cluster.vpc_uuid;
        if (cluster.vpc) {
            const resolved = vpcIds.get(cluster.vpc);
            if (!resolved) {
                throw new Error(
                    `Kubernetes cluster "${cluster.name}" references VPC "${cluster.vpc}" which was not created or adopted in this apply`
                );
            }
            vpcUuid = resolved;
        }
        const adopted = adoptKubernetesCluster(liveClusters, cluster.name);
        if (adopted) {
            result.kubernetes_clusters.push({
                id: adopted.id,
                name: adopted.name,
                status: adopted.status?.state
            });
            warnings.push(
                `Adopting existing Kubernetes cluster "${adopted.name}" (id ${adopted.id}); node pools were not reconciled`
            );
            continue;
        }
        const created = await createKubernetesCluster({
            name: cluster.name,
            region,
            version: cluster.version,
            vpc_uuid: vpcUuid,
            tags: cluster.tags,
            node_pools: cluster.node_pools
        });
        result.kubernetes_clusters.push({
            id: created.id,
            name: created.name,
            status: created.status?.state
        });
    }

    const envOverlay: Record<string, string> = {};
    const pendingDatabaseTrustedSources: Array<{
        id: string;
        name: string;
        sources: DatabaseTrustedSourceConfig[];
    }> = [];
    for (const database of resources.databases ?? []) {
        for (const source of database.trusted_sources ?? []) {
            const value = source.value.trim();
            if (source.type === "ip_addr" && (value === "0.0.0.0/0" || value === "::/0")) {
                throw new Error(
                    `Database "${database.name}" trusted source cannot be open to the world ("${value}")`
                );
            }
            if (
                source.type === "droplet" &&
                !/^\d+$/.test(value) &&
                !declaredDropletNames.has(value)
            ) {
                throw new Error(
                    `Database "${database.name}" trusted source references droplet "${value}" which is not declared in this config and is not a droplet id`
                );
            }
        }

        const vpcUuid =
            database.private_network_uuid ??
            database.vpc_uuid ??
            (database.vpc ? vpcIds.get(database.vpc) : undefined);
        let created = await createDatabase({
            name: database.name,
            engine: database.engine,
            version: database.version,
            region: database.region ?? config.region ?? "",
            size: database.size,
            num_nodes: database.num_nodes,
            tags: database.tags,
            private_network_uuid: vpcUuid,
            project_id: database.project_id
        });
        if (created.status !== "online" && database.wait !== false) {
            created = await waitForDatabase(created.id);
        }
        const preferPrivate = database.private !== false;
        Object.assign(
            envOverlay,
            connectionEnvOverlay(
                database.connection_env,
                created,
                preferPrivate,
                config.security?.secrets !== "external"
            )
        );
        const connection = pickDatabaseConnection(created, preferPrivate);
        result.databases.push({
            id: created.id,
            name: created.name,
            engine: created.engine,
            status: created.status,
            host: connection?.host
        });
        if (database.trusted_sources !== undefined) {
            pendingDatabaseTrustedSources.push({
                id: created.id,
                name: created.name,
                sources: database.trusted_sources
            });
        }
    }

    const stacks = declaredStacks(config);
    const stacksByDroplet = new Map(stacks.map((stack) => [stack.droplet, stack]));
    if (stacks.length !== stacksByDroplet.size) {
        throw new Error("Each stack must target a unique droplet");
    }

    for (const image of resources.images ?? []) {
        const region = image.region ?? config.region ?? "";
        if (!region) {
            throw new Error(`Image "${image.name}" is missing region`);
        }
        const existing = findUniqueByName("Image", image.name, liveImages);
        if (existing) {
            let current: ImageResource = existing;
            if (image.wait !== false && current.status?.toLowerCase() !== "available") {
                current = await waitForImage(current.id);
            }
            imageIds.set(current.name, current.id);
            result.images.push({ id: current.id, name: current.name, status: current.status });
            warnings.push(`Adopting existing image "${current.name}" (id ${current.id})`);
            continue;
        }
        let created = await createCustomImage({
            name: image.name,
            url: image.url,
            region,
            distribution: image.distribution,
            description: image.description,
            tags: image.tags
        });
        if (image.wait !== false) {
            created = await waitForImage(created.id);
        }
        imageIds.set(created.name, created.id);
        result.images.push({ id: created.id, name: created.name, status: created.status });
    }

    for (const entry of resources.droplets ?? []) {
        const grapeBlueprint = unwrapDropletEntry(entry);
        const { vpc, ...fields } = grapeBlueprint;
        const vpcUuid = fields.vpc_uuid ?? (vpc ? vpcIds.get(vpc) : undefined);
        const stack = stacksByDroplet.get(grapeBlueprint.name);
        let userData = fields.user_data;
        if (stack) {
            const resolved = resolveStack(stack, {
                baseDir,
                envOverlay,
                externalSecrets: config.security?.secrets === "external"
            });
            userData = mergeUserData(fields.user_data, generateStackUserData(resolved));
            result.stacks.push({
                name: resolved.name,
                droplet: resolved.droplet,
                workdir: resolved.workdir,
                files: resolved.files.map((file) => file.dest),
                steps: resolved.steps,
                user_data_generated: true
            });
        }
        const existing = adoptDroplet(liveDroplets, grapeBlueprint.name);
        if (existing) {
            result.droplets.push(existing);
            if (existing.id !== undefined) {
                dropletIds.set(existing.name, existing.id);
            }
            warnings.push(
                `Adopting existing droplet "${existing.name}" (id ${existing.id}); skipping create`
            );
            continue;
        }
        const blueprint: DropletBlueprint = {
            ...fields,
            image:
                typeof fields.image === "string"
                    ? imageIds.get(fields.image) ?? fields.image
                    : fields.image,
            region: fields.region ?? config.region ?? "",
            ssh_keys: fields.ssh_keys ?? (sshKeyIds.length ? sshKeyIds : undefined),
            vpc_uuid: vpcUuid,
            volumes: resolveDropletVolumes(fields.volumes, volumeIds, grapeBlueprint.name),
            user_data: userData
        };
        const created = await createDroplet(blueprint);
        result.droplets.push(created);
        if (created.id !== undefined) {
            dropletIds.set(created.name, created.id);
        }
    }

    for (const stack of stacks) {
        if (!result.stacks.some((applied) => applied.droplet === stack.droplet)) {
            throw new Error(
                `stack "${stack.name ?? stack.droplet}" targets droplet "${stack.droplet}" which is not declared in this config`
            );
        }
    }

    for (const pending of pendingDatabaseTrustedSources) {
        const desired = resolveDatabaseTrustedSources(pending.name, pending.sources, dropletIds);
        const current = await getDatabaseFirewall(pending.id);
        if (!databaseFirewallRulesEqual(current, desired)) {
            const updated = await updateDatabaseFirewall(pending.id, desired);
            warnings.push(
                `Updated database "${pending.name}" trusted sources (${updated.length} rule(s))`
            );
        }
    }

    for (const reserved of resources.reserved_ips ?? []) {
        const dropletId =
            reserved.droplet_id ?? (reserved.assign_to ? dropletIds.get(reserved.assign_to) : undefined);
        if (reserved.assign_to && dropletId === undefined) {
            throw new Error(
                `Reserved IP assigns to droplet "${reserved.assign_to}" which was not created or adopted in this apply`
            );
        }

        if (dropletId !== undefined && !readyDroplets.has(dropletId)) {
            await waitForDropletActive(dropletId);
            readyDroplets.add(dropletId);
        }

        let current: ReservedIp | undefined;
        if (reserved.ip) {
            current = findReservedIpByAddress(liveReservedIps, reserved.ip);
        } else if (dropletId !== undefined) {
            current = findReservedIpForDroplet(liveReservedIps, dropletId);
        }

        if (current && reserved.region) {
            const liveRegion = reservedIpRegionSlug(current);
            if (liveRegion && liveRegion !== reserved.region) {
                throw new Error(
                    `Reserved IP ${current.ip} is in region "${liveRegion}", not "${reserved.region}"`
                );
            }
        }

        if (!current) {
            if (dropletId === undefined) {
                throw new Error("A reserved IP without ip must assign_to a droplet or set droplet_id");
            }
            current = await createReservedIp({ droplet_id: dropletId });
            liveReservedIps.push(current);
            warnings.push(`Created reserved IP ${current.ip} for droplet ${dropletId}`);
        } else if (dropletId !== undefined && current.droplet?.id !== dropletId) {
            if (current.droplet?.id !== undefined) {
                throw new Error(
                    `Reserved IP ${current.ip} is assigned to droplet ${current.droplet.id}, not ${dropletId}`
                );
            }
            await assignReservedIp(current.ip, dropletId);
            current.droplet = { id: dropletId };
            warnings.push(`Assigned existing reserved IP ${current.ip} to droplet ${dropletId}`);
        } else if (current.droplet?.id !== undefined) {
            warnings.push(
                `Reserved IP ${current.ip} is already assigned to droplet ${current.droplet.id}`
            );
        }

        result.reserved_ips.push({
            ip: current.ip,
            region: reservedIpRegionSlug(current) || reserved.region || "",
            droplet_id: current.droplet?.id
        });
    }

    for (const firewall of resources.firewalls ?? []) {
        const droplet_ids: number[] = [...(firewall.droplet_ids ?? [])];
        for (const name of firewall.droplets ?? []) {
            const id = dropletIds.get(name);
            if (id === undefined) {
                throw new Error(
                    `Firewall "${firewall.name}" references droplet "${name}" which was not created or adopted in this apply`
                );
            }
            droplet_ids.push(id);
        }
        const desiredDropletIds = [...new Set(droplet_ids)];
        const explicitDroplets = firewall.droplet_ids !== undefined || firewall.droplets !== undefined;
        const explicitTags = firewall.tags !== undefined;
        const inboundConfigured = firewall.inbound_rules !== undefined || firewall.inbound !== undefined;
        const outboundConfigured = firewall.outbound_rules !== undefined || firewall.outbound !== undefined;
        const desiredInbound = inboundConfigured
            ? normalizeFirewallRules(firewall.inbound_rules ?? firewall.inbound) ?? []
            : undefined;
        const desiredOutbound = outboundConfigured
            ? normalizeFirewallRules(firewall.outbound_rules ?? firewall.outbound) ?? []
            : undefined;

        const existing = adoptFirewall(liveFirewalls, firewall.name);
        if (existing) {
            const nextDropletIds = explicitDroplets ? desiredDropletIds : (existing.droplet_ids ?? []);
            const nextTags = explicitTags ? (firewall.tags ?? []) : (existing.tags ?? []);
            const nextInbound = inboundConfigured ? desiredInbound ?? [] : (existing.inbound_rules ?? []);
            const nextOutbound = outboundConfigured ? desiredOutbound ?? [] : (existing.outbound_rules ?? []);
            const rulesChanged =
                !firewallRulesEqual(existing.inbound_rules, nextInbound) ||
                !firewallRulesEqual(existing.outbound_rules, nextOutbound);
            const attachmentsChanged =
                !sameNumberSet(existing.droplet_ids, nextDropletIds) ||
                !sameStringSet(existing.tags, nextTags);

            if (rulesChanged || attachmentsChanged) {
                const changes = [
                    ...(rulesChanged ? ["rules"] : []),
                    ...(attachmentsChanged ? ["attachments"] : [])
                ];
                const updated = await updateFirewall(existing.id, {
                    name: existing.name,
                    droplet_ids: nextDropletIds,
                    tags: nextTags,
                    inbound_rules: nextInbound,
                    outbound_rules: nextOutbound
                });
                result.firewalls.push({ id: updated.id, name: updated.name });
                warnings.push(
                    `Updated existing firewall "${existing.name}" (id ${existing.id}); ${changes.join(" and ")} differ`
                );
            } else {
                result.firewalls.push({ id: existing.id, name: existing.name });
                warnings.push(
                    `Adopting existing firewall "${existing.name}" (id ${existing.id}); skipping create`
                );
            }
            continue;
        }

        const payload: FireWall = {
            name: firewall.name,
            droplet_ids: desiredDropletIds,
            tags: firewall.tags,
            inbound_rules: desiredInbound,
            outbound_rules: desiredOutbound
        };
        const created = await createFireWall(payload);
        result.firewalls.push({ id: created.id, name: created.name });
    }

    const liveDomains: Domain[] = (resources.domains ?? []).length > 0 ? await listAllDomains() : [];
    for (const domain of resources.domains ?? []) {
        const existing = findUniqueByName("Domain", domain.name, liveDomains);
        if (existing) {
            warnings.push(`Adopting existing domain "${domain.name}"; creating only missing records`);
            if (domain.ip_address) {
                warnings.push(`Domain "${domain.name}" already exists; ip_address was not applied`);
            }
        } else {
            liveDomains.push(await createDomain({ name: domain.name, ip_address: domain.ip_address }));
        }

        let records = 0;
        if (domain.records?.length) {
            const existingRecords = await listAllDomainRecords(domain.name);
            // DigitalOcean creates an apex A record from `ip_address` on POST /domains.
            // Seed it so a list that has not caught up cannot create a duplicate.
            if (!existing && domain.ip_address) {
                existingRecords.push({ type: "A", name: "@", data: domain.ip_address });
            }

            const declared = new Set<string>();
            for (const record of domain.records) {
                const key = `${normalizeDnsRecordType(record.type)}|${normalizeDnsRecordName(record.name)}`;
                if (declared.has(key)) {
                    throw new Error(
                        `Domain "${domain.name}" declares multiple ${normalizeDnsRecordType(record.type)} records named "${record.name}"; apply manages one value per type and name`
                    );
                }
                declared.add(key);
            }

            for (const record of domain.records) {
                const type = normalizeDnsRecordType(record.type);
                const sameName = existingRecords.filter(
                    (live) =>
                        normalizeDnsRecordType(live.type) === type &&
                        normalizeDnsRecordName(live.name) === normalizeDnsRecordName(record.name)
                );

                if (sameName.length > 1) {
                    const ids = sameName
                        .map((live) => (live.id !== undefined ? String(live.id) : "(missing id)"))
                        .join(", ");
                    throw new Error(
                        `DNS record "${record.name}" (${type}) on "${domain.name}" is ambiguous: ${sameName.length} live records share type and name (ids: ${ids}); delete the duplicates or declare a single value`
                    );
                }

                if (sameName.length === 1) {
                    const match = sameName[0];
                    if (dnsRecordMatches(match, record)) {
                        records += 1;
                        continue;
                    }
                    if (match.id === undefined) {
                        throw new Error(
                            `DNS record "${record.name}" (${type}) on "${domain.name}" is missing an id and cannot be updated`
                        );
                    }
                    await updateDomainRecord(domain.name, match.id, {
                        type: match.type,
                        name: match.name,
                        data: record.data,
                        priority: match.priority,
                        port: match.port,
                        ttl: match.ttl,
                        weight: match.weight,
                        flags: match.flags,
                        tag: match.tag
                    });
                    match.data = record.data;
                    records += 1;
                    continue;
                }

                await createDomainRecord(domain.name, record);
                existingRecords.push(record);
                records += 1;
            }
        }
        result.domains.push({ name: domain.name, records });
    }

    for (const lb of resources.load_balancers ?? []) {
        const created = await createLoadBalancer({
            ...lb,
            region: lb.region ?? config.region
        });
        result.load_balancers.push({ id: created.id, name: created.name });
    }

    for (const policy of resources.alert_policies ?? []) {
        const created = await createAlertPolicy({
            alerts: policy.alerts ?? { email: [] },
            compare: policy.compare,
            description: policy.description,
            enabled: policy.enabled,
            entities: policy.entities,
            tags: policy.tags,
            type: policy.type,
            value: policy.value,
            window: policy.window
        });
        result.alert_policies.push({ uuid: created.uuid, description: created.description });
    }

    for (const app of resources.apps ?? []) {
        const created = await createApp({ spec: app.spec as AppSpec });
        result.apps.push({ id: created.id, name: created.spec.name });
    }

    const spaceRegions = new Map<string, string>();
    const spaceOptions = spacesCallOptions(config);
    type SpaceEntry = NonNullable<typeof resources.spaces>[number];
    const syncSpace = async (space: SpaceEntry, region: string): Promise<void> => {
        if (!space.sync) {
            return;
        }
        const synced = await syncSpaceDirectory(
            space.name,
            region,
            path.resolve(baseDir, space.sync.dir),
            {
                prefix: space.sync.prefix,
                delete: space.sync.delete,
                cache_control: space.sync.cache_control,
                ...spaceOptions
            }
        );
        result.space_syncs.push({ space: space.name, ...synced });
        warnings.push(
            `Synced Space "${space.name}": ${synced.uploaded} uploaded, ${synced.deleted} deleted`
        );
    };
    if ((resources.spaces ?? []).length > 0) {
        const listRegion = resources.spaces?.[0]?.region ?? config.region ?? "nyc3";
        const liveSpaces = await listSpaces(listRegion, spaceOptions);
        for (const space of resources.spaces ?? []) {
            const region = space.region ?? config.region ?? "";
            if (!region) {
                throw new Error(`Space "${space.name}" is missing region`);
            }
            spaceRegions.set(space.name, region);
            const existing = findUniqueByName("Space", space.name, liveSpaces);
            if (existing) {
                const origin = spaceOriginHostname(existing.name, region);
                if (space.acl) {
                    const liveAcl = await getSpaceAcl(space.name, region, spaceOptions);
                    if (liveAcl === space.acl) {
                        warnings.push(
                            `Adopting existing Space "${existing.name}"; ACL already ${space.acl}`
                        );
                    } else {
                        await putSpaceAcl(space.name, region, space.acl, spaceOptions);
                        warnings.push(
                            `Updated ACL for Space "${existing.name}" from ${liveAcl} to ${space.acl}`
                        );
                    }
                    result.spaces.push({
                        name: existing.name,
                        region,
                        origin,
                        acl: space.acl
                    });
                } else {
                    result.spaces.push({ name: existing.name, region, origin });
                    warnings.push(`Adopting existing Space "${existing.name}"; skipping create`);
                }
                await syncSpace(space, region);
                continue;
            }
            const created = await createSpace({ name: space.name, region, acl: space.acl }, spaceOptions);
            result.spaces.push({
                name: created.name,
                region: created.region,
                origin: created.origin,
                acl: created.acl
            });
            await syncSpace(space, region);
        }
    }

    const referencedCertificates = new Set(
        (resources.cdn ?? []).map((endpoint) => endpoint.certificate).filter((name): name is string => Boolean(name))
    );
    let liveCertificates: CertificateResource[] | undefined;
    const loadCertificates = async (): Promise<CertificateResource[]> => {
        if (!liveCertificates) {
            liveCertificates = await listCertificates();
        }
        return liveCertificates;
    };
    const certificateIds = new Map<string, string>();

    if ((resources.certificates ?? []).length > 0 || referencedCertificates.size > 0) {
        await loadCertificates();
    }

    for (const certificate of resources.certificates ?? []) {
        const adopted = findUniqueByName("Certificate", certificate.name, liveCertificates ?? []);
        let current: CertificateResource;
        if (adopted) {
            current = adopted;
            warnings.push(`Adopting existing certificate "${adopted.name}" (id ${adopted.id})`);
        } else {
            current = await createCertificate({
                name: certificate.name,
                type: certificate.type,
                dns_names: certificate.dns_names,
                private_key: certificateMaterial(
                    certificate.private_key,
                    certificate.private_key_env,
                    "private_key"
                ),
                leaf_certificate: certificateMaterial(
                    certificate.leaf_certificate,
                    certificate.leaf_certificate_env,
                    "leaf_certificate"
                ),
                certificate_chain: certificateMaterial(
                    certificate.certificate_chain,
                    certificate.certificate_chain_env,
                    "certificate_chain"
                )
            });
        }

        const referenced = referencedCertificates.has(certificate.name);
        if (referenced && current.state !== "verified" && certificate.wait !== false) {
            current = await waitForCertificate(current.id);
        } else if (referenced && current.state !== "verified" && certificate.wait === false) {
            warnings.push(
                `Certificate "${current.name}" is ${current.state ?? "not verified"}; CDN attach will use it because wait is false`
            );
        } else if (!referenced && current.state === "pending") {
            warnings.push(
                `Certificate "${current.name}" is pending Let's Encrypt issuance. Apply waits only when a resources.cdn entry references it.`
            );
        }

        certificateIds.set(current.name, current.id);
        result.certificates.push({
            id: current.id,
            name: current.name,
            type: current.type,
            state: current.state
        });
    }

    if ((resources.cdn ?? []).length > 0) {
        const liveCdn = await listCdnEndpoints();
        for (const endpoint of resources.cdn ?? []) {
            const origin = resolveCdnOrigin({
                origin: endpoint.origin,
                space: endpoint.space,
                region: endpoint.region,
                spaceRegion: endpoint.space ? spaceRegions.get(endpoint.space) : undefined,
                fallbackRegion: config.region
            });
            let certificateId =
                endpoint.certificate_id ??
                (endpoint.certificate ? certificateIds.get(endpoint.certificate) : undefined);
            if (endpoint.certificate && !certificateId) {
                const match = findUniqueByName("Certificate", endpoint.certificate, await loadCertificates());
                if (!match) {
                    throw new Error(
                        `CDN endpoint references certificate "${endpoint.certificate}" which was not created in this apply and was not found on the account`
                    );
                }
                certificateId = match.id;
                if (match.state !== "verified") {
                    const ready = await waitForCertificate(match.id);
                    certificateId = ready.id;
                }
            }

            const existing = adoptCdnByOrigin(liveCdn, origin);
            if (existing) {
                const update: CdnUpdate = {};
                if (endpoint.ttl !== undefined && existing.ttl !== endpoint.ttl) {
                    update.ttl = endpoint.ttl;
                }
                if (
                    endpoint.custom_domain !== undefined &&
                    existing.custom_domain !== endpoint.custom_domain
                ) {
                    update.custom_domain = endpoint.custom_domain;
                }
                if (certificateId !== undefined && existing.certificate_id !== certificateId) {
                    update.certificate_id = certificateId;
                }
                let applied: CdnEndpoint;
                if (Object.keys(update).length > 0) {
                    applied = await updateCdnEndpoint(existing.id, update);
                    result.cdn.push(toAppliedCdn(applied));
                    warnings.push(
                        `Updated existing CDN endpoint for origin "${origin}" (id ${existing.id})`
                    );
                } else {
                    applied = existing;
                    result.cdn.push(toAppliedCdn(applied));
                    warnings.push(
                        `Adopting existing CDN endpoint for origin "${origin}" (id ${existing.id})`
                    );
                }
                if (endpoint.wait) {
                    await waitForCdnEdge(applied.endpoint);
                }
                continue;
            }

            const created = await createCdnEndpoint({
                origin,
                ttl: endpoint.ttl,
                certificate_id: certificateId,
                custom_domain: endpoint.custom_domain
            });
            result.cdn.push(toAppliedCdn(created));
            if (endpoint.wait) {
                await waitForCdnEdge(created.endpoint);
            }
        }
    }

    return result;
}

function toAppliedCdn(endpoint: CdnEndpoint): AppliedCdn {
    return {
        id: endpoint.id,
        origin: endpoint.origin,
        endpoint: endpoint.endpoint,
        custom_domain: endpoint.custom_domain
    };
}
