// Every string below is checked against the `libraries/grapevine` source; the published version comes from docs/status.json.
// The plan and validate panels are the real `grape` CLI output (dry-run,
// no DigitalOcean calls). The SSH private-key path is shown as the documented
// default; a checkout prints the absolute path resolved under its cwd.

export const installCode = `npm install @citrusworx/grapevine
# or
yarn add @citrusworx/grapevine

# the package installs a grape binary (dist/bin/cli.js)
npx grape --help`;

export const heroPlanCommand = `grape plan -c ./grape.config.yaml`;

export const fixtureYaml = `# One-shot stack: tag, generated SSH key, VPC, droplet, and firewall.
# droplets: [grapevine-web-01] resolves the droplet created in this same apply.
version: "0.1"
provider: digitalocean
credentials:
  source: env
  env: DO_TOKEN
region: nyc1

resources:
  tags:
    - grapevine
  ssh_keys:
    - name: grapevine
      generate: true
      # private_key_path: .grape/ssh/grapevine  # default
  vpcs:
    - name: grapevine
      description: Grapevine starter VPC
      ip_range: 10.120.0.0/16
  droplets:
    - name: grapevine-web-01
      size: s-1vcpu-1gb
      image: ubuntu-24-04-x64
      vpc: grapevine
      monitoring: true
      tags: [grapevine]
  firewalls:
    - name: grapevine-web
      droplets: [grapevine-web-01]
      inbound:
        - protocol: tcp
          ports: "22"
          sources: ["REPLACE_WITH_YOUR_IP/32"]
        - protocol: tcp
          ports: "80"
          sources: ["0.0.0.0/0"]
        - protocol: tcp
          ports: "443"
          sources: ["0.0.0.0/0"]
        - protocol: icmp
          sources: ["0.0.0.0/0"]
      outbound:
        - protocol: tcp
          ports: "1-65535"
          destinations: ["0.0.0.0/0"]
        - protocol: udp
          ports: "1-65535"
          destinations: ["0.0.0.0/0"]
        - protocol: icmp
          destinations: ["0.0.0.0/0"]`;

export const validateOutput = `Valid grape config

Source     ./grape.config.yaml
Provider   digitalocean
Region     nyc1
Resources  5 (1 tags, 1 ssh_keys, 1 vpcs, 1 droplets, 1 firewalls)

  tag             grapevine
  ssh_key         grapevine
  vpc             grapevine
  droplet         grapevine-web-01
  firewall        grapevine-web`;

export const planOutput = `Plan  (dry-run, no DigitalOcean mutations)

Provider      digitalocean
Region        nyc1
Would create  5 resource(s) (1 tags, 1 ssh_keys, 1 vpcs, 1 droplets, 1 firewalls)

  TAG             grapevine
  SSH_KEY         grapevine  generate=true  private_key=./.grape/ssh/grapevine
  VPC             grapevine  region=nyc1  ip_range=10.120.0.0/16
  DROPLET         grapevine-web-01  region=nyc1  size=s-1vcpu-1gb  image=ubuntu-24-04-x64  vpc=grapevine  tags=grapevine
  FIREWALL        grapevine-web  droplets=grapevine-web-01`;

export const fixtureNote =
  "Shipped at libraries/grapevine/examples/blueprints/04-full-web-stack.yaml. grape init 04 copies it to ./grape.config.yaml.";

export const validateNote =
  "Schema only. No token, no network: Zod parses the config and the plan reports normalized counts.";

export const planNote =
  "Dry-run. plan reads no DigitalOcean state and mutates nothing. apply --dry-run prints the same graph. A checkout resolves the key path to an absolute path under your working directory.";

export const reproduceCode = `# 1. Scaffold the full-stack blueprint (no KiwiEngine required)
grape init 04                       # writes ./grape.config.yaml

# 2. Schema-validate (no token, no DigitalOcean calls)
grape validate -c ./grape.config.yaml

# 3. Dry-run the graph (no token, no DigitalOcean calls)
grape plan -c ./grape.config.yaml

# 4. Replace REPLACE_WITH_YOUR_IP, then create resources (mutates; needs DO_TOKEN)
export DO_TOKEN=dop_v1_...
grape apply -c ./grape.config.yaml`;

export const programmaticCode = `import { loadGrapeConfig, planGrapeConfig } from "@citrusworx/grapevine";

const config = await loadGrapeConfig("./grape.config.yaml");
const plan = planGrapeConfig(config); // dry run: no API calls

console.log(plan.counts);
console.log(plan.resources); // [{ kind, name, detail }, ...]`;

export const adapterCode = `import {
  createVPC,
  createDroplet,
  createFireWall
} from "@citrusworx/grapevine";

const vpc = await createVPC({
  name: "web",
  region: "nyc1",
  ip_range: "10.120.0.0/16"
});

const droplet = await createDroplet({
  name: "web-01",
  size: "s-1vcpu-1gb",
  image: "ubuntu-24-04-x64",
  vpc_uuid: vpc.id
});

await createFireWall({
  name: "web-fw",
  droplet_ids: [droplet.id],
  inbound_rules: [
    { protocol: "tcp", ports: "22", sources: { addresses: ["203.0.113.10/32"] } }
  ],
  outbound_rules: [
    { protocol: "tcp", ports: "1-65535", destinations: { addresses: ["0.0.0.0/0"] } }
  ]
});`;

export const destroyCode = `# Preview only: prints the delete order and targets
grape destroy -c ./grape.config.yaml --dry-run

# Actually delete (mutates; needs DO_TOKEN; --yes off a TTY)
grape destroy -c ./grape.config.yaml --yes`;

export const applyCode = `# Mutates DigitalOcean. Creates a droplet (s-1vcpu-1gb) and more.
export DO_TOKEN=dop_v1_...
grape apply -c ./grape.config.yaml`;

export const applyOrder = [
  { kind: "tags", label: "Tags", note: "Labels for later selection and destroy-by-tag." },
  { kind: "projects", label: "Projects", note: "Resources are grouped into a DigitalOcean project." },
  { kind: "ssh_keys", label: "SSH keys", note: "Upload a public key, or generate a pair and save the private key." },
  { kind: "vpcs", label: "VPCs", note: "Private networks that droplets join by name." },
  { kind: "volumes", label: "Volumes", note: "Block storage in a region, before any droplet attached to it." },
  { kind: "kubernetes_clusters", label: "Kubernetes", note: "DOKS clusters; adopt by unique name, no node-pool reconcile." },
  { kind: "databases", label: "Databases", note: "Managed database clusters, before the app droplets that use them." },
  { kind: "droplets", label: "Droplets", note: "Compute, in a same-apply VPC; stack sections add user_data." },
  { kind: "firewalls", label: "Firewalls", note: "Attach to droplets created in the same apply." },
  { kind: "domains", label: "Domains", note: "DNS records for the droplets and load balancers." },
  { kind: "load_balancers", label: "Load balancers", note: "Front the droplets with a managed LB." },
  { kind: "alert_policies", label: "Alerts", note: "Monitoring alert policies." },
  { kind: "apps", label: "Apps", note: "App Platform apps." },
  { kind: "spaces", label: "Spaces", note: "Object storage buckets (needs Spaces keys)." },
  { kind: "certificates", label: "Certificates", note: "TLS certificates for CDN or load balancers." },
  { kind: "cdn", label: "CDN", note: "CDN endpoints, last, after their origin and certificate." }
];

export const destroyOrder = [
  "cdn",
  "apps",
  "alert policies",
  "load balancers",
  "certificates",
  "firewalls",
  "domains",
  "droplets",
  "Kubernetes clusters",
  "volumes",
  "databases",
  "Spaces",
  "SSH keys",
  "VPCs",
  "projects",
  "tags"
];

// The real plan resources for the 04 fixture (from `grape plan --json`).
export const planResources = [
  { kind: "tag", name: "grapevine", detail: {} as Record<string, string> },
  {
    kind: "ssh_key",
    name: "grapevine",
    detail: { generate: "true", private_key: "./.grape/ssh/grapevine" }
  },
  {
    kind: "vpc",
    name: "grapevine",
    detail: { region: "nyc1", ip_range: "10.120.0.0/16" }
  },
  {
    kind: "droplet",
    name: "grapevine-web-01",
    detail: {
      region: "nyc1",
      size: "s-1vcpu-1gb",
      image: "ubuntu-24-04-x64",
      vpc: "grapevine",
      tags: "grapevine"
    }
  },
  {
    kind: "firewall",
    name: "grapevine-web",
    detail: { droplets: "grapevine-web-01" }
  }
];

// The subset of apply order that the 04 fixture actually exercises.
export const planSteps = [
  {
    kind: "tag",
    name: "grapevine",
    action: "would create",
    dependsOn: [] as string[],
    detail: "A plain label. No dependency of its own.",
    mutates: false
  },
  {
    kind: "ssh_key",
    name: "grapevine",
    action: "would generate + upload",
    dependsOn: [] as string[],
    detail:
      "generate: true creates a keypair, uploads the public half, and saves the private key to .grape/ssh/grapevine (mode 0600).",
    mutates: false
  },
  {
    kind: "vpc",
    name: "grapevine",
    action: "would create",
    dependsOn: [] as string[],
    detail: "region=nyc1  ip_range=10.120.0.0/16. A private network with no upstream.",
    mutates: false
  },
  {
    kind: "droplet",
    name: "grapevine-web-01",
    action: "would create",
    dependsOn: ["vpc:grapevine", "tag:grapevine", "ssh_key:grapevine"],
    detail:
      "vpc=grapevine resolves to the VPC VPC created earlier in this same apply; tags=[grapevine]. size=s-1vcpu-1gb, image=ubuntu-24-04-x64.",
    mutates: false
  },
  {
    kind: "firewall",
    name: "grapevine-web",
    action: "would create",
    dependsOn: ["droplet:grapevine-web-01"],
    detail:
      "droplets=[grapevine-web-01] resolves to the droplet created earlier in this apply. SSH 22 is locked to REPLACE_WITH_YOUR_IP/32.",
    mutates: false
  }
];

export interface CliCommand {
  command: string;
  description: string;
  kind: "safe" | "read" | "mutate" | "local";
}

export const cliCommands: CliCommand[] = [
  {
    command: "grape validate",
    description: "Schema-validate a config without calling DigitalOcean. No token needed.",
    kind: "safe"
  },
  {
    command: "grape plan",
    description: "Print the resource graph apply would create. Dry-run; no mutations.",
    kind: "safe"
  },
  {
    command: "grape apply",
    description: "Create the declared resources in dependency order. Mutates DigitalOcean.",
    kind: "mutate"
  },
  {
    command: "grape destroy | teardown",
    description: "Delete matching resources by unique name or --tag. Requires --yes off a TTY.",
    kind: "mutate"
  },
  {
    command: "grape status",
    description: "Show live droplets, VPCs, firewalls, and more; compare to a config (not drift).",
    kind: "read"
  },
  {
    command: "grape catalog",
    description: "Print the DigitalOcean provider catalog. No API call unless --offerings.",
    kind: "safe"
  },
  {
    command: "grape offerings",
    description: "List live regions, sizes, images, database engines, and Kubernetes versions.",
    kind: "read"
  },
  {
    command: "grape telemetry | metrics",
    description: "Alert policies and uptime checks; --droplet adds bandwidth, CPU, and memory.",
    kind: "read"
  },
  {
    command: "grape init",
    description: "Scaffold grape.config.yaml from a packaged blueprint (--list, --force).",
    kind: "local"
  }
];

export const apiExports = [
  {
    group: "Config",
    items:
      "grapeConfigSchema, validateGrapeConfig, safeValidateGrapeConfig, hoistBlueprintDocument, loadGrapeConfig, parseConfigText, readConfigSource, isRemoteConfigSource"
  },
  {
    group: "Plan / apply",
    items:
      "planGrapeConfig, countNormalized, applyGrapeConfig, normalizeResources, unwrapDropletEntry"
  },
  {
    group: "Destroy",
    items: "destroyGrapeResources, planDestroy, DESTROY_ORDER"
  },
  {
    group: "Stacks",
    items:
      "declaredStacks, resolveDeclaredStacks, resolveStack, generateStackUserData, mergeUserData, generateDefaultBootstrap, isStackShaped"
  },
  {
    group: "Catalog",
    items:
      "digitalOceanCatalog, listProviderCatalogs, formatProviderCatalog, CATALOG_SCHEMA_VERSION, CATALOG_OPERATIONS"
  },
  {
    group: "DigitalOcean adapter",
    items:
      "createVPC, createFireWall, createDroplet, deployByBlueprint, doRequest, getDoToken, listAllDroplets, deleteDroplet, …"
  },
  {
    group: "YAML",
    items: "parseYAML, parseYAMLString"
  }
];

export const configKeys = [
  { key: "version", value: "string", note: 'Defaults to "0.1".' },
  { key: "provider", value: '"digitalocean"', note: "Literal. The only provider implemented." },
  {
    key: "credentials",
    value: "object",
    note: "source: env, env: DO_TOKEN (default), plus optional Spaces key env names."
  },
  { key: "region", value: "string", note: "Default region for resources that omit one." },
  {
    key: "resources",
    value: "object",
    note: "The applied resource lists, one key per resource kind (below)."
  },
  { key: "stack", value: "object", note: "Compose/bootstrap section: generates droplet user_data." },
  { key: "blueprint", value: "object", note: "Legacy hoistable shape; folded into resources." },
  { key: "networking", value: "object", note: "ssl/cdn here are deprecated and not applied." },
  { key: "services", value: "object", note: "Legacy loose map; warn-only unless stack-shaped." }
];

export const resourceKeys = [
  "tags",
  "ssh_keys",
  "vpcs",
  "droplets",
  "firewalls",
  "domains",
  "load_balancers",
  "alert_policies",
  "apps",
  "databases",
  "spaces",
  "certificates",
  "cdn",
  "projects",
  "volumes",
  "kubernetes_clusters"
];

export interface Product {
  id: string;
  maturity: "implemented" | "partial" | "missing";
  yaml: boolean;
  operations: string;
}

// From catalog/digitalocean.json (DigitalOcean only; no second provider).
export const products: Product[] = [
  { id: "droplets", maturity: "implemented", yaml: true, operations: "list, get, create, delete" },
  { id: "vpcs", maturity: "implemented", yaml: true, operations: "list, get, create, update, delete" },
  { id: "firewalls", maturity: "implemented", yaml: true, operations: "list, get, create, update, delete" },
  { id: "ssh_keys", maturity: "implemented", yaml: true, operations: "list, get, create, update, delete" },
  { id: "tags", maturity: "implemented", yaml: true, operations: "list, get, create, delete" },
  { id: "cdn", maturity: "implemented", yaml: true, operations: "list, get, create, delete" },
  { id: "certificates", maturity: "implemented", yaml: true, operations: "list, get, create, delete" },
  { id: "monitoring", maturity: "implemented", yaml: true, operations: "list, get, create, update, delete" },
  { id: "domains", maturity: "partial", yaml: true, operations: "list, get, create, update, delete" },
  { id: "load_balancers", maturity: "partial", yaml: true, operations: "list, get, create, update, delete" },
  { id: "apps", maturity: "partial", yaml: true, operations: "list, get, create, update, delete" },
  { id: "databases", maturity: "partial", yaml: true, operations: "list, get, create, delete" },
  { id: "spaces", maturity: "partial", yaml: true, operations: "list, create, delete" },
  { id: "volumes", maturity: "partial", yaml: true, operations: "list, get, create, delete" },
  { id: "projects", maturity: "partial", yaml: true, operations: "list, get, create, update, delete" },
  { id: "kubernetes", maturity: "partial", yaml: true, operations: "list, get, create, delete" },
  { id: "uptime", maturity: "partial", yaml: false, operations: "list, get, create, update, delete" },
  { id: "metrics", maturity: "partial", yaml: false, operations: "list" },
  { id: "reserved_ips", maturity: "partial", yaml: false, operations: "list, get, create, delete" },
  { id: "registry", maturity: "partial", yaml: false, operations: "list, get" },
  { id: "billing", maturity: "partial", yaml: false, operations: "list, get" },
  { id: "account", maturity: "implemented", yaml: false, operations: "get" }
];

export const maturityNote =
  "From catalog/digitalocean.json. The YAML column marks a resource kind that grape apply can create from config. Partial products exist but have a narrower tested surface.";
