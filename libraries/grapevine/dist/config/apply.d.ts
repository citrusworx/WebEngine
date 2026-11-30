import { type DropletResource } from "../providers/digitalocean/droplet/droplet.js";
import { type SSHKeyResource } from "../providers/digitalocean/ssh/ssh.js";
import { type VPCResponse } from "../providers/digitalocean/vpc/vpc.js";
import type { DropletBlueprintConfig, GrapeConfig, GrapeDropletEntry, GrapeResources } from "./schema.js";
import { type GrapeRunOptions } from "./source.js";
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
    firewalls: Array<{
        id: string;
        name: string;
    }>;
    domains: Array<{
        name: string;
        records: number;
    }>;
    load_balancers: Array<{
        id: string;
        name?: string;
    }>;
    alert_policies: Array<{
        uuid: string;
        description: string;
    }>;
    apps: Array<{
        id: string;
        name: string;
    }>;
    spaces: AppliedSpace[];
    space_syncs: AppliedSpaceSync[];
    certificates: AppliedCertificate[];
    cdn: AppliedCdn[];
    projects: Array<{
        id: string;
        name: string;
    }>;
    volumes: Array<{
        id: string;
        name: string;
        region: string;
    }>;
    kubernetes_clusters: Array<{
        id: string;
        name: string;
        status?: string;
    }>;
    reserved_ips: AppliedReservedIp[];
    stacks: AppliedStack[];
    /** Absolute paths of private keys written during this apply (generate: true). */
    private_key_paths: string[];
    warnings: string[];
}
export declare function unwrapDropletEntry(entry: GrapeDropletEntry): DropletBlueprintConfig;
export declare function normalizeResources(config: GrapeConfig): GrapeResources;
export declare function applyGrapeConfig(config: GrapeConfig, options?: GrapeRunOptions): Promise<ApplyResult>;
