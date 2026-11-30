import type { FirewallRule, FirewallRuleSources } from "../providers/digitalocean/firewall/firewall.js";
import { normalizeResources, unwrapDropletEntry } from "./apply.js";
import { expandFirewallPorts, normalizeFirewallRules } from "./firewall-rules.js";
import type { GrapeConfig, GrapeResources } from "./schema.js";
import { looksLikeSecretKey, looksLikeSecretValue } from "./secret-patterns.js";
import { servicesNeedsLegacyWarning } from "./stack.js";

export type AuditSeverity = "error" | "warning" | "info";

export interface AuditFinding {
    code: string;
    severity: AuditSeverity;
    message: string;
    resource?: string;
}

export interface AuditReport {
    provider: "digitalocean";
    region?: string;
    findings: AuditFinding[];
    counts: Record<AuditSeverity, number>;
    /** False when at least one error was found. Strict mode also fails warnings. */
    passed: boolean;
}

const WORLD_ADDRESSES = new Set(["0.0.0.0/0", "::/0"]);
const SENSITIVE_TCP_PORTS = new Map<number, string>([
    [22, "SSH"],
    [2375, "Docker"],
    [2376, "Docker TLS"],
    [3306, "MySQL"],
    [5432, "PostgreSQL"],
    [6379, "Redis"],
    [6443, "Kubernetes API"],
    [9200, "Elasticsearch"],
    [27017, "MongoDB"]
]);


function hasAnySource(value?: FirewallRuleSources): boolean {
    if (!value) {
        return false;
    }
    return Boolean(
        value.addresses?.length ||
            value.tags?.length ||
            value.droplet_ids?.length ||
            value.load_balancer_uids?.length ||
            value.kubernetes_ids?.length
    );
}

function isWorldSource(value?: FirewallRuleSources): boolean {
    if (!hasAnySource(value)) {
        return true;
    }
    return (value?.addresses ?? []).some((address) => WORLD_ADDRESSES.has(address.trim()));
}

function portMatches(token: string, target: number): boolean {
    const trimmed = token.trim();
    const range = trimmed.match(/^(\d+)-(\d+)$/);
    if (range) {
        const start = Number(range[1]);
        const end = Number(range[2]);
        return target >= start && target <= end;
    }
    return Number(trimmed) === target;
}

function includesTcpPort(rule: FirewallRule, port: number): boolean {
    if (rule.protocol.trim().toLowerCase() !== "tcp") {
        return false;
    }
    const tokens = expandFirewallPorts("tcp", rule.ports);
    if (!tokens) {
        return true;
    }
    return tokens.some((token) => portMatches(token, port));
}

function includesAllPorts(rule: FirewallRule): boolean {
    const protocol = rule.protocol.trim().toLowerCase();
    if (protocol !== "tcp" && protocol !== "udp") {
        return false;
    }
    const tokens = expandFirewallPorts(protocol, rule.ports);
    if (!tokens) {
        return true;
    }
    return tokens.some((token) => token === "1-65535");
}

function opensPublicHttp(inbound: FirewallRule[]): boolean {
    return inbound.some(
        (rule) => isWorldSource(rule.sources) && (includesTcpPort(rule, 80) || includesTcpPort(rule, 443))
    );
}

function coversDroplet(
    firewall: NonNullable<GrapeResources["firewalls"]>[number],
    dropletName: string,
    tags: string[]
): boolean {
    if ((firewall.droplets ?? []).includes(dropletName)) {
        return true;
    }
    return (firewall.tags ?? []).some((tag) => tags.includes(tag));
}

export function auditGrapeConfig(config: GrapeConfig): AuditReport {
    const resources = normalizeResources(config);
    const findings: AuditFinding[] = [];

    function add(severity: AuditSeverity, code: string, message: string, resource?: string): void {
        findings.push({ severity, code, message, ...(resource ? { resource } : {}) });
    }

    const droplets = (resources.droplets ?? []).map(unwrapDropletEntry);
    const dropletNames = new Set(droplets.map((droplet) => droplet.name));
    const firewalls = resources.firewalls ?? [];
    const vpcNames = new Set((resources.vpcs ?? []).map((vpc) => vpc.name));
    const stacks = config.stack ? (Array.isArray(config.stack) ? config.stack : [config.stack]) : [];
    const stackDropletNames = new Set(stacks.map((stack) => stack.droplet));
    const stackCoversDroplet = droplets.some((droplet) => stackDropletNames.has(droplet.name));
    const hasManagedTls = Boolean(resources.certificates?.length || resources.cdn?.length);
    const externalSecrets = config.security?.secrets === "external";

    if (droplets.length > 0 && (resources.ssh_keys ?? []).length === 0) {
        add(
            "error",
            "droplet-without-ssh-key",
            "No SSH key is declared. DigitalOcean may provision a root password instead of key-only access.",
            "droplets"
        );
    }

    for (const droplet of droplets) {
        if (droplet.ssh_keys !== undefined && droplet.ssh_keys.length === 0) {
            add(
                "error",
                "droplet-without-ssh-key",
                `Droplet "${droplet.name}" explicitly disables all SSH keys.`,
                droplet.name
            );
        }
        if (!droplet.vpc && !droplet.vpc_uuid) {
            add("warning", "droplet-without-vpc", `Droplet "${droplet.name}" does not declare a VPC.`, droplet.name);
        }
        if (droplet.vpc && !vpcNames.has(droplet.vpc)) {
            add(
                "error",
                "droplet-unknown-vpc",
                `Droplet "${droplet.name}" references VPC "${droplet.vpc}" which is not declared in this config.`,
                droplet.name
            );
        }
        if (droplet.user_data && looksLikeSecretValue(droplet.user_data)) {
            add(
                externalSecrets ? "error" : "warning",
                externalSecrets ? "secret-in-user-data" : "user-data-secret",
                `Droplet "${droplet.name}" user_data appears to contain a secret assignment; cloud-init metadata is readable by the droplet.`,
                droplet.name
            );
        }
    }

    for (const firewall of firewalls) {
        for (const name of firewall.droplets ?? []) {
            if (!dropletNames.has(name)) {
                add(
                    "error",
                    "firewall-unknown-droplet",
                    `Firewall "${firewall.name}" references droplet "${name}" which is not declared in this config.`,
                    firewall.name
                );
            }
        }

        const hasNames = (firewall.droplets ?? []).length > 0;
        const hasIds = (firewall.droplet_ids ?? []).length > 0;
        const hasTags = (firewall.tags ?? []).length > 0;
        if (!hasNames && !hasIds && !hasTags) {
            add(
                "warning",
                "firewall-unattached",
                `Firewall "${firewall.name}" has no droplet, tag, or droplet-id attachment.`,
                firewall.name
            );
        }

        const inbound = normalizeFirewallRules(firewall.inbound_rules ?? firewall.inbound) ?? [];
        const outbound = normalizeFirewallRules(firewall.outbound_rules ?? firewall.outbound) ?? [];

        if (outbound.length === 0) {
            add(
                "warning",
                "firewall-outbound-default-allow",
                `Firewall "${firewall.name}" has no outbound rules; DigitalOcean allows all outbound traffic by default.`,
                firewall.name
            );
        }
        if (inbound.length === 0) {
            add(
                "info",
                "firewall-no-inbound-rules",
                `Firewall "${firewall.name}" has no inbound rules; all inbound traffic is denied.`,
                firewall.name
            );
        }

        for (const rule of inbound) {
            if (!hasAnySource(rule.sources)) {
                add(
                    "warning",
                    "firewall-rule-no-sources",
                    `Firewall "${firewall.name}" has an inbound ${rule.protocol.toUpperCase()} rule with no sources.`,
                    firewall.name
                );
            }
            if (!isWorldSource(rule.sources)) {
                continue;
            }
            if (includesAllPorts(rule)) {
                add(
                    "error",
                    "firewall-world-all-ports",
                    `Firewall "${firewall.name}" allows ${rule.protocol.toUpperCase()} on all ports from the world.`,
                    firewall.name
                );
                continue;
            }
            for (const [port, service] of SENSITIVE_TCP_PORTS) {
                if (includesTcpPort(rule, port)) {
                    add(
                        "error",
                        port === 22 ? "ssh-open-to-world" : "sensitive-port-open-to-world",
                        `Firewall "${firewall.name}" allows TCP ${port} (${service}) from the world.`,
                        firewall.name
                    );
                }
            }
        }

        for (const rule of outbound) {
            if (!hasAnySource(rule.destinations)) {
                add(
                    "warning",
                    "firewall-outbound-no-destination",
                    `Firewall "${firewall.name}" has an outbound ${rule.protocol.toUpperCase()} rule with no destinations.`,
                    firewall.name
                );
            }
        }

        if (opensPublicHttp(inbound)) {
            const tls = config.security?.tls;
            if (tls === "none") {
                add(
                    "error",
                    "tls-explicitly-disabled",
                    `Firewall "${firewall.name}" exposes HTTP(S) publicly while security.tls is "none".`,
                    firewall.name
                );
            } else if (tls === "app-managed") {
                if (!stackCoversDroplet) {
                    add(
                        "error",
                        "tls-app-managed-without-stack",
                        `security.tls is "app-managed" but no stack targets a declared droplet.`,
                        firewall.name
                    );
                } else {
                    add(
                        "info",
                        "tls-app-managed-unverified",
                        `Firewall "${firewall.name}" exposes HTTP(S) publicly; security.tls is "app-managed". Verify the stack terminates HTTPS.`,
                        firewall.name
                    );
                }
            } else if (tls === "managed") {
                if (!hasManagedTls) {
                    add(
                        "error",
                        "tls-managed-without-resource",
                        `security.tls is "managed" but no resources.certificates or resources.cdn entry is declared.`,
                        firewall.name
                    );
                }
            } else if (!hasManagedTls) {
                add(
                    "warning",
                    "http-without-managed-tls",
                    `Firewall "${firewall.name}" exposes HTTP(S) publicly but no resources.certificates or resources.cdn entry is declared. Confirm app-level TLS.`,
                    firewall.name
                );
            }
        }
    }

    for (const droplet of droplets) {
        const covered = firewalls.some((firewall) =>
            coversDroplet(firewall, droplet.name, droplet.tags ?? [])
        );
        if (!covered) {
            const unverifiable = firewalls.some((firewall) => (firewall.droplet_ids ?? []).length > 0);
            if (unverifiable) {
                add(
                    "info",
                    "firewall-coverage-unverifiable",
                    `Droplet "${droplet.name}" has no name/tag firewall coverage; a firewall with droplet_ids cannot be verified offline.`,
                    droplet.name
                );
            } else {
                add(
                    "error",
                    "droplet-without-firewall",
                    `Droplet "${droplet.name}" has no declared firewall coverage.`,
                    droplet.name
                );
            }
        }
    }

    for (const database of resources.databases ?? []) {
        const hasPrivate =
            Boolean(database.vpc) ||
            Boolean(database.vpc_uuid) ||
            Boolean(database.private_network_uuid);
        if (!hasPrivate) {
            add(
                "error",
                "database-public",
                `Managed database "${database.name}" does not declare a VPC or private network.`,
                database.name
            );
        }
        if (database.vpc && !vpcNames.has(database.vpc)) {
            add(
                "error",
                "database-unknown-vpc",
                `Managed database "${database.name}" references VPC "${database.vpc}" which is not declared in this config.`,
                database.name
            );
        }
        if (database.private === false) {
            add(
                "warning",
                "database-public-connection",
                `Managed database "${database.name}" prefers the public connection (private: false).`,
                database.name
            );
        }
        for (const source of database.trusted_sources ?? []) {
            const value = source.value.trim();
            if (source.type === "ip_addr" && (value === "0.0.0.0/0" || value === "::/0")) {
                add(
                    "error",
                    "database-world-open",
                    `Managed database "${database.name}" trusts the whole internet ("${value}").`,
                    database.name
                );
            }
            if (
                source.type === "droplet" &&
                !/^\d+$/.test(value) &&
                !dropletNames.has(value)
            ) {
                add(
                    "error",
                    "database-unknown-droplet-trusted-source",
                    `Managed database "${database.name}" trusts droplet "${value}" which is not declared in this config and is not a droplet id.`,
                    database.name
                );
            }
        }

        if (hasPrivate && database.trusted_sources === undefined) {
            add(
                "info",
                "database-trusted-sources-unmanaged",
                `Managed database "${database.name}" uses a VPC but declares no trusted_sources; its database firewall is unmanaged.`,
                database.name
            );
        }
        if (database.trusted_sources !== undefined && database.trusted_sources.length === 0) {
            add(
                "warning",
                "database-trusted-sources-empty",
                `Managed database "${database.name}" declares an empty trusted_sources list.`,
                database.name
            );
        }
    }

    if (
        stacks.length > 0 &&
        (resources.databases ?? []).some((database) => database.connection_env)
    ) {
        if (externalSecrets) {
            add(
                "info",
                "database-connection-env-external",
                "database.connection_env secret fields (password/uri) must be supplied by stack.secrets.script; non-secret host/port/user/database values remain in .env.",
                "databases"
            );
        } else {
            add(
                "warning",
                "database-connection-env-in-user-data",
                "database.connection_env values are written into droplet user_data/cloud-init for stack targets; cloud-init metadata is readable by the droplet.",
                "databases"
            );
        }
    }

    for (const stack of stacks) {
        const secretKeys = Object.entries(stack.env?.keys ?? {})
            .filter(([key, value]) => looksLikeSecretKey(key) && value.trim().length > 0)
            .map(([key]) => key);
        if (externalSecrets) {
            if (!stack.secrets) {
                add(
                    "error",
                    "external-secrets-without-script",
                    `Stack "${stack.name ?? stack.droplet}" requires stack.secrets.script when security.secrets is external.`,
                    stack.name ?? stack.droplet
                );
            }
            if (stack.env?.file) {
                add(
                    "error",
                    "external-secrets-env-file",
                    `Stack "${stack.name ?? stack.droplet}" uses stack.env.file with external secrets; keep non-secret values in env.keys and fetch secrets in stack.secrets.script.`,
                    stack.name ?? stack.droplet
                );
            }
            if (secretKeys.length > 0) {
                add(
                    "error",
                    "secret-in-user-data",
                    `Stack "${stack.name ?? stack.droplet}" includes secret-like env keys in user_data: ${secretKeys.join(", ")}.`,
                    stack.name ?? stack.droplet
                );
            }
        } else if (secretKeys.length > 0) {
            add(
                "warning",
                "stack-env-secret",
                `Stack "${stack.name ?? stack.droplet}" includes secret-like env keys: ${secretKeys.join(", ")}.`,
                stack.name ?? stack.droplet
            );
        }
    }

    for (const certificate of resources.certificates ?? []) {
        if (certificate.private_key) {
            add(
                "warning",
                "certificate-inline-private-key",
                `Certificate "${certificate.name}" contains an inline private_key; prefer private_key_env so the secret stays out of config files.`,
                certificate.name
            );
        }
    }

    if (config.networking?.ssl) {
        add(
            "warning",
            "deprecated-networking-ssl",
            "networking.ssl is deprecated and is not applied. Declare resources.certificates instead.",
            "networking.ssl"
        );
    }
    if (config.networking?.cdn) {
        add(
            "warning",
            "deprecated-networking-cdn",
            "networking.cdn is deprecated and is not applied. Declare resources.cdn instead.",
            "networking.cdn"
        );
    }
    if (servicesNeedsLegacyWarning(config)) {
        add(
            "info",
            "services-not-applied",
            "services is accepted for validation but is not applied. Declare a top-level stack instead.",
            "services"
        );
    }

    const counts: Record<AuditSeverity, number> = {
        error: findings.filter((finding) => finding.severity === "error").length,
        warning: findings.filter((finding) => finding.severity === "warning").length,
        info: findings.filter((finding) => finding.severity === "info").length
    };

    return {
        provider: config.provider,
        region: config.region,
        findings,
        counts,
        passed: counts.error === 0
    };
}
