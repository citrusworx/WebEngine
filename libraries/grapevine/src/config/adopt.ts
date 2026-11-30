import sshpk from "sshpk";
import type { CdnEndpoint } from "../providers/digitalocean/cdn/cdn.js";
import type { DropletResource } from "../providers/digitalocean/droplet/droplet.js";
import type { FireWallResponse } from "../providers/digitalocean/firewall/firewall.js";
import type { KubernetesCluster } from "../providers/digitalocean/kubernetes/kubernetes.js";
import type { AlertPolicy } from "../providers/digitalocean/monitoring/monitoring.js";
import type { Project } from "../providers/digitalocean/projects/projects.js";
import type { SSHKeyResource } from "../providers/digitalocean/ssh/ssh.js";
import { volumeRegionSlug, type Volume } from "../providers/digitalocean/volumes/volumes.js";
import type { VPCResponse } from "../providers/digitalocean/vpc/vpc.js";

export interface NamedResource {
    name?: string;
    id?: string | number;
}

function normalizeFingerprint(value: string): string {
    return value.toLowerCase().replace(/^(md5:|sha256:)/, "").replace(/[^a-z0-9+/]/g, "");
}

function publicKeyFingerprints(publicKey: string): { md5: string; sha256: string } {
    const key = sshpk.parseKey(publicKey, "auto");
    return {
        md5: key.fingerprint("md5").toString(),
        sha256: key.fingerprint("sha256").toString()
    };
}

export function sshKeyMatchesPublicKey(accountKey: SSHKeyResource, publicKey: string): boolean {
    const derived = publicKeyFingerprints(publicKey);
    const candidates = [accountKey.fingerprint, accountKey.public_key].filter(
        (value): value is string => Boolean(value)
    );
    for (const candidate of candidates) {
        const normalized = normalizeFingerprint(candidate);
        if (
            normalized &&
            (normalized === normalizeFingerprint(derived.md5) ||
                normalized === normalizeFingerprint(derived.sha256))
        ) {
            return true;
        }
        try {
            const parsed = publicKeyFingerprints(candidate);
            if (
                normalizeFingerprint(parsed.md5) === normalizeFingerprint(derived.md5) ||
                normalizeFingerprint(parsed.sha256) === normalizeFingerprint(derived.sha256)
            ) {
                return true;
            }
        } catch {
            // candidate was a fingerprint string, not a public key
        }
    }
    return false;
}

export function formatAmbiguousError(kind: string, name: string, matches: NamedResource[]): string {
    const ids = matches.map((match) => (match.id !== undefined ? String(match.id) : "(missing id)")).join(", ");
    return `${kind} "${name}" is ambiguous: ${matches.length} live resources named "${name}" (ids: ${ids})`;
}

export function findUniqueByName<T extends NamedResource>(
    kind: string,
    name: string,
    items: T[]
): T | undefined {
    const matches = items.filter((item) => item.name === name);
    if (matches.length === 0) {
        return undefined;
    }
    if (matches.length > 1) {
        throw new Error(formatAmbiguousError(kind, name, matches));
    }
    return matches[0];
}

function createOnlyDuplicateError(kind: string, identity: string, id?: string | number): Error {
    const idSuffix = id === undefined ? "" : ` (id ${String(id)})`;
    return new Error(
        `${kind} "${identity}" already exists${idSuffix}. ` +
            `grape apply is create-only for ${kind.toLowerCase()}: it will not update or adopt an existing one. ` +
            `Destroy it or rename the declared ${kind.toLowerCase()} before applying.`
    );
}

/**
 * Reject a declared resource whose name already exists. Used for resource
 * types apply can only create (databases, apps, load balancers, alert
 * policies) so a second apply fails before DigitalOcean creates a duplicate.
 */
export function assertNoDuplicateByName(
    kind: string,
    name: string,
    items: NamedResource[]
): void {
    const match = findUniqueByName(kind, name, items);
    if (match) {
        throw createOnlyDuplicateError(kind, name, match.id);
    }
}

/**
 * Alert policies have no name. `description` plus `type` is the closest stable
 * identity, so refuse when both match an existing policy.
 */
export function assertNoDuplicateAlertPolicy(
    policies: AlertPolicy[],
    description: string,
    type: string
): void {
    const match = policies.find(
        (policy) => policy.description === description && policy.type === type
    );
    if (match) {
        throw createOnlyDuplicateError("Alert policy", `${description} (${type})`, match.uuid);
    }
}

/**
 * Adopt an account SSH key. When `publicKey` is provided (local private key reused),
 * prefer a unique fingerprint match over the blueprint name.
 */
export function adoptSSHKey(
    keys: SSHKeyResource[],
    name: string,
    publicKey?: string
): SSHKeyResource | undefined {
    if (publicKey) {
        const fingerprintMatches = keys.filter((key) => sshKeyMatchesPublicKey(key, publicKey));
        if (fingerprintMatches.length > 1) {
            throw new Error(formatAmbiguousError("SSH key", name, fingerprintMatches));
        }
        if (fingerprintMatches.length === 1) {
            return fingerprintMatches[0];
        }
    }
    return findUniqueByName("SSH key", name, keys);
}

export function adoptVPC(vpcs: VPCResponse[], name: string, region: string): VPCResponse | undefined {
    const named = vpcs.filter((vpc) => vpc.name === name);
    if (named.length === 0) {
        return undefined;
    }
    if (named.length > 1) {
        throw new Error(formatAmbiguousError("VPC", name, named));
    }
    const match = named[0];
    if (match.region !== region) {
        throw new Error(
            `VPC "${name}" exists in region "${match.region}" (id ${match.id}), not "${region}"`
        );
    }
    return match;
}

export function adoptDroplet(droplets: DropletResource[], name: string): DropletResource | undefined {
    return findUniqueByName("Droplet", name, droplets);
}

export function adoptFirewall(firewalls: FireWallResponse[], name: string): FireWallResponse | undefined {
    return findUniqueByName("Firewall", name, firewalls);
}

export function adoptCdnByOrigin(endpoints: CdnEndpoint[], origin: string): CdnEndpoint | undefined {
    const matches = endpoints.filter((endpoint) => endpoint.origin === origin);
    if (matches.length === 0) {
        return undefined;
    }
    if (matches.length > 1) {
        throw new Error(
            formatAmbiguousError(
                "CDN endpoint",
                origin,
                matches.map((endpoint) => ({ id: endpoint.id, name: endpoint.origin }))
            )
        );
    }
    return matches[0];
}

export function adoptProject(projects: Project[], name: string): Project | undefined {
    return findUniqueByName("project", name, projects);
}

export function adoptVolume(volumes: Volume[], name: string, region: string): Volume | undefined {
    const inRegion = volumes.filter((volume) => volumeRegionSlug(volume) === region);
    return findUniqueByName("volume", name, inRegion);
}

export function adoptKubernetesCluster(
    clusters: KubernetesCluster[],
    name: string
): KubernetesCluster | undefined {
    return findUniqueByName("kubernetes cluster", name, clusters);
}
