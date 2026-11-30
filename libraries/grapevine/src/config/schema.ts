import { z } from "zod";

const tokenEnv = z.string().min(1).default("DO_TOKEN");

export const credentialsSchema = z.object({
    source: z.literal("env").default("env"),
    env: tokenEnv,
    /** Env var holding a Spaces access key. Defaults to DO_SPACES_ACCESS_KEY_ID at apply time. */
    spaces_access_key_env: z.string().min(1).optional(),
    /** Env var holding a Spaces secret key. Defaults to DO_SPACES_SECRET_ACCESS_KEY at apply time. */
    spaces_secret_key_env: z.string().min(1).optional()
});

export const dropletBlueprintSchema = z.object({
    name: z.string().min(1),
    region: z.string().min(1).optional(),
    size: z.string().min(1),
    image: z.union([z.string().min(1), z.number()]),
    ssh_keys: z.array(z.union([z.string(), z.number()])).optional(),
    backups: z.boolean().optional(),
    backup_policy: z
        .object({
            name: z.string().optional(),
            plan: z.string().optional(),
            weekday: z.string().optional(),
            hour: z.number().optional()
        })
        .optional(),
    ipv6: z.boolean().optional(),
    monitoring: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
    user_data: z.string().optional(),
    volumes: z.array(z.string()).optional(),
    vpc_uuid: z.string().optional(),
    vpc: z.string().optional(),
    with_droplet_agent: z.boolean().optional()
});

export const dropletBlueprintDocumentSchema = z.object({
    grapevine: z.string().optional(),
    provider: z.string().optional(),
    blueprint: z.object({
        name: z.string().optional(),
        droplet: dropletBlueprintSchema
    })
});

export const dropletEntrySchema = z.union([dropletBlueprintSchema, dropletBlueprintDocumentSchema]);

export const vpcBlueprintSchema = z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    region: z.string().min(1).optional(),
    ip_range: z.string().optional()
});

export const vpcResourceSchema = vpcBlueprintSchema;

const firewallSourceSchema = z.union([
    z.array(z.string()),
    z.object({
        addresses: z.array(z.string()).optional(),
        droplet_ids: z.array(z.number()).optional(),
        load_balancer_uids: z.array(z.string()).optional(),
        kubernetes_ids: z.array(z.string()).optional(),
        tags: z.array(z.string()).optional()
    })
]);

export const firewallRuleSchema = z.object({
    protocol: z.string().min(1),
    /** DigitalOcean forms (`22`, `8000-9000`) plus convenience `all`/`*` and comma lists; apply expands them. */
    ports: z.union([z.string(), z.number()]).optional(),
    sources: firewallSourceSchema.optional(),
    destinations: firewallSourceSchema.optional()
});

export const firewallBlueprintSchema = z.object({
    name: z.string().min(1),
    droplet_ids: z.array(z.number()).optional(),
    droplets: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    inbound_rules: z.array(firewallRuleSchema).optional(),
    outbound_rules: z.array(firewallRuleSchema).optional(),
    inbound: z.array(firewallRuleSchema).optional(),
    outbound: z.array(firewallRuleSchema).optional()
});

export const firewallResourceSchema = firewallBlueprintSchema;

export const sshKeyResourceSchema = z.object({
    name: z.string().min(1),
    public_key: z.string().optional(),
    publicKey: z.string().optional(),
    generate: z.boolean().optional(),
    /**
     * Destination for a generated private key (OpenSSH format, mode 0600).
     * Absolute, or relative to process cwd. Used only with `generate: true`.
     * Defaults to `.grape/ssh/<name>` (local-only; do not commit).
     */
    private_key_path: z.string().min(1).optional()
});

export const domainRecordSchema = z.object({
    type: z.string().min(1),
    name: z.string().min(1),
    data: z.string().min(1),
    priority: z.number().nullable().optional(),
    port: z.number().nullable().optional(),
    ttl: z.number().optional(),
    weight: z.number().nullable().optional(),
    flags: z.number().nullable().optional(),
    tag: z.string().nullable().optional()
});

export const domainResourceSchema = z.object({
    name: z.string().min(1),
    ip_address: z.string().optional(),
    records: z.array(domainRecordSchema).optional()
});

export const tagResourceSchema = z.object({
    name: z.string().min(1),
    resources: z
        .array(
            z.object({
                resource_id: z.string(),
                resource_type: z.string()
            })
        )
        .optional()
});

export const loadBalancerBlueprintSchema = z.object({
    name: z.string().min(1),
    region: z.string().optional(),
    droplet_ids: z.array(z.number()).optional(),
    forwarding_rules: z.array(z.record(z.string(), z.unknown())).optional(),
    health_check: z.record(z.string(), z.unknown()).optional(),
    tag: z.string().optional(),
    vpc_uuid: z.string().optional(),
    redirect_http_to_https: z.boolean().optional()
});

export const loadBalancerResourceSchema = loadBalancerBlueprintSchema;

export const alertPolicyResourceSchema = z.object({
    description: z.string().min(1),
    type: z.string().min(1),
    value: z.number(),
    window: z.string().default("5m"),
    enabled: z.boolean().default(true),
    compare: z.enum(["GreaterThan", "LessThan"]).optional(),
    entities: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    alerts: z
        .object({
            email: z.array(z.string()).optional(),
            slack: z.array(z.object({ channel: z.string(), url: z.string() })).optional()
        })
        .optional()
});

export const appResourceSchema = z.object({
    // App Platform specs carry more than the typed fields below (ingress,
    // workers, jobs, envs, features, ...). Keep them: Grapevine forwards the
    // document to POST /apps and does not compile it.
    spec: z
        .object({
            name: z.string().min(1),
            region: z.string().optional(),
            services: z.array(z.record(z.string(), z.unknown())).optional(),
            static_sites: z.array(z.record(z.string(), z.unknown())).optional(),
            databases: z.array(z.record(z.string(), z.unknown())).optional(),
            domains: z.array(z.record(z.string(), z.unknown())).optional()
        })
        .passthrough()
});

export const databaseConnectionEnvSchema = z.object({
    host: z.string().min(1).optional(),
    port: z.string().min(1).optional(),
    user: z.string().min(1).optional(),
    password: z.string().min(1).optional(),
    database: z.string().min(1).optional(),
    uri: z.string().min(1).optional()
});

const spaceNameSchema = z
    .string()
    .min(3)
    .max(63)
    .regex(
        /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/,
        "Space names must be DNS-style: 3–63 characters, lowercase letters, numbers, dots, and hyphens"
    )
    .refine((name) => !name.includes("..") && !name.includes(".-") && !name.includes("-."), {
        message: "Space names cannot contain consecutive dots or mixed dot/hyphen"
    });

export const imageResourceSchema = z.object({
    name: z.string().min(1),
    url: z.string().min(1),
    region: z.string().min(1).optional(),
    distribution: z.string().min(1).optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).optional(),
    /** Poll the import until `available`. Defaults true. */
    wait: z.boolean().optional()
});

export const spaceResourceSchema = z.object({    name: spaceNameSchema,
    region: z.string().min(1).optional(),
    /** Canned ACL sent as `x-amz-acl` on create; re-applied when it differs. Omitted preserves the live ACL. */
    acl: z.enum(["private", "public-read"]).optional(),
    /** Upload a local directory after create/adopt. Paths resolve relative to the config. */
    sync: z
        .object({
            dir: z.string().min(1),
            prefix: z.string().optional(),
            delete: z.boolean().optional(),
            cache_control: z.string().optional()
        })
        .optional()
});

export const certificateResourceSchema = z
    .object({
        name: z.string().min(1),
        type: z.enum(["lets_encrypt", "custom"]).default("lets_encrypt"),
        dns_names: z.array(z.string().min(1)).optional(),
        private_key: z.string().min(1).optional(),
        leaf_certificate: z.string().min(1).optional(),
        certificate_chain: z.string().min(1).optional(),
        private_key_env: z.string().min(1).optional(),
        leaf_certificate_env: z.string().min(1).optional(),
        certificate_chain_env: z.string().min(1).optional(),
        /**
         * When a same-apply CDN endpoint references this certificate, poll until
         * `verified` before attaching (default true). Unused certificates are not waited on.
         */
        wait: z.boolean().optional()
    })
    .refine((value) => value.type !== "lets_encrypt" || Boolean(value.dns_names && value.dns_names.length > 0), {
        message: "lets_encrypt certificates require dns_names",
        path: ["dns_names"]
    })
    .refine((value) => value.type !== "custom" || Boolean(value.private_key || value.private_key_env), {
        message: "custom certificates require private_key or private_key_env",
        path: ["private_key"]
    })
    .refine(
        (value) => value.type !== "custom" || Boolean(value.leaf_certificate || value.leaf_certificate_env),
        {
            message: "custom certificates require leaf_certificate or leaf_certificate_env",
            path: ["leaf_certificate"]
        }
    );

export const cdnTtlSchema = z.union([
    z.literal(60),
    z.literal(600),
    z.literal(3600),
    z.literal(86400),
    z.literal(604800)
]);

export const cdnResourceSchema = z
    .object({
        /** Space name from this config, or an existing Space. */
        space: z.string().min(1).optional(),
        /** Explicit origin hostname. Defaults to `{space}.{region}.digitaloceanspaces.com`. */
        origin: z.string().min(1).optional(),
        region: z.string().min(1).optional(),
        ttl: cdnTtlSchema.optional(),
        custom_domain: z.string().min(1).optional(),
        /** Certificate `name` from this config or already on the account. */
        certificate: z.string().min(1).optional(),
        certificate_id: z.string().min(1).optional(),
        /** Poll the edge hostname until it answers. Defaults false. */
        wait: z.boolean().optional()
    })
    .refine((value) => Boolean(value.origin || value.space), {
        message: "cdn endpoint requires space or origin"
    });

export const databaseTrustedSourceSchema = z.object({
    type: z.enum(["ip_addr", "droplet", "tag", "k8s", "app"]),
    /**
     * IP/CIDR for `ip_addr`; droplet name or id for `droplet`; tag name for
     * `tag`; cluster id for `k8s`; app id for `app`.
     */
    value: z.string().min(1)
});

export const databaseResourceSchema = z.object({
    name: z.string().min(1),
    engine: z.string().min(1),
    version: z.string().optional(),
    region: z.string().min(1).optional(),
    size: z.string().min(1),
    num_nodes: z.number().int().positive().optional(),
    tags: z.array(z.string()).optional(),
    vpc: z.string().min(1).optional(),
    vpc_uuid: z.string().min(1).optional(),
    private_network_uuid: z.string().min(1).optional(),
    project_id: z.string().min(1).optional(),
    /** Prefer private VPC connection when injecting env (default true). */
    private: z.boolean().optional(),
    /** Poll until status is online before creating droplets (default true). */
    wait: z.boolean().optional(),
    /** Map DigitalOcean connection fields onto stack env keys. */
    connection_env: databaseConnectionEnvSchema.optional(),
    /**
     * DigitalOcean database firewall rules. Omit to leave the live firewall
     * untouched; declare an explicit list to reconcile it.
     */
    trusted_sources: z.array(databaseTrustedSourceSchema).optional()
});

const composeHasSource = (value: {
    file?: string;
    files?: string[];
    inline?: string;
}): boolean => Boolean(value.file || value.inline || (value.files && value.files.length > 0));

export const stackComposeSchema = z
    .object({
        file: z.string().min(1).optional(),
        files: z.array(z.string().min(1)).optional(),
        inline: z.string().min(1).optional()
    })
    .refine(composeHasSource, { message: "stack.compose requires file, files, or inline" });

export const stackEnvSchema = z.object({
    file: z.string().min(1).optional(),
    keys: z.record(z.string(), z.string()).optional()
});

export const stackFileSchema = z.object({
    src: z.string().min(1),
    dest: z.string().min(1)
});

export const stackHealthSchema = z.object({
    wait_seconds: z.number().int().nonnegative().optional(),
    url: z.string().min(1).optional(),
    command: z.string().min(1).optional()
});

export const stackSecretsSchema = z.object({
    /** Executed after write-env and before compose-up. Must fetch secrets itself. */
    script: z.string().min(1),
    /**
     * Optional file the script is expected to write. The path is relative to
     * workdir and is exposed to the script as SECRETS_ENV_FILE.
     */
    env_file: z.string().min(1).optional()
});

export const stackSchema = z.object({
    name: z.string().min(1).optional(),
    /** Droplet name (from this apply) that receives compose + cloud-init. */
    droplet: z.string().min(1),
    workdir: z.string().min(1).optional(),
    compose: stackComposeSchema,
    env: stackEnvSchema.optional(),
    secrets: stackSecretsSchema.optional(),
    files: z.array(stackFileSchema).optional(),
    bootstrap: z
        .object({
            script: z.string().min(1).optional()
        })
        .optional(),
    health: stackHealthSchema.optional()
});

export const stackConfigSchema = z.union([stackSchema, z.array(stackSchema)]);

export const projectResourceSchema = z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    /** DigitalOcean purpose string. Apply sends "Other" when omitted. */
    purpose: z.string().min(1).optional(),
    environment: z.enum(["Development", "Staging", "Production"]).optional()
});

export const volumeResourceSchema = z.object({
    name: z.string().min(1),
    region: z.string().min(1).optional(),
    size_gigabytes: z.number().int().positive(),
    description: z.string().optional(),
    filesystem_type: z.enum(["ext4", "xfs"]).optional(),
    filesystem_label: z.string().min(1).optional(),
    tags: z.array(z.string()).optional()
});

export const kubernetesNodePoolResourceSchema = z.object({
    name: z.string().min(1),
    size: z.string().min(1),
    count: z.number().int().positive(),
    tags: z.array(z.string()).optional()
});

export const kubernetesClusterResourceSchema = z.object({
    name: z.string().min(1),
    region: z.string().min(1).optional(),
    version: z.string().min(1),
    vpc: z.string().min(1).optional(),
    vpc_uuid: z.string().min(1).optional(),
    tags: z.array(z.string()).optional(),
    node_pools: z.array(kubernetesNodePoolResourceSchema).min(1)
});

/**
 * Reserved IPs have no name. Identity is either an explicit address or the
 * droplet it is assigned to; apply never searches by region alone.
 */
export const reservedIpResourceSchema = z
    .object({
        ip: z.string().min(1).optional(),
        region: z.string().min(1).optional(),
        /** Droplet name from this apply. */
        assign_to: z.string().min(1).optional(),
        droplet_id: z.number().int().positive().optional()
    })
    .refine((value) => Boolean(value.ip || value.assign_to || value.droplet_id), {
        message: "reserved_ip requires ip, assign_to, or droplet_id"
    })
    .refine((value) => !(value.assign_to && value.droplet_id), {
        message: "reserved_ip accepts assign_to or droplet_id, not both"
    });

export const securitySchema = z.object({
    /**
     * How public HTTP is protected.
     * - `app-managed`: a stack on the droplet terminates TLS (Traefik/Caddy/etc.)
     * - `managed`: DigitalOcean certificates/CDN terminate TLS
     * - `none`: explicitly no TLS; public HTTP is an audit error
     */
    tls: z.enum(["app-managed", "managed", "none"]).optional(),
    /**
     * `user-data` keeps the legacy behavior. `external` refuses secret-like
     * env values in user_data and requires stack.secrets.script.
     */
    secrets: z.enum(["user-data", "external"]).optional()
});

export const resourcesSchema = z.object({
    tags: z.array(z.union([z.string(), tagResourceSchema])).optional(),
    ssh_keys: z.array(sshKeyResourceSchema).optional(),
    vpcs: z.array(vpcResourceSchema).optional(),
    droplets: z.array(dropletEntrySchema).optional(),
    firewalls: z.array(firewallBlueprintSchema).optional(),
    domains: z.array(domainResourceSchema).optional(),
    load_balancers: z.array(loadBalancerResourceSchema).optional(),
    alert_policies: z.array(alertPolicyResourceSchema).optional(),
    apps: z.array(appResourceSchema).optional(),
    databases: z.array(databaseResourceSchema).optional(),
    spaces: z.array(spaceResourceSchema).optional(),
    certificates: z.array(certificateResourceSchema).optional(),
    cdn: z.array(cdnResourceSchema).optional(),
    projects: z.array(projectResourceSchema).optional(),
    images: z.array(imageResourceSchema).optional(),
    volumes: z.array(volumeResourceSchema).optional(),
    kubernetes_clusters: z.array(kubernetesClusterResourceSchema).optional(),
    reserved_ips: z.array(reservedIpResourceSchema).optional()
});

function isStackShapedServices(value: unknown): boolean {
    const rec = asRecord(value);
    if (!rec) {
        return false;
    }
    const compose = asRecord(rec.compose);
    if (typeof rec.droplet !== "string" || rec.droplet.length === 0 || !compose) {
        return false;
    }
    return Boolean(
        (typeof compose.file === "string" && compose.file.length > 0) ||
            (typeof compose.inline === "string" && compose.inline.length > 0) ||
            (Array.isArray(compose.files) &&
                compose.files.some((item) => typeof item === "string" && item.length > 0))
    );
}

export const grapeConfigSchema = z.object({
    version: z.string().optional().default("0.1"),
    grapevine: z.string().optional(),
    provider: z.literal("digitalocean"),
    credentials: credentialsSchema.optional().default({ source: "env", env: "DO_TOKEN" }),
    region: z.string().optional(),
    security: securitySchema.optional(),
    blueprint: z
        .object({
            name: z.string().optional(),
            droplet: dropletBlueprintSchema.optional(),
            vpc: vpcBlueprintSchema.optional(),
            firewall: firewallBlueprintSchema.optional()
        })
        .optional(),
    resources: resourcesSchema.optional().default({}),
    networking: z
        .object({
            vpc: z.union([z.boolean(), vpcResourceSchema]).optional(),
            domain: z.string().optional(),
            /** Deprecated. Not applied. Declare `resources.certificates`. */
            ssl: z.boolean().optional(),
            /** Deprecated. Not applied. Declare `resources.cdn`. */
            cdn: z.boolean().optional()
        })
        .optional(),
    firewall: firewallResourceSchema.partial().extend({
        name: z.string().optional()
    }).optional(),
    ssh: sshKeyResourceSchema.optional(),
    monitoring: z
        .object({
            enabled: z.boolean().optional(),
            alerts: z.array(z.unknown()).optional()
        })
        .optional(),
    /**
     * Preferred applied compose/bootstrap section. Paths are resolved
     * relative to the config file (or `GrapeRunOptions.baseDir`).
     */
    stack: stackConfigSchema.optional(),
    /**
     * Legacy loose map. Rejected unless it is stack-shaped
     * (`droplet` + `compose` with file/files/inline); use `stack`.
     */
    services: z.record(z.string(), z.unknown()).optional()
}).superRefine((config, ctx) => {
    if (
        config.services &&
        Object.keys(config.services).length > 0 &&
        !isStackShapedServices(config.services)
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["services"],
            message:
                "services is not applied unless it is stack-shaped (droplet + compose). Use the top-level stack field instead."
        });
    }
    if (config.monitoring !== undefined) {
        ctx.addIssue({
            code: "custom",
            path: ["monitoring"],
            message: "monitoring is not applied. Use resources.alert_policies instead."
        });
    }
    if (config.networking?.ssl) {
        ctx.addIssue({
            code: "custom",
            path: ["networking", "ssl"],
            message: "networking.ssl is not applied. Declare resources.certificates instead."
        });
    }
    if (config.networking?.cdn) {
        ctx.addIssue({
            code: "custom",
            path: ["networking", "cdn"],
            message: "networking.cdn is not applied. Declare resources.cdn instead."
        });
    }
});

export type GrapeConfig = z.infer<typeof grapeConfigSchema>;
export type GrapeSecurityConfig = z.infer<typeof securitySchema>;
export type GrapeResources = z.infer<typeof resourcesSchema>;
export type GrapeDropletEntry = z.infer<typeof dropletEntrySchema>;
export type DropletBlueprintConfig = z.infer<typeof dropletBlueprintSchema>;
export type StackConfig = z.infer<typeof stackSchema>;
export type StackSecretsConfig = z.infer<typeof stackSecretsSchema>;
export type DatabaseResourceConfig = z.infer<typeof databaseResourceSchema>;
export type DatabaseTrustedSourceConfig = z.infer<typeof databaseTrustedSourceSchema>;
export type SpaceResourceConfig = z.infer<typeof spaceResourceSchema>;
export type CertificateResourceConfig = z.infer<typeof certificateResourceSchema>;
export type CdnResourceConfig = z.infer<typeof cdnResourceSchema>;
export type ProjectResourceConfig = z.infer<typeof projectResourceSchema>;
export type ImageResourceConfig = z.infer<typeof imageResourceSchema>;
export type VolumeResourceConfig = z.infer<typeof volumeResourceSchema>;
export type KubernetesClusterResourceConfig = z.infer<typeof kubernetesClusterResourceSchema>;
export type ReservedIpResourceConfig = z.infer<typeof reservedIpResourceSchema>;

function asRecord(value: unknown): Record<string, unknown> | undefined {
    return value && typeof value === "object" && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : undefined;
}

/** Fold a classic `{ blueprint: { droplet | vpc | firewall } }` document into `resources`. */
export function hoistBlueprintDocument(input: unknown): unknown {
    const doc = asRecord(input);
    const blueprint = asRecord(doc?.blueprint);
    if (!doc || !blueprint) {
        return input;
    }

    const resources = { ...asRecord(doc.resources) } as Record<string, unknown>;
    const droplets = Array.isArray(resources.droplets) ? [...resources.droplets] : [];
    const vpcs = Array.isArray(resources.vpcs) ? [...resources.vpcs] : [];
    const firewalls = Array.isArray(resources.firewalls) ? [...resources.firewalls] : [];

    if (blueprint.droplet) {
        droplets.push({
            blueprint: {
                name: blueprint.name,
                droplet: blueprint.droplet
            }
        });
    }
    if (blueprint.vpc) {
        vpcs.push(blueprint.vpc);
    }
    if (blueprint.firewall) {
        firewalls.push(blueprint.firewall);
    }

    return {
        ...doc,
        provider: doc.provider ?? "digitalocean",
        resources: {
            ...resources,
            ...(droplets.length ? { droplets } : {}),
            ...(vpcs.length ? { vpcs } : {}),
            ...(firewalls.length ? { firewalls } : {})
        }
    };
}

export function validateGrapeConfig(input: unknown): GrapeConfig {
    return grapeConfigSchema.parse(hoistBlueprintDocument(input));
}

export function safeValidateGrapeConfig(input: unknown) {
    return grapeConfigSchema.safeParse(hoistBlueprintDocument(input));
}
