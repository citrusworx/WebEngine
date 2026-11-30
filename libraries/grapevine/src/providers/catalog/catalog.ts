export const CATALOG_SCHEMA_VERSION = 1 as const;

export const CATALOG_OPERATIONS = ["list", "get", "create", "update", "delete"] as const;

export type CatalogOperation = (typeof CATALOG_OPERATIONS)[number];

export type ProductMaturity = "implemented" | "partial" | "missing";

/**
 * One product area inside a provider catalog.
 * `operations` lists HTTP helpers that exist and perform that call.
 * A stub or a missing function is omitted. `grape_yaml_apply` is true only
 * when `applyGrapeConfig` creates or adopts the resource from grape YAML.
 */
export interface CatalogProduct {
    id: string;
    name: string;
    maturity: ProductMaturity;
    operations: CatalogOperation[];
    grape_yaml_apply: boolean;
    auth_env: string[];
    notes: string;
}

/**
 * Dashboard contract for one cloud. A second provider is another object
 * with this shape. This package ships only DigitalOcean.
 */
export interface ProviderCatalog<Id extends string = string> {
    schema_version: typeof CATALOG_SCHEMA_VERSION;
    provider_id: Id;
    name: string;
    implemented: boolean;
    api_base: string;
    auth: {
        token_env: string;
        spaces_access_key_env?: string;
        spaces_secret_key_env?: string;
    };
    extension_point: string;
    products: CatalogProduct[];
}

const DO_TOKEN = ["DO_TOKEN"];
const SPACES_KEYS = ["DO_SPACES_ACCESS_KEY_ID", "DO_SPACES_SECRET_ACCESS_KEY"];

export const digitalOceanCatalog: ProviderCatalog<"digitalocean"> = {
    schema_version: CATALOG_SCHEMA_VERSION,
    provider_id: "digitalocean",
    name: "DigitalOcean",
    implemented: true,
    api_base: "https://api.digitalocean.com/v2",
    auth: {
        token_env: "DO_TOKEN",
        spaces_access_key_env: "DO_SPACES_ACCESS_KEY_ID",
        spaces_secret_key_env: "DO_SPACES_SECRET_ACCESS_KEY"
    },
    extension_point:
        "Add another ProviderCatalog with schema_version 1. No second provider is implemented. AWS and GCP are not represented here.",
    products: [
        {
            id: "droplets",
            name: "Droplets",
            maturity: "implemented",
            operations: ["list", "get", "create", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Create, list, get, and delete. Unique-name adopt on apply. No resize, rename, or rebuild. Droplet snapshot creation (actions) is not wrapped; listBackups and listSnapshots exist."
        },
        {
            id: "volumes",
            name: "Volumes",
            maturity: "partial",
            operations: ["list", "get", "create", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Volume create/list/get/delete; resize, attach, detach, and action get/list. Apply adopts a unique name in the target region. A droplet `volumes: [name]` resolves same-apply volume names to ids at create time; day-two actions are provider helpers, not YAML."
        },
        {
            id: "volume_snapshots",
            name: "Volume snapshots",
            maturity: "partial",
            operations: ["list", "get", "create", "delete"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "listVolumeSnapshots, createVolumeSnapshot, getVolumeSnapshot, and deleteVolumeSnapshot. Not a grape YAML resource."
        },
        {
            id: "kubernetes",
            name: "Kubernetes (DOKS)",
            maturity: "partial",
            operations: ["list", "get", "create", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Cluster list/get/create/delete; node pool list/get/create/update/delete; kubeconfig download; version upgrade; node delete with drain/replace. Apply creates a cluster with its initial node pools, or adopts a unique name and does not reconcile pools. No cluster-level autoscaler configuration beyond node-pool auto_scale fields."
        },
        {
            id: "databases",
            name: "Managed databases",
            maturity: "partial",
            operations: ["list", "get", "create", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Cluster create/list/get/delete and apply (create-only; apply refuses a duplicate name before creating). YAML `trusted_sources` reconciles GET/PUT /databases/{id}/firewall after droplets exist. Users, pools, replicas, topics, and other database firewall operations are not wrapped. Engines and versions are read via database_options."
        },
        {
            id: "spaces",
            name: "Spaces",
            maturity: "partial",
            operations: ["list", "create", "delete"],
            grape_yaml_apply: true,
            auth_env: SPACES_KEYS,
            notes: "Bucket create/list/delete; object put/list/delete, bulk delete, copy, and presigned URLs; directory sync via `spaces[].sync`; bucket ACL read/update. Apply reconciles a declared ACL and syncs a declared directory. No multipart or GetBucket. Does not use DO_TOKEN."
        },
        {
            id: "cdn",
            name: "CDN",
            maturity: "implemented",
            operations: ["list", "get", "create", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Spaces CDN endpoints. Unique-origin adopt; reconciles a declared TTL, custom domain, or certificate on re-apply; optional edge wait via `wait: true`; purge helper."
        },
        {
            id: "certificates",
            name: "Certificates",
            maturity: "implemented",
            operations: ["list", "get", "create", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Custom and Let's Encrypt certificates. Unique-name adopt. Let's Encrypt is polled only when a same-apply CDN entry references the certificate."
        },
        {
            id: "load_balancers",
            name: "Load balancers",
            maturity: "partial",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "HTTP helpers include update and droplet/rule add/remove. YAML apply is create-only and refuses a duplicate name."
        },
        {
            id: "firewalls",
            name: "Firewalls",
            maturity: "implemented",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Full firewall CRUD plus droplet/tag/rule helpers. Apply adopts a unique name and updates rules or explicitly declared attachments in place; omitted attachments are preserved. Unknown same-apply droplet names throw."
        },
        {
            id: "vpcs",
            name: "VPCs",
            maturity: "implemented",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "VPC create/list/get/update/delete and member list. Apply adopts a unique name in the region. Peering helpers exist and are not applied from YAML."
        },
        {
            id: "domains",
            name: "Domains",
            maturity: "partial",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Domains and records. Update applies to records, not the domain object. YAML apply adopts a unique domain name; exactly one live record with the same type/name is updated in place, none is created, and multiple is an explicit drift error."
        },
        {
            id: "apps",
            name: "App Platform",
            maturity: "partial",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "App spec CRUD plus deployment list/get/create. YAML apply is create-only and refuses a duplicate name. Logs, rollback, and per-component APIs are not wrapped."
        },
        {
            id: "monitoring",
            name: "Alert policies",
            maturity: "implemented",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Monitoring alert policies. YAML apply is create-only and refuses a duplicate description+type (destroy matches on description). Droplet metrics are the separate metrics product."
        },
        {
            id: "metrics",
            name: "Droplet metrics",
            maturity: "partial",
            operations: ["list"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "Read-only bandwidth (public in/out), CPU, and memory (available and total) via the monitoring metrics API. Bandwidth does not need the agent. CPU and memory are empty without monitoring: true on the droplet. No other metric families."
        },
        {
            id: "uptime",
            name: "Uptime checks",
            maturity: "partial",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "Uptime check CRUD. Listed by grape telemetry. Not a grape YAML resource. Per-check alert policies are not wrapped."
        },
        {
            id: "projects",
            name: "Projects",
            maturity: "partial",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Project CRUD, including the default project read. Apply adopts a unique name and skips the default project on destroy. Assigning resources to a project is not wrapped."
        },
        {
            id: "reserved_ips",
            name: "Reserved IPs",
            maturity: "partial",
            operations: ["list", "get", "create", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Reserved IPs (the current API for floating IPs) at /reserved_ips. No name field. YAML apply identifies by explicit ip or by the droplet it is assigned to, never by region alone. Assign and unassign actions exist. Create takes a region or a droplet id, not both."
        },
        {
            id: "images",
            name: "Images",
            maturity: "partial",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Custom image CRUD and image list/get; YAML `resources.images` imports or adopts by name, waits for `available`, and resolves a droplet image name. waitForImage covers helper callers. Public distribution images are what grape offerings lists."
        },
        {
            id: "snapshots",
            name: "Snapshots",
            maturity: "partial",
            operations: ["list", "get", "delete"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "Account snapshot list/get/delete (droplet and volume). Droplet-scoped listSnapshots remains on the droplet helpers. createDropletSnapshot and waitForDropletAction cover droplet snapshot creation. Volume snapshot create is volume_snapshots."
        },
        {
            id: "account",
            name: "Account",
            maturity: "implemented",
            operations: ["get"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "GET /account summarized to droplet limit, email, uuid, status, and team name. The token is not copied into the summary or logs."
        },
        {
            id: "regions",
            name: "Regions",
            maturity: "implemented",
            operations: ["list"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "Read-only region catalog from GET /regions. grape offerings prints it."
        },
        {
            id: "sizes",
            name: "Sizes",
            maturity: "implemented",
            operations: ["list"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "Read-only droplet size catalog from GET /sizes. grape offerings prints it."
        },
        {
            id: "database_options",
            name: "Database options",
            maturity: "implemented",
            operations: ["list"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "GET /databases/options (engines, versions, regions, layouts). Read-only."
        },
        {
            id: "kubernetes_options",
            name: "Kubernetes options",
            maturity: "implemented",
            operations: ["list"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "GET /kubernetes/options (versions, regions, sizes). Read-only."
        },
        {
            id: "billing",
            name: "Billing",
            maturity: "partial",
            operations: ["list", "get"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "Balance, invoice list/preview, invoice PDF/CSV/summary, and billing history. Payment methods are not exposed by the current public API. A token without billing scope returns an error on the inventory instead of failing the rest of the account read."
        },
        {
            id: "registry",
            name: "Container registry",
            maturity: "partial",
            operations: ["list", "get"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "List/get/create/delete registries; repository list/delete; garbage collection run/get/list. Uses the multi-registry `/registries` API. DigitalOcean's legacy `/registry` endpoints are deprecated."
        },
        {
            id: "ssh_keys",
            name: "SSH keys",
            maturity: "implemented",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Account key CRUD. Apply can generate a private key on disk or upload a public key, and adopts a unique name or fingerprint."
        },
        {
            id: "tags",
            name: "Tags",
            maturity: "implemented",
            operations: ["list", "get", "create", "delete"],
            grape_yaml_apply: true,
            auth_env: DO_TOKEN,
            notes: "Tag create/list/get/delete plus tag and untag resource calls. Apply adopts a unique tag name and still attaches object-tag resources."
        },
        {
            id: "security",
            name: "Insight security",
            maturity: "partial",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "Insight scan, settings, and suppression helpers; waitForSecurityScan and runSecurityScanAndWait poll a scan. Not a grape YAML resource and not part of apply."
        },
        {
            id: "functions",
            name: "Functions",
            maturity: "partial",
            operations: ["list", "get", "create", "update", "delete"],
            grape_yaml_apply: false,
            auth_env: DO_TOKEN,
            notes: "Namespaces, scheduled triggers, and namespace access keys. Function actions and packages are deployed with doctl/faas, not this REST API. No YAML apply."
        }
    ]
};

/** Every implemented provider. Today this is only DigitalOcean. */
export function listProviderCatalogs(): Array<ProviderCatalog> {
    return [digitalOceanCatalog];
}

export function formatProviderCatalog(catalog: ProviderCatalog = digitalOceanCatalog): string {
    const lines = [
        `${catalog.name}  (${catalog.provider_id})`,
        `API ${catalog.api_base}`,
        `Auth ${catalog.auth.token_env}`,
        catalog.extension_point,
        "",
        "Product                  Maturity      YAML apply  Operations",
        "-----------------------  ------------  ----------  ---------------------------"
    ];
    for (const product of catalog.products) {
        const ops = product.operations.length > 0 ? product.operations.join(", ") : "—";
        const apply = product.grape_yaml_apply ? "yes" : "no";
        lines.push(
            `${product.name.padEnd(23)}  ${product.maturity.padEnd(12)}  ${apply.padEnd(10)}  ${ops}`
        );
    }
    lines.push(
        "",
        "Notes",
        ...catalog.products.map((product) => `  ${product.id}: ${product.notes}`)
    );
    return lines.join("\n");
}
