import { type AppResource } from "../providers/digitalocean/apps/apps.js";
import { type CertificateResource } from "../providers/digitalocean/certificates/certificates.js";
import { type CdnEndpoint } from "../providers/digitalocean/cdn/cdn.js";
import { type DatabaseResource } from "../providers/digitalocean/databases/databases.js";
import { type DropletResource } from "../providers/digitalocean/droplet/droplet.js";
import { type FireWallResponse } from "../providers/digitalocean/firewall/firewall.js";
import { type ImageResource } from "../providers/digitalocean/images/images.js";
import { type KubernetesCluster } from "../providers/digitalocean/kubernetes/kubernetes.js";
import { type AlertPolicy } from "../providers/digitalocean/monitoring/monitoring.js";
import { type Domain, type DomainRecord } from "../providers/digitalocean/networking/domains.js";
import { type LoadBalancerResource } from "../providers/digitalocean/networking/load-balancer.js";
import { type Project } from "../providers/digitalocean/projects/projects.js";
import { type ReservedIp } from "../providers/digitalocean/reserved-ips/reserved-ips.js";
import { type SpaceAcl, type SpaceBucket } from "../providers/digitalocean/spaces/spaces.js";
import { type SSHKeyResource } from "../providers/digitalocean/ssh/ssh.js";
import { type Tag } from "../providers/digitalocean/tags/tags.js";
import { type Volume } from "../providers/digitalocean/volumes/volumes.js";
import { type VPCResponse } from "../providers/digitalocean/vpc/vpc.js";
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
/**
 * Pure comparison of a config to live inventory. No DigitalOcean calls.
 * Only identity and the fields apply actually reconciles are compared;
 * other adopted resources report `adopt`, not `unchanged`.
 */
export declare function compareGrapeConfig(config: GrapeConfig, inventory: DiffInventory): GrapeDiff;
/** Fetch only the live lists the declared resources need, plus per-domain records and ACLs. */
export declare function fetchDiffInventory(config: GrapeConfig): Promise<DiffInventory>;
export declare function diffGrapeConfig(config: GrapeConfig): Promise<GrapeDiff>;
