import type { CdnEndpoint } from "../providers/digitalocean/cdn/cdn.js";
import type { DropletResource } from "../providers/digitalocean/droplet/droplet.js";
import type { FireWallResponse } from "../providers/digitalocean/firewall/firewall.js";
import type { KubernetesCluster } from "../providers/digitalocean/kubernetes/kubernetes.js";
import type { AlertPolicy } from "../providers/digitalocean/monitoring/monitoring.js";
import type { Project } from "../providers/digitalocean/projects/projects.js";
import type { SSHKeyResource } from "../providers/digitalocean/ssh/ssh.js";
import { type Volume } from "../providers/digitalocean/volumes/volumes.js";
import type { VPCResponse } from "../providers/digitalocean/vpc/vpc.js";
export interface NamedResource {
    name?: string;
    id?: string | number;
}
export declare function sshKeyMatchesPublicKey(accountKey: SSHKeyResource, publicKey: string): boolean;
export declare function formatAmbiguousError(kind: string, name: string, matches: NamedResource[]): string;
export declare function findUniqueByName<T extends NamedResource>(kind: string, name: string, items: T[]): T | undefined;
/**
 * Reject a declared resource whose name already exists. Used for resource
 * types apply can only create (databases, apps, load balancers, alert
 * policies) so a second apply fails before DigitalOcean creates a duplicate.
 */
export declare function assertNoDuplicateByName(kind: string, name: string, items: NamedResource[]): void;
/**
 * Alert policies have no name. `description` plus `type` is the closest stable
 * identity, so refuse when both match an existing policy.
 */
export declare function assertNoDuplicateAlertPolicy(policies: AlertPolicy[], description: string, type: string): void;
/**
 * Adopt an account SSH key. When `publicKey` is provided (local private key reused),
 * prefer a unique fingerprint match over the blueprint name.
 */
export declare function adoptSSHKey(keys: SSHKeyResource[], name: string, publicKey?: string): SSHKeyResource | undefined;
export declare function adoptVPC(vpcs: VPCResponse[], name: string, region: string): VPCResponse | undefined;
export declare function adoptDroplet(droplets: DropletResource[], name: string): DropletResource | undefined;
export declare function adoptFirewall(firewalls: FireWallResponse[], name: string): FireWallResponse | undefined;
export declare function adoptCdnByOrigin(endpoints: CdnEndpoint[], origin: string): CdnEndpoint | undefined;
export declare function adoptProject(projects: Project[], name: string): Project | undefined;
export declare function adoptVolume(volumes: Volume[], name: string, region: string): Volume | undefined;
export declare function adoptKubernetesCluster(clusters: KubernetesCluster[], name: string): KubernetesCluster | undefined;
