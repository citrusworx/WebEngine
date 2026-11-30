import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as yaml from "js-yaml";
import sshpk from "sshpk";
import { applyGrapeConfig, normalizeResources } from "./apply.js";
import { validateGrapeConfig } from "./schema.js";
import { persistGeneratedPrivateKey, readExistingPrivateKeyPublic } from "./ssh-private-key.js";

vi.mock("../providers/digitalocean/client.js", () => ({
    getDoToken: vi.fn(() => "fake-token")
}));

vi.mock("../providers/digitalocean/tags/tags.js", () => ({
    createTag: vi.fn(async (name: string) => ({ name })),
    listAllTags: vi.fn(async () => []),
    tagResource: vi.fn()
}));

vi.mock("../providers/digitalocean/ssh/ssh.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../providers/digitalocean/ssh/ssh.js")>();
    return {
        ...actual,
        createSSHKey: vi.fn(),
        listSSHKeys: vi.fn(async () => []),
        uploadSSHKey: vi.fn(async (key: { name: string }) => ({
            id: 7,
            name: key.name,
            fingerprint: "fp",
            public_key: "ssh-rsa AAAA"
        }))
    };
});

vi.mock("../providers/digitalocean/vpc/vpc.js", () => ({
    createVPC: vi.fn(async (vpc: { name: string }) => ({
        id: "vpc-1",
        name: vpc.name,
        description: "",
        region: "nyc1",
        ip_range: "10.0.0.0/16",
        default: false,
        urn: "do:vpc:vpc-1",
        created_at: ""
    })),
    listAllVPCs: vi.fn(async () => [])
}));

vi.mock("../providers/digitalocean/droplet/droplet.js", () => ({
    createDroplet: vi.fn(async (spec: { name: string }) => ({
        id: 99,
        name: spec.name,
        memory: 1024,
        status: "new",
        image: {},
        size: {}
    })),
    getDroplet: vi.fn(async (id: number) => ({
        id,
        name: "web-01",
        memory: 1024,
        status: "active",
        image: {},
        size: {}
    })),
    listAllDroplets: vi.fn(async () => [])
}));

vi.mock("../providers/digitalocean/firewall/firewall.js", () => ({
    createFireWall: vi.fn(async (fw: { name: string }) => ({
        id: "fw-1",
        name: fw.name,
        status: "succeeded",
        inbound_rules: [],
        outbound_rules: []
    })),
    updateFirewall: vi.fn(async (id: string, fw: Record<string, unknown>) => ({
        id,
        name: fw.name,
        status: "succeeded",
        inbound_rules: fw.inbound_rules ?? [],
        outbound_rules: fw.outbound_rules ?? [],
        droplet_ids: fw.droplet_ids,
        tags: fw.tags
    })),
    listAllFirewalls: vi.fn(async () => [])
}));

vi.mock("../providers/digitalocean/networking/domains.js", () => ({
    createDomain: vi.fn(async (domain: { name: string }) => domain),
    createDomainRecord: vi.fn(),
    listAllDomains: vi.fn(async () => []),
    listAllDomainRecords: vi.fn(async () => []),
    updateDomainRecord: vi.fn(async (_domain: string, _id: number, record: object) => record)
}));

vi.mock("../providers/digitalocean/networking/load-balancer.js", () => ({
    createLoadBalancer: vi.fn(),
    listAllLoadBalancers: vi.fn(async () => [])
}));

vi.mock("../providers/digitalocean/monitoring/monitoring.js", () => ({
    createAlertPolicy: vi.fn(),
    listAlertPolicies: vi.fn(async () => [])
}));

vi.mock("../providers/digitalocean/apps/apps.js", () => ({
    createApp: vi.fn(),
    listApps: vi.fn(async () => [])
}));

vi.mock("../providers/digitalocean/images/images.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../providers/digitalocean/images/images.js")>();
    return {
        ...actual,
        listPrivateImages: vi.fn(async () => []),
        createCustomImage: vi.fn(
            async (spec: { name: string }) => ({
                id: 500,
                name: spec.name,
                status: "available"
            })
        ),
        waitForImage: vi.fn(async (id: number) => ({
            id,
            name: "base",
            status: "available"
        }))
    };
});

vi.mock("../providers/digitalocean/spaces/sync.js", () => ({
    syncSpaceDirectory: vi.fn(async () => ({ uploaded: 2, deleted: 1 }))
}));

vi.mock("../providers/digitalocean/spaces/spaces.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../providers/digitalocean/spaces/spaces.js")>();
    return {
        ...actual,
        listSpaces: vi.fn(async () => []),
        createSpace: vi.fn(
            async (blueprint: { name: string; region: string; acl?: "private" | "public-read" }) => ({
                name: blueprint.name,
                region: blueprint.region,
                origin: `${blueprint.name}.${blueprint.region}.digitaloceanspaces.com`,
                acl: blueprint.acl ?? "private"
            })
        ),
        getSpaceAcl: vi.fn(async () => "private" as const),
        putSpaceAcl: vi.fn(async () => undefined)
    };
});

vi.mock("../providers/digitalocean/projects/projects.js", () => ({
    listProjects: vi.fn(async () => []),
    createProject: vi.fn(async (spec: { name: string; purpose?: string; environment?: string }) => ({
        id: "proj-1",
        name: spec.name,
        purpose: spec.purpose ?? "Other",
        environment: spec.environment,
        is_default: false
    }))
}));

vi.mock("../providers/digitalocean/volumes/volumes.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../providers/digitalocean/volumes/volumes.js")>();
    return {
        ...actual,
        listVolumes: vi.fn(async () => []),
        createVolume: vi.fn(async (spec: { name: string; region: string; size_gigabytes: number }) => ({
            id: "vol-1",
            name: spec.name,
            region: { slug: spec.region },
            size_gigabytes: spec.size_gigabytes
        }))
    };
});

vi.mock("../providers/digitalocean/reserved-ips/reserved-ips.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../providers/digitalocean/reserved-ips/reserved-ips.js")>();
    return {
        ...actual,
        listReservedIps: vi.fn(async () => []),
        createReservedIp: vi.fn(async (input: { region?: string; droplet_id?: number }) => ({
            ip: "203.0.113.50",
            region: { slug: input.region ?? "nyc1" },
            droplet: input.droplet_id !== undefined ? { id: input.droplet_id } : undefined
        })),
        assignReservedIp: vi.fn(async () => undefined)
    };
});

vi.mock("../providers/digitalocean/kubernetes/kubernetes.js", () => ({
    listKubernetesClusters: vi.fn(async () => []),
    createKubernetesCluster: vi.fn(
        async (spec: { name: string; region: string; version: string; vpc_uuid?: string; node_pools: unknown[] }) => ({
            id: "k8s-1",
            name: spec.name,
            region: spec.region,
            version: spec.version,
            vpc_uuid: spec.vpc_uuid,
            status: { state: "provisioning" },
            node_pools: spec.node_pools
        })
    )
}));

vi.mock("../providers/digitalocean/databases/databases.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../providers/digitalocean/databases/databases.js")>();
    return {
        ...actual,
        createDatabase: vi.fn(async (spec: { name: string; engine: string }) => ({
            id: "db-1",
            name: spec.name,
            engine: spec.engine,
            status: "online",
            connection: {
                host: "db.example",
                port: 25060,
                user: "doadmin",
                password: "secret",
                database: "defaultdb",
                uri: "mysql://doadmin:secret@db.example:25060/defaultdb"
            },
            private_connection: {
                host: "private.db.example",
                port: 25060,
                user: "doadmin",
                password: "secret",
                database: "defaultdb",
                uri: "mysql://doadmin:secret@private.db.example:25060/defaultdb"
            }
        })),
        listDatabases: vi.fn(async () => []),
        waitForDatabase: vi.fn(async (id: string) => ({
            id,
            name: "ready",
            engine: "mysql",
            status: "online"
        })),
        getDatabaseFirewall: vi.fn(async () => []),
        updateDatabaseFirewall: vi.fn(async (_id: string, rules: unknown[]) => rules)
    };
});

function generatedKeyPair(name: string) {
    const { publicKey, privateKey } = generateKeyPairSync("rsa", {
        modulusLength: 2048,
        publicKeyEncoding: { type: "spki", format: "pem" },
        privateKeyEncoding: { type: "pkcs8", format: "pem" }
    });
    return {
        name,
        publicKey: sshpk.parseKey(publicKey, "pem").toString("ssh"),
        keys: { publicKey, privateKey },
        fingerprint: "SHA256:test"
    };
}

describe("apply grape config", () => {
    const tempDirs: string[] = [];

    beforeEach(() => {
        vi.clearAllMocks();
        process.env.DO_TOKEN = "fake-token";
    });

    afterEach(() => {
        for (const dir of tempDirs.splice(0)) {
            rmSync(dir, { recursive: true, force: true });
        }
    });

    it("normalizes convenience networking and firewall sections", () => {
        const config = validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc1",
            networking: { vpc: true, domain: "example.com" },
            firewall: {
                inbound: [{ protocol: "tcp", ports: "80", sources: ["0.0.0.0/0"] }],
                outbound: [{ protocol: "tcp", ports: "all", destinations: ["0.0.0.0/0"] }]
            }
        });

        const resources = normalizeResources(config);
        expect(resources.vpcs?.[0]?.name).toBe("digitalocean-vpc");
        expect(resources.domains?.[0]?.name).toBe("example.com");
        expect(resources.firewalls?.[0]?.name).toBe("digitalocean-firewall");
    });

    it("creates declared resources in dependency order", async () => {
        const { createTag } = await import("../providers/digitalocean/tags/tags.js");
        const { createVPC } = await import("../providers/digitalocean/vpc/vpc.js");
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        const { createFireWall } = await import("../providers/digitalocean/firewall/firewall.js");
        const { createDomain, createDomainRecord } = await import("../providers/digitalocean/networking/domains.js");

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    tags: ["prod"],
                    ssh_keys: [{ name: "laptop", public_key: "ssh-ed25519 AAAA" }],
                    vpcs: [{ name: "main", ip_range: "10.10.0.0/16" }],
                    droplets: [
                        {
                            name: "web-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64",
                            vpc: "main"
                        }
                    ],
                    firewalls: [
                        {
                            name: "web",
                            droplets: ["web-01"],
                            inbound: [{ protocol: "tcp", ports: "443", sources: ["0.0.0.0/0"] }]
                        }
                    ],
                    domains: [
                        {
                            name: "example.com",
                            records: [{ type: "A", name: "@", data: "203.0.113.10" }]
                        }
                    ]
                }
            })
        );

        expect(createTag).toHaveBeenCalledWith("prod");
        expect(createVPC).toHaveBeenCalled();
        expect(createDroplet).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "web-01",
                region: "nyc1",
                vpc_uuid: "vpc-1",
                ssh_keys: [7]
            })
        );
        expect(createFireWall).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "web",
                droplet_ids: [99],
                inbound_rules: [
                    { protocol: "tcp", ports: "443", sources: { addresses: ["0.0.0.0/0"] } }
                ]
            })
        );
        expect(createDomain).toHaveBeenCalledWith({ name: "example.com", ip_address: undefined });
        expect(createDomainRecord).toHaveBeenCalled();
        expect(result.droplets[0]?.id).toBe(99);
        expect(result.warnings).toEqual([]);
    });

    it("normalizes convenience firewall ports before calling DigitalOcean", async () => {
        const { createFireWall } = await import("../providers/digitalocean/firewall/firewall.js");

        await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    firewalls: [
                        {
                            name: "web",
                            inbound: [
                                { protocol: "tcp", ports: "22", sources: ["203.0.113.10/32"] },
                                { protocol: "tcp", ports: "80,443", sources: ["0.0.0.0/0"] },
                                { protocol: "tcp", ports: "8000-9000", sources: ["10.0.0.0/8"] },
                                { protocol: "icmp", ports: "all", sources: ["0.0.0.0/0"] }
                            ],
                            outbound: [
                                { protocol: "tcp", ports: "all", destinations: ["0.0.0.0/0"] },
                                { protocol: "udp", ports: "*", destinations: ["0.0.0.0/0"] },
                                { protocol: "icmp", destinations: ["0.0.0.0/0"] }
                            ]
                        }
                    ]
                }
            })
        );

        expect(createFireWall).toHaveBeenCalledWith({
            name: "web",
            droplet_ids: [],
            tags: undefined,
            inbound_rules: [
                { protocol: "tcp", ports: "22", sources: { addresses: ["203.0.113.10/32"] } },
                { protocol: "tcp", ports: "80", sources: { addresses: ["0.0.0.0/0"] } },
                { protocol: "tcp", ports: "443", sources: { addresses: ["0.0.0.0/0"] } },
                { protocol: "tcp", ports: "8000-9000", sources: { addresses: ["10.0.0.0/8"] } },
                { protocol: "icmp", sources: { addresses: ["0.0.0.0/0"] } }
            ],
            outbound_rules: [
                { protocol: "tcp", ports: "1-65535", destinations: { addresses: ["0.0.0.0/0"] } },
                { protocol: "udp", ports: "1-65535", destinations: { addresses: ["0.0.0.0/0"] } },
                { protocol: "icmp", destinations: { addresses: ["0.0.0.0/0"] } }
            ]
        });
    });

    it("applies a classic DropletBlueprint document", async () => {
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        await applyGrapeConfig(
            validateGrapeConfig({
                grapevine: "1.0",
                provider: "digitalocean",
                blueprint: {
                    name: "create-single-droplet",
                    droplet: {
                        name: "from-blueprint",
                        region: "nyc3",
                        size: "s-1vcpu-1gb",
                        image: "ubuntu-24-04-x64"
                    }
                }
            })
        );
        expect(createDroplet).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "from-blueprint",
                region: "nyc3"
            })
        );
    });

    it("writes a generated private key, reports the path, and omits key material from apply output", async () => {
        const { createSSHKey, uploadSSHKey } = await import("../providers/digitalocean/ssh/ssh.js");
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        const dir = mkdtempSync(path.join(tmpdir(), "grape-apply-ssh-"));
        tempDirs.push(dir);
        const keyPath = path.join(dir, "id_grapevine");
        const generated = generatedKeyPair("grapevine");
        vi.mocked(createSSHKey).mockReturnValue(generated);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    ssh_keys: [{ name: "grapevine", generate: true, private_key_path: keyPath }],
                    droplets: [
                        {
                            name: "web-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64"
                        }
                    ]
                }
            })
        );

        expect(uploadSSHKey).toHaveBeenCalledWith({
            name: "grapevine",
            public_key: generated.publicKey
        });
        expect(createDroplet).toHaveBeenCalledWith(
            expect.objectContaining({
                ssh_keys: [7]
            })
        );
        expect(result.ssh_keys[0]?.private_key_path).toBe(keyPath);
        expect(result.private_key_paths).toEqual([keyPath]);
        expect(result.warnings).toEqual([`Generated SSH private key for "grapevine" saved to ${keyPath}`]);
        expect(statSync(keyPath).isFile()).toBe(true);
        // Windows does not expose POSIX permission bits through stat.mode.
        if (process.platform !== "win32") {
            expect(statSync(keyPath).mode & 0o777).toBe(0o600);
        }
        expect(readFileSync(keyPath, "utf8")).toMatch(/^-----BEGIN OPENSSH PRIVATE KEY-----/);

        const serialized = JSON.stringify(result);
        const parsed = JSON.parse(serialized) as {
            private_key_paths: string[];
            ssh_keys: Array<{ private_key_path?: string }>;
        };
        expect(parsed.private_key_paths).toEqual([keyPath]);
        expect(parsed.ssh_keys[0]?.private_key_path).toBe(keyPath);
        const privateKeyBody = generated.keys.privateKey
            .split("\n")
            .filter((line) => line && !line.startsWith("-----"))
            .join("");
        expect(serialized).not.toContain(privateKeyBody.slice(0, 64));
        expect(serialized).not.toContain("BEGIN PRIVATE KEY");
        expect(serialized).not.toContain("BEGIN OPENSSH PRIVATE KEY");
        expect(serialized).not.toMatch(/-----BEGIN[A-Z ]*PRIVATE/);
    });

    it("defaults generated private keys to .grape/ssh/<name> under cwd", async () => {
        const { createSSHKey } = await import("../providers/digitalocean/ssh/ssh.js");
        const dir = mkdtempSync(path.join(tmpdir(), "grape-apply-default-ssh-"));
        tempDirs.push(dir);
        const generated = generatedKeyPair("grapevine");
        vi.mocked(createSSHKey).mockReturnValue(generated);
        const cwdSpy = vi.spyOn(process, "cwd").mockReturnValue(dir);

        try {
            const result = await applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        ssh_keys: [{ name: "grapevine", generate: true }]
                    }
                })
            );
            const expected = path.join(dir, ".grape", "ssh", "grapevine");
            expect(result.private_key_paths).toEqual([expected]);
            expect(statSync(expected).isFile()).toBe(true);
            if (process.platform !== "win32") {
                expect(statSync(expected).mode & 0o777).toBe(0o600);
            }
        } finally {
            cwdSpy.mockRestore();
        }
    });

    it("does not write a private key when uploading an existing public_key", async () => {
        const { createSSHKey } = await import("../providers/digitalocean/ssh/ssh.js");
        const dir = mkdtempSync(path.join(tmpdir(), "grape-apply-existing-ssh-"));
        tempDirs.push(dir);
        const cwdSpy = vi.spyOn(process, "cwd").mockReturnValue(dir);

        try {
            const result = await applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        ssh_keys: [{ name: "laptop", public_key: "ssh-ed25519 AAAA" }]
                    }
                })
            );
            expect(createSSHKey).not.toHaveBeenCalled();
            expect(result.private_key_paths).toEqual([]);
            expect(result.ssh_keys[0]?.private_key_path).toBeUndefined();
            expect(result.warnings).toEqual([]);
        } finally {
            cwdSpy.mockRestore();
        }
    });

    it("creates managed databases and injects stack user_data without leaking secrets in the result", async () => {
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        const { createDatabase } = await import("../providers/digitalocean/databases/databases.js");

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    vpcs: [{ name: "kiwipress", ip_range: "10.80.0.0/16" }],
                    databases: [
                        {
                            name: "kiwipress-mysql",
                            engine: "mysql",
                            size: "db-s-1vcpu-1gb",
                            vpc: "kiwipress",
                            connection_env: {
                                host: "WORDPRESS_DB_HOST",
                                user: "WORDPRESS_DB_USER",
                                password: "WORDPRESS_DB_PASSWORD",
                                database: "WORDPRESS_DB_NAME"
                            }
                        }
                    ],
                    droplets: [
                        {
                            name: "kp-01",
                            size: "s-2vcpu-4gb",
                            image: "ubuntu-24-04-x64",
                            vpc: "kiwipress"
                        }
                    ]
                },
                stack: {
                    name: "kiwipress",
                    droplet: "kp-01",
                    compose: { inline: "services:\n  wordpress:\n    image: wordpress:6.7-php8.2-apache\n" },
                    env: { keys: { WP_URL: "http://wp.example.test" } },
                    health: { url: "http://127.0.0.1/" }
                }
            })
        );

        expect(createDatabase).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "kiwipress-mysql",
                engine: "mysql",
                region: "nyc1",
                private_network_uuid: "vpc-1"
            })
        );
        expect(createDroplet).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "kp-01",
                user_data: expect.stringContaining("#cloud-config")
            })
        );
        const userData = vi.mocked(createDroplet).mock.calls[0]?.[0] as { user_data?: string };
        expect(userData.user_data).toContain("#cloud-config");
        expect(userData.user_data).toContain("write_files");
        expect(userData.user_data).toContain("encoding: b64");
        expect(userData.user_data).toContain("/opt/kiwipress/scripts/bootstrap.sh");

        expect(result.databases[0]).toMatchObject({
            id: "db-1",
            name: "kiwipress-mysql",
            engine: "mysql",
            status: "online",
            host: "private.db.example"
        });
        expect(result.stacks[0]).toMatchObject({
            name: "kiwipress",
            droplet: "kp-01",
            user_data_generated: true
        });
        expect(result.stacks[0]?.steps).toContain("compose-up");

        const serialized = JSON.stringify(result);
        expect(serialized).not.toContain("secret");
        expect(serialized).not.toContain("WORDPRESS_DB_PASSWORD=");
        expect(serialized).not.toMatch(/doadmin:secret/);
    });

    it("reconciles database trusted sources after droplets exist", async () => {
        const { getDatabaseFirewall, updateDatabaseFirewall } = await import(
            "../providers/digitalocean/databases/databases.js"
        );
        vi.mocked(getDatabaseFirewall).mockClear();
        vi.mocked(updateDatabaseFirewall).mockClear();
        vi.mocked(getDatabaseFirewall).mockResolvedValueOnce([]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    vpcs: [{ name: "main", ip_range: "10.10.0.0/16" }],
                    databases: [
                        {
                            name: "db",
                            engine: "pg",
                            size: "db-s-1vcpu-1gb",
                            vpc: "main",
                            trusted_sources: [
                                { type: "tag", value: "citrode" },
                                { type: "droplet", value: "web-01" }
                            ]
                        }
                    ],
                    droplets: [
                        {
                            name: "web-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64",
                            vpc: "main"
                        }
                    ]
                }
            })
        );

        expect(getDatabaseFirewall).toHaveBeenCalledWith("db-1");
        expect(updateDatabaseFirewall).toHaveBeenCalledWith("db-1", [
            { type: "tag", value: "citrode" },
            { type: "droplet", value: "99" }
        ]);
        expect(result.warnings).toContain('Updated database "db" trusted sources (2 rule(s))');
    });

    it("does not touch a database firewall when trusted_sources is omitted", async () => {
        const { getDatabaseFirewall, updateDatabaseFirewall } = await import(
            "../providers/digitalocean/databases/databases.js"
        );
        vi.mocked(getDatabaseFirewall).mockClear();
        vi.mocked(updateDatabaseFirewall).mockClear();

        await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    databases: [{ name: "db", engine: "pg", size: "db-s-1vcpu-1gb" }]
                }
            })
        );

        expect(getDatabaseFirewall).not.toHaveBeenCalled();
        expect(updateDatabaseFirewall).not.toHaveBeenCalled();
    });

    it("rejects unsafe database trusted sources before creating the database", async () => {
        const { createDatabase } = await import("../providers/digitalocean/databases/databases.js");
        vi.mocked(createDatabase).mockClear();

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        databases: [
                            {
                                name: "db",
                                engine: "pg",
                                size: "db-s-1vcpu-1gb",
                                trusted_sources: [{ type: "ip_addr", value: "0.0.0.0/0" }]
                            }
                        ]
                    }
                })
            )
        ).rejects.toThrow(/cannot be open to the world/);
        expect(createDatabase).not.toHaveBeenCalled();

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        databases: [
                            {
                                name: "db",
                                engine: "pg",
                                size: "db-s-1vcpu-1gb",
                                trusted_sources: [{ type: "droplet", value: "missing" }]
                            }
                        ]
                    }
                })
            )
        ).rejects.toThrow(/not declared in this config/);
        expect(createDatabase).not.toHaveBeenCalled();
    });

    it("passes external secrets mode through apply and runs the script step", async () => {
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        const dir = mkdtempSync(path.join(tmpdir(), "grape-apply-secrets-"));
        tempDirs.push(dir);
        writeFileSync(path.join(dir, "fetch-secrets.sh"), "#!/bin/bash\necho fetched\n", "utf8");

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                security: { secrets: "external" },
                resources: {
                    droplets: [
                        {
                            name: "web-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64"
                        }
                    ]
                },
                stack: {
                    name: "web",
                    droplet: "web-01",
                    compose: { inline: "services: {}\n" },
                    env: { keys: { DOMAIN: "app.example.com" } },
                    secrets: { script: "./fetch-secrets.sh", env_file: ".env.secrets" }
                }
            }),
            { baseDir: dir }
        );

        expect(result.stacks[0]?.steps).toContain("fetch-secrets");
        const dropletPayload = vi.mocked(createDroplet).mock.calls[0]?.[0] as {
            user_data?: string;
        };
        expect(dropletPayload.user_data).toContain("fetch-secrets.sh");
    });

    it("keeps non-secret database connection fields but drops passwords under external secrets", async () => {
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        vi.mocked(createDroplet).mockClear();
        const dir = mkdtempSync(path.join(tmpdir(), "grape-apply-db-secrets-"));
        tempDirs.push(dir);
        writeFileSync(path.join(dir, "fetch-secrets.sh"), "#!/bin/bash\necho fetched\n", "utf8");

        await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                security: { secrets: "external" },
                resources: {
                    vpcs: [{ name: "kiwipress", ip_range: "10.80.0.0/16" }],
                    databases: [
                        {
                            name: "kiwipress-mysql",
                            engine: "mysql",
                            size: "db-s-1vcpu-1gb",
                            vpc: "kiwipress",
                            connection_env: {
                                host: "WORDPRESS_DB_HOST",
                                port: "WORDPRESS_DB_PORT",
                                user: "WORDPRESS_DB_USER",
                                password: "WORDPRESS_DB_PASSWORD",
                                database: "WORDPRESS_DB_NAME"
                            }
                        }
                    ],
                    droplets: [
                        {
                            name: "kp-01",
                            size: "s-2vcpu-4gb",
                            image: "ubuntu-24-04-x64",
                            vpc: "kiwipress"
                        }
                    ]
                },
                stack: {
                    name: "kiwipress",
                    droplet: "kp-01",
                    compose: { inline: "services: {}\n" },
                    env: { keys: { WP_URL: "http://wp.example.test" } },
                    secrets: { script: "./fetch-secrets.sh", env_file: ".env" }
                }
            }),
            { baseDir: dir }
        );

        const payload = vi.mocked(createDroplet).mock.calls[0]?.[0] as { user_data?: string };
        const doc = yaml.load(payload.user_data ?? "") as {
            write_files?: Array<{ path: string; content: string }>;
        };
        const envFile = doc.write_files?.find((file) => file.path === "/opt/kiwipress/.env");
        expect(envFile).toBeDefined();
        const envText = Buffer.from(envFile?.content ?? "", "base64").toString("utf8");

        expect(envText).toContain("WP_URL=http://wp.example.test");
        expect(envText).toContain("WORDPRESS_DB_HOST=private.db.example");
        expect(envText).toContain("WORDPRESS_DB_PORT=25060");
        expect(envText).toContain("WORDPRESS_DB_USER=doadmin");
        expect(envText).toContain("WORDPRESS_DB_NAME=defaultdb");
        expect(envText).not.toContain("WORDPRESS_DB_PASSWORD");
    });

    it("rejects an external secrets stack without a script", async () => {
        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    security: { secrets: "external" },
                    resources: {
                        droplets: [
                            {
                                name: "web-01",
                                size: "s-1vcpu-1gb",
                                image: "ubuntu-24-04-x64"
                            }
                        ]
                    },
                    stack: {
                        droplet: "web-01",
                        compose: { inline: "services: {}\n" }
                    }
                })
            )
        ).rejects.toThrow(/requires stack.secrets.script/);
    });

    it("reuses an existing generated private key file instead of failing", async () => {
        const { createSSHKey, uploadSSHKey } = await import("../providers/digitalocean/ssh/ssh.js");
        const dir = mkdtempSync(path.join(tmpdir(), "grape-apply-reuse-ssh-"));
        tempDirs.push(dir);
        const keyPath = path.join(dir, "kiwipress");
        const generated = generatedKeyPair("kiwipress");
        persistGeneratedPrivateKey(keyPath, generated.keys.privateKey);
        const before = readFileSync(keyPath, "utf8");
        const publicKey = readExistingPrivateKeyPublic(keyPath);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    ssh_keys: [{ name: "kiwipress", generate: true, private_key_path: keyPath }]
                }
            })
        );

        expect(createSSHKey).not.toHaveBeenCalled();
        expect(uploadSSHKey).toHaveBeenCalledWith({
            name: "kiwipress",
            public_key: publicKey
        });
        expect(readFileSync(keyPath, "utf8")).toBe(before);
        expect(result.private_key_paths).toEqual([]);
        expect(result.ssh_keys[0]?.private_key_path).toBe(keyPath);
        expect(result.warnings).toEqual([`Reusing existing private key at ${keyPath}`]);
    });

    it("adopts a unique account SSH key by name and skips upload", async () => {
        const { uploadSSHKey, listSSHKeys } = await import("../providers/digitalocean/ssh/ssh.js");
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        vi.mocked(listSSHKeys).mockResolvedValueOnce([
            {
                id: 42,
                name: "kiwipress",
                fingerprint: "aa:bb",
                public_key: "ssh-ed25519 AAAA"
            }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    ssh_keys: [{ name: "kiwipress", public_key: "ssh-ed25519 AAAA" }],
                    droplets: [
                        {
                            name: "kiwipress-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64"
                        }
                    ]
                }
            })
        );

        expect(uploadSSHKey).not.toHaveBeenCalled();
        expect(createDroplet).toHaveBeenCalledWith(expect.objectContaining({ ssh_keys: [42] }));
        expect(result.ssh_keys[0]?.id).toBe(42);
        expect(result.warnings).toEqual(['Adopting existing SSH key "kiwipress" (id 42)']);
    });

    it("prefers fingerprint when a reused local key matches an account key", async () => {
        const { uploadSSHKey, listSSHKeys } = await import("../providers/digitalocean/ssh/ssh.js");
        const dir = mkdtempSync(path.join(tmpdir(), "grape-apply-fp-ssh-"));
        tempDirs.push(dir);
        const keyPath = path.join(dir, "kiwipress");
        const generated = generatedKeyPair("kiwipress");
        persistGeneratedPrivateKey(keyPath, generated.keys.privateKey);
        const publicKey = readExistingPrivateKeyPublic(keyPath);
        if (!publicKey) {
            throw new Error("expected derived public key");
        }
        vi.mocked(listSSHKeys).mockResolvedValueOnce([
            {
                id: 11,
                name: "kiwipress",
                fingerprint: "00:11",
                public_key: "ssh-ed25519 OTHER"
            },
            {
                id: 22,
                name: "leftover",
                fingerprint: "ff:ee",
                public_key: publicKey
            }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    ssh_keys: [{ name: "kiwipress", generate: true, private_key_path: keyPath }]
                }
            })
        );

        expect(uploadSSHKey).not.toHaveBeenCalled();
        expect(result.ssh_keys[0]?.id).toBe(22);
        expect(result.warnings).toEqual([
            `Reusing existing private key at ${keyPath}`,
            'Adopting existing SSH key "leftover" (id 22)'
        ]);
    });

    it("fails when multiple account SSH keys share the blueprint name", async () => {
        const { listSSHKeys } = await import("../providers/digitalocean/ssh/ssh.js");
        vi.mocked(listSSHKeys).mockResolvedValueOnce([
            { id: 11, name: "kiwipress", fingerprint: "aa", public_key: "ssh-ed25519 A" },
            { id: 22, name: "kiwipress", fingerprint: "bb", public_key: "ssh-ed25519 B" }
        ]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc3",
                    resources: {
                        ssh_keys: [{ name: "kiwipress", public_key: "ssh-ed25519 AAAA" }]
                    }
                })
            )
        ).rejects.toThrow(/SSH key "kiwipress" is ambiguous: 2 live resources named "kiwipress" \(ids: 11, 22\)/);
    });

    it("adopts a unique VPC in the target region and skips create", async () => {
        const { createVPC, listAllVPCs } = await import("../providers/digitalocean/vpc/vpc.js");
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        vi.mocked(listAllVPCs).mockResolvedValueOnce([
            {
                id: "vpc-live",
                name: "kiwipress",
                description: "",
                region: "nyc3",
                ip_range: "10.80.0.0/16",
                default: false,
                urn: "do:vpc:vpc-live",
                created_at: ""
            }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    vpcs: [{ name: "kiwipress", ip_range: "10.80.0.0/16" }],
                    droplets: [
                        {
                            name: "kiwipress-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64",
                            vpc: "kiwipress"
                        }
                    ]
                }
            })
        );

        expect(createVPC).not.toHaveBeenCalled();
        expect(createDroplet).toHaveBeenCalledWith(expect.objectContaining({ vpc_uuid: "vpc-live" }));
        expect(result.vpcs[0]?.id).toBe("vpc-live");
        expect(result.warnings).toEqual(['Adopting existing VPC "kiwipress" (id vpc-live)']);
    });

    it("fails when a VPC name exists only in another region", async () => {
        const { listAllVPCs } = await import("../providers/digitalocean/vpc/vpc.js");
        vi.mocked(listAllVPCs).mockResolvedValueOnce([
            {
                id: "vpc-sfo",
                name: "kiwipress",
                description: "",
                region: "sfo3",
                ip_range: "10.80.0.0/16",
                default: false,
                urn: "do:vpc:vpc-sfo",
                created_at: ""
            }
        ]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc3",
                    resources: {
                        vpcs: [{ name: "kiwipress", ip_range: "10.80.0.0/16" }]
                    }
                })
            )
        ).rejects.toThrow(/VPC "kiwipress" exists in region "sfo3" \(id vpc-sfo\), not "nyc3"/);
    });

    it("fails when multiple VPCs share the blueprint name", async () => {
        const { listAllVPCs } = await import("../providers/digitalocean/vpc/vpc.js");
        vi.mocked(listAllVPCs).mockResolvedValueOnce([
            {
                id: "vpc-a",
                name: "kiwipress",
                description: "",
                region: "nyc3",
                ip_range: "10.80.0.0/16",
                default: false,
                urn: "do:vpc:vpc-a",
                created_at: ""
            },
            {
                id: "vpc-b",
                name: "kiwipress",
                description: "",
                region: "nyc3",
                ip_range: "10.81.0.0/16",
                default: false,
                urn: "do:vpc:vpc-b",
                created_at: ""
            }
        ]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc3",
                    resources: {
                        vpcs: [{ name: "kiwipress", ip_range: "10.80.0.0/16" }]
                    }
                })
            )
        ).rejects.toThrow(/VPC "kiwipress" is ambiguous: 2 live resources named "kiwipress" \(ids: vpc-a, vpc-b\)/);
    });

    it("adopts a droplet past the first 20 list entries and skips create", async () => {
        const { createDroplet, listAllDroplets } = await import("../providers/digitalocean/droplet/droplet.js");
        const liveDroplets = Array.from({ length: 24 }, (_, index) => ({
            id: 1000 + index,
            name: `other-${index}`,
            memory: 1024,
            status: "active",
            image: {},
            size: {}
        }));
        liveDroplets.push({
            id: 2025,
            name: "web-01",
            memory: 1024,
            status: "active",
            image: {},
            size: {}
        });
        vi.mocked(listAllDroplets).mockResolvedValueOnce(liveDroplets);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    droplets: [{ name: "web-01", size: "s-1vcpu-1gb", image: "ubuntu-24-04-x64" }]
                }
            })
        );

        expect(createDroplet).not.toHaveBeenCalled();
        expect(result.droplets[0]).toMatchObject({ id: 2025, name: "web-01" });
    });

    it("adopts a unique droplet and firewall and skips create", async () => {
        const { createDroplet, listAllDroplets } = await import("../providers/digitalocean/droplet/droplet.js");
        const { createFireWall, listAllFirewalls } = await import("../providers/digitalocean/firewall/firewall.js");
        vi.mocked(listAllDroplets).mockResolvedValueOnce([
            {
                id: 321,
                name: "kiwipress-01",
                memory: 1024,
                status: "active",
                image: {},
                size: {}
            }
        ]);
        vi.mocked(listAllFirewalls).mockResolvedValueOnce([
            {
                id: "fw-live",
                name: "kiwipress",
                status: "succeeded",
                droplet_ids: [321],
                tags: [],
                inbound_rules: [
                    {
                        protocol: "tcp",
                        ports: "22",
                        sources: { addresses: ["0.0.0.0/0"] }
                    }
                ],
                outbound_rules: []
            }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    droplets: [
                        {
                            name: "kiwipress-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64"
                        }
                    ],
                    firewalls: [
                        {
                            name: "kiwipress",
                            droplets: ["kiwipress-01"],
                            inbound: [{ protocol: "tcp", ports: "22", sources: ["0.0.0.0/0"] }]
                        }
                    ]
                }
            })
        );

        expect(createDroplet).not.toHaveBeenCalled();
        expect(createFireWall).not.toHaveBeenCalled();
        expect(result.droplets[0]?.id).toBe(321);
        expect(result.firewalls[0]).toEqual({ id: "fw-live", name: "kiwipress" });
        expect(result.warnings).toEqual([
            'Adopting existing droplet "kiwipress-01" (id 321); skipping create',
            'Adopting existing firewall "kiwipress" (id fw-live); skipping create'
        ]);
    });

    it("attaches a newly created firewall to an adopted droplet", async () => {
        const { createDroplet, listAllDroplets } = await import("../providers/digitalocean/droplet/droplet.js");
        const { createFireWall } = await import("../providers/digitalocean/firewall/firewall.js");
        vi.mocked(listAllDroplets).mockResolvedValueOnce([
            {
                id: 321,
                name: "kiwipress-01",
                memory: 1024,
                status: "active",
                image: {},
                size: {}
            }
        ]);

        await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    droplets: [
                        {
                            name: "kiwipress-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64"
                        }
                    ],
                    firewalls: [
                        {
                            name: "kiwipress",
                            droplets: ["kiwipress-01"],
                            inbound: [{ protocol: "tcp", ports: "22", sources: ["0.0.0.0/32"] }]
                        }
                    ]
                }
            })
        );

        expect(createDroplet).not.toHaveBeenCalled();
        expect(createFireWall).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "kiwipress",
                droplet_ids: [321]
            })
        );
    });

    it("updates an existing firewall when its rules differ and does not create another", async () => {
        const { createFireWall, listAllFirewalls, updateFirewall } = await import(
            "../providers/digitalocean/firewall/firewall.js"
        );
        const { listAllDroplets } = await import("../providers/digitalocean/droplet/droplet.js");
        vi.mocked(listAllDroplets).mockResolvedValueOnce([
            {
                id: 321,
                name: "kiwipress-01",
                memory: 1024,
                status: "active",
                image: {},
                size: {}
            }
        ]);
        vi.mocked(listAllFirewalls).mockResolvedValueOnce([
            {
                id: "fw-live",
                name: "kiwipress",
                status: "succeeded",
                droplet_ids: [321],
                tags: [],
                inbound_rules: [
                    {
                        protocol: "tcp",
                        ports: "22",
                        sources: { addresses: ["203.0.113.10/32"] }
                    }
                ],
                outbound_rules: []
            }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    droplets: [
                        {
                            name: "kiwipress-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64"
                        }
                    ],
                    firewalls: [
                        {
                            name: "kiwipress",
                            droplets: ["kiwipress-01"],
                            inbound: [
                                { protocol: "tcp", ports: "22", sources: ["203.0.113.11/32"] }
                            ]
                        }
                    ]
                }
            })
        );

        expect(createFireWall).not.toHaveBeenCalled();
        expect(updateFirewall).toHaveBeenCalledWith(
            "fw-live",
            expect.objectContaining({
                name: "kiwipress",
                droplet_ids: [321],
                inbound_rules: [
                    {
                        protocol: "tcp",
                        ports: "22",
                        sources: { addresses: ["203.0.113.11/32"] }
                    }
                ]
            })
        );
        expect(result.firewalls[0]).toEqual({ id: "fw-live", name: "kiwipress" });
        expect(result.warnings).toContain(
            'Updated existing firewall "kiwipress" (id fw-live); rules differ'
        );
    });

    it("preserves existing firewall attachments when the recipe omits them", async () => {
        const { createFireWall, listAllFirewalls, updateFirewall } = await import(
            "../providers/digitalocean/firewall/firewall.js"
        );
        vi.mocked(listAllFirewalls).mockResolvedValueOnce([
            {
                id: "fw-live",
                name: "kiwipress",
                status: "succeeded",
                droplet_ids: [321],
                tags: ["prod"],
                inbound_rules: [],
                outbound_rules: []
            }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    firewalls: [{ name: "kiwipress" }]
                }
            })
        );

        expect(createFireWall).not.toHaveBeenCalled();
        expect(updateFirewall).not.toHaveBeenCalled();
        expect(result.firewalls[0]).toEqual({ id: "fw-live", name: "kiwipress" });
        expect(result.warnings).toContain(
            'Adopting existing firewall "kiwipress" (id fw-live); skipping create'
        );
    });

    it("rejects a firewall that references an unknown same-apply droplet", async () => {
        const { createFireWall } = await import("../providers/digitalocean/firewall/firewall.js");

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc3",
                    resources: {
                        firewalls: [{ name: "web", droplets: ["missing"] }]
                    }
                })
            )
        ).rejects.toThrow(/Firewall "web" references droplet "missing"/);
        expect(createFireWall).not.toHaveBeenCalled();
    });

    it("adopts unique projects, volumes, and clusters and creates the rest", async () => {
        const { createProject, listProjects } = await import("../providers/digitalocean/projects/projects.js");
        const { createVolume, listVolumes } = await import("../providers/digitalocean/volumes/volumes.js");
        const { createKubernetesCluster, listKubernetesClusters } = await import(
            "../providers/digitalocean/kubernetes/kubernetes.js"
        );
        vi.mocked(listProjects).mockResolvedValueOnce([
            { id: "proj-live", name: "platform", purpose: "Other", is_default: false }
        ]);
        vi.mocked(listVolumes).mockResolvedValueOnce([
            { id: "vol-live", name: "data", region: { slug: "nyc3" }, size_gigabytes: 10 }
        ]);
        vi.mocked(listKubernetesClusters).mockResolvedValueOnce([]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    projects: [{ name: "platform" }, { name: "new-project", environment: "Production" }],
                    vpcs: [{ name: "app", ip_range: "10.20.0.0/16" }],
                    volumes: [
                        { name: "data", size_gigabytes: 10 },
                        { name: "logs", size_gigabytes: 20, filesystem_type: "ext4" }
                    ],
                    kubernetes_clusters: [
                        {
                            name: "app",
                            version: "1.31.1-do.0",
                            vpc: "app",
                            node_pools: [{ name: "workers", size: "s-2vcpu-4gb", count: 2 }]
                        }
                    ]
                }
            })
        );

        expect(createProject).toHaveBeenCalledTimes(1);
        expect(createProject).toHaveBeenCalledWith({
            name: "new-project",
            description: undefined,
            purpose: undefined,
            environment: "Production"
        });
        expect(createVolume).toHaveBeenCalledTimes(1);
        expect(createVolume).toHaveBeenCalledWith(
            expect.objectContaining({ name: "logs", region: "nyc3", size_gigabytes: 20, filesystem_type: "ext4" })
        );
        expect(createKubernetesCluster).toHaveBeenCalledWith({
            name: "app",
            region: "nyc3",
            version: "1.31.1-do.0",
            vpc_uuid: "vpc-1",
            tags: undefined,
            node_pools: [{ name: "workers", size: "s-2vcpu-4gb", count: 2 }]
        });
        expect(result.projects.map((project) => project.id)).toEqual(["proj-live", "proj-1"]);
        expect(result.volumes.map((volume) => volume.id)).toEqual(["vol-live", "vol-1"]);
        expect(result.kubernetes_clusters[0]).toMatchObject({ id: "k8s-1", name: "app", status: "provisioning" });
    });

    it("adopts an existing tag and domain and creates only missing DNS records", async () => {
        const { createTag, listAllTags } = await import("../providers/digitalocean/tags/tags.js");
        const { createDomain, createDomainRecord, listAllDomains, listAllDomainRecords } = await import(
            "../providers/digitalocean/networking/domains.js"
        );
        vi.mocked(listAllTags).mockResolvedValueOnce([{ name: "prod" }]);
        vi.mocked(listAllDomains).mockResolvedValueOnce([{ name: "example.com" }]);
        vi.mocked(listAllDomainRecords).mockResolvedValueOnce([
            { id: 1, type: "A", name: "@", data: "203.0.113.10" }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    tags: ["prod"],
                    domains: [
                        {
                            name: "example.com",
                            records: [
                                { type: "A", name: "@", data: "203.0.113.10" },
                                { type: "CNAME", name: "www", data: "example.com" }
                            ]
                        }
                    ]
                }
            })
        );

        expect(createTag).not.toHaveBeenCalled();
        expect(createDomain).not.toHaveBeenCalled();
        expect(createDomainRecord).toHaveBeenCalledTimes(1);
        expect(createDomainRecord).toHaveBeenCalledWith("example.com", {
            type: "CNAME",
            name: "www",
            data: "example.com"
        });
        expect(result.tags).toEqual(["prod"]);
        expect(result.domains).toEqual([{ name: "example.com", records: 2 }]);
        expect(result.warnings).toEqual([
            'Adopting existing tag "prod"; skipping create',
            'Adopting existing domain "example.com"; creating only missing records'
        ]);
    });

    it("retries a partial DNS apply without duplicating the domain or existing records", async () => {
        const { createDomain, createDomainRecord, listAllDomains, listAllDomainRecords } = await import(
            "../providers/digitalocean/networking/domains.js"
        );
        vi.mocked(listAllDomains).mockResolvedValueOnce([{ name: "example.com" }]);
        vi.mocked(listAllDomainRecords).mockResolvedValueOnce([
            { id: 1, type: "A", name: "@", data: "203.0.113.10" }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    domains: [
                        {
                            name: "example.com",
                            records: [
                                { type: "A", name: "@", data: "203.0.113.10" },
                                { type: "A", name: "www", data: "203.0.113.10" }
                            ]
                        }
                    ]
                }
            })
        );

        expect(createDomain).not.toHaveBeenCalled();
        expect(createDomainRecord).toHaveBeenCalledTimes(1);
        expect(createDomainRecord).toHaveBeenCalledWith("example.com", {
            type: "A",
            name: "www",
            data: "203.0.113.10"
        });
        expect(result.domains).toEqual([{ name: "example.com", records: 2 }]);
    });

    it("still attaches object-tag resources when the tag is adopted", async () => {
        const { createTag, listAllTags, tagResource } = await import("../providers/digitalocean/tags/tags.js");
        vi.mocked(listAllTags).mockResolvedValueOnce([{ name: "prod" }]);
        const resources = [{ resource_id: "123", resource_type: "droplet" }];

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    tags: [{ name: "prod", resources }]
                }
            })
        );

        expect(createTag).not.toHaveBeenCalled();
        expect(tagResource).toHaveBeenCalledWith("prod", resources);
        expect(result.tags).toEqual(["prod"]);
    });

    it("updates the sole live record when the same DNS name has different data", async () => {
        const { createDomainRecord, listAllDomains, listAllDomainRecords, updateDomainRecord } = await import(
            "../providers/digitalocean/networking/domains.js"
        );
        vi.mocked(listAllDomains).mockResolvedValueOnce([{ name: "example.com" }]);
        vi.mocked(listAllDomainRecords).mockResolvedValueOnce([
            { id: 1, type: "A", name: "www", data: "203.0.113.10", ttl: 1800 }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    domains: [
                        {
                            name: "example.com",
                            records: [{ type: "A", name: "www", data: "203.0.113.11" }]
                        }
                    ]
                }
            })
        );

        expect(updateDomainRecord).toHaveBeenCalledWith("example.com", 1, {
            type: "A",
            name: "www",
            data: "203.0.113.11",
            priority: undefined,
            port: undefined,
            ttl: 1800,
            weight: undefined,
            flags: undefined,
            tag: undefined
        });
        expect(createDomainRecord).not.toHaveBeenCalled();
        expect(result.domains).toEqual([{ name: "example.com", records: 1 }]);
    });

    it("fails when multiple live records share the same DNS type and name", async () => {
        const { listAllDomains, listAllDomainRecords } = await import(
            "../providers/digitalocean/networking/domains.js"
        );
        vi.mocked(listAllDomains).mockResolvedValueOnce([{ name: "example.com" }]);
        vi.mocked(listAllDomainRecords).mockResolvedValueOnce([
            { id: 1, type: "A", name: "www", data: "203.0.113.10" },
            { id: 2, type: "A", name: "www", data: "203.0.113.11" }
        ]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        domains: [
                            {
                                name: "example.com",
                                records: [{ type: "A", name: "www", data: "203.0.113.12" }]
                            }
                        ]
                    }
                })
            )
        ).rejects.toThrow(/is ambiguous: 2 live records share type and name/);
    });

    it("rejects two declared records with the same DNS type and name", async () => {
        const { listAllDomains, listAllDomainRecords } = await import(
            "../providers/digitalocean/networking/domains.js"
        );
        vi.mocked(listAllDomains).mockResolvedValueOnce([{ name: "example.com" }]);
        vi.mocked(listAllDomainRecords).mockResolvedValueOnce([]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        domains: [
                            {
                                name: "example.com",
                                records: [
                                    { type: "A", name: "www", data: "203.0.113.10" },
                                    { type: "A", name: "www", data: "203.0.113.11" }
                                ]
                            }
                        ]
                    }
                })
            )
        ).rejects.toThrow(/declares multiple A records named "www"/);
    });

    it("does not duplicate the apex A record created by ip_address", async () => {
        const { createDomain, createDomainRecord, listAllDomains, listAllDomainRecords } = await import(
            "../providers/digitalocean/networking/domains.js"
        );
        vi.mocked(listAllDomains).mockResolvedValueOnce([]);
        vi.mocked(listAllDomainRecords).mockResolvedValueOnce([]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    domains: [
                        {
                            name: "example.com",
                            ip_address: "203.0.113.10",
                            records: [
                                { type: "A", name: "@", data: "203.0.113.10" },
                                { type: "CNAME", name: "www", data: "example.com." }
                            ]
                        }
                    ]
                }
            })
        );

        expect(createDomain).toHaveBeenCalledWith({
            name: "example.com",
            ip_address: "203.0.113.10"
        });
        expect(createDomainRecord).toHaveBeenCalledTimes(1);
        expect(createDomainRecord).toHaveBeenCalledWith("example.com", {
            type: "CNAME",
            name: "www",
            data: "example.com."
        });
        expect(result.domains).toEqual([{ name: "example.com", records: 2 }]);
    });

    it("warns when an adopted domain had ip_address configured", async () => {
        const { createDomain, listAllDomains } = await import("../providers/digitalocean/networking/domains.js");
        vi.mocked(listAllDomains).mockResolvedValueOnce([{ name: "example.com" }]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    domains: [{ name: "example.com", ip_address: "203.0.113.10" }]
                }
            })
        );

        expect(createDomain).not.toHaveBeenCalled();
        expect(result.warnings).toContain('Domain "example.com" already exists; ip_address was not applied');
    });

    it("resolves a same-apply volume name into the droplet volumes payload", async () => {
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        const { createVolume } = await import("../providers/digitalocean/volumes/volumes.js");
        vi.mocked(createVolume).mockResolvedValueOnce({
            id: "vol-1",
            name: "data",
            region: { slug: "nyc1" },
            size_gigabytes: 10
        });

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    volumes: [{ name: "data", size_gigabytes: 10 }],
                    droplets: [
                        {
                            name: "web-01",
                            size: "s-1vcpu-1gb",
                            image: "ubuntu-24-04-x64",
                            volumes: ["data"]
                        }
                    ]
                }
            })
        );

        expect(createDroplet).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "web-01",
                volumes: ["vol-1"]
            })
        );
        expect(result.volumes).toEqual([{ id: "vol-1", name: "data", region: "nyc1" }]);
    });

    it("rejects a droplet volume reference that is neither known nor a volume id", async () => {
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        droplets: [
                            {
                                name: "web-01",
                                size: "s-1vcpu-1gb",
                                image: "ubuntu-24-04-x64",
                                volumes: ["missing"]
                            }
                        ]
                    }
                })
            )
        ).rejects.toThrow(/references volume "missing"/);
        expect(createDroplet).not.toHaveBeenCalled();
    });

    it("creates and assigns a reserved IP to a same-apply droplet", async () => {
        const { createReservedIp } = await import("../providers/digitalocean/reserved-ips/reserved-ips.js");
        const { getDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    droplets: [{ name: "web-01", size: "s-1vcpu-1gb", image: "ubuntu-24-04-x64" }],
                    reserved_ips: [{ assign_to: "web-01" }]
                }
            })
        );

        expect(getDroplet).toHaveBeenCalledWith(99);
        expect(createReservedIp).toHaveBeenCalledWith({ droplet_id: 99 });
        expect(result.reserved_ips).toEqual([
            { ip: "203.0.113.50", region: "nyc1", droplet_id: 99 }
        ]);
    });

    it("adopts an explicit reserved IP and assigns it to a same-apply droplet", async () => {
        const { assignReservedIp, createReservedIp, listReservedIps } = await import(
            "../providers/digitalocean/reserved-ips/reserved-ips.js"
        );
        vi.mocked(listReservedIps).mockResolvedValueOnce([
            { ip: "203.0.113.60", region: { slug: "nyc1" } }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    droplets: [{ name: "web-01", size: "s-1vcpu-1gb", image: "ubuntu-24-04-x64" }],
                    reserved_ips: [{ ip: "203.0.113.60", assign_to: "web-01" }]
                }
            })
        );

        expect(assignReservedIp).toHaveBeenCalledWith("203.0.113.60", 99);
        expect(createReservedIp).not.toHaveBeenCalled();
        expect(result.reserved_ips).toEqual([
            { ip: "203.0.113.60", region: "nyc1", droplet_id: 99 }
        ]);
    });

    it("adopts a reserved IP by its assigned droplet on a second run", async () => {
        const { assignReservedIp, createReservedIp, listReservedIps } = await import(
            "../providers/digitalocean/reserved-ips/reserved-ips.js"
        );
        const { createDroplet, listAllDroplets } = await import("../providers/digitalocean/droplet/droplet.js");
        vi.mocked(listAllDroplets).mockResolvedValueOnce([
            { id: 99, name: "web-01", memory: 1024, status: "active", image: {}, size: {} }
        ]);
        vi.mocked(listReservedIps).mockResolvedValueOnce([
            { ip: "203.0.113.60", region: { slug: "nyc1" }, droplet: { id: 99, name: "web-01" } }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    droplets: [{ name: "web-01", size: "s-1vcpu-1gb", image: "ubuntu-24-04-x64" }],
                    reserved_ips: [{ assign_to: "web-01" }]
                }
            })
        );

        expect(createDroplet).not.toHaveBeenCalled();
        expect(createReservedIp).not.toHaveBeenCalled();
        expect(assignReservedIp).not.toHaveBeenCalled();
        expect(result.reserved_ips).toEqual([
            { ip: "203.0.113.60", region: "nyc1", droplet_id: 99 }
        ]);
    });

    it("fails when an explicit reserved IP is not on the account", async () => {
        const { listReservedIps } = await import("../providers/digitalocean/reserved-ips/reserved-ips.js");
        vi.mocked(listReservedIps).mockResolvedValueOnce([]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        reserved_ips: [{ ip: "203.0.113.99" }]
                    }
                })
            )
        ).rejects.toThrow(/Reserved IP "203\.0\.113\.99" was not found/);
    });

    it("refuses to take a reserved IP from another droplet", async () => {
        const { assignReservedIp, listReservedIps } = await import(
            "../providers/digitalocean/reserved-ips/reserved-ips.js"
        );
        vi.mocked(listReservedIps).mockResolvedValueOnce([
            { ip: "203.0.113.60", region: { slug: "nyc1" }, droplet: { id: 123, name: "other" } }
        ]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        droplets: [{ name: "web-01", size: "s-1vcpu-1gb", image: "ubuntu-24-04-x64" }],
                        reserved_ips: [{ ip: "203.0.113.60", assign_to: "web-01" }]
                    }
                })
            )
        ).rejects.toThrow(/Reserved IP 203\.0\.113\.60 is assigned to droplet 123, not 99/);
        expect(assignReservedIp).not.toHaveBeenCalled();
    });

    it("refuses to create an app that already exists by name", async () => {
        const { createApp, listApps } = await import("../providers/digitalocean/apps/apps.js");
        const { createTag } = await import("../providers/digitalocean/tags/tags.js");
        vi.mocked(listApps).mockResolvedValueOnce([{ id: "app-1", spec: { name: "my-app" } }]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        tags: ["prod"],
                        apps: [{ spec: { name: "my-app" } }]
                    }
                })
            )
        ).rejects.toThrow(/App "my-app" already exists \(id app-1\)/);
        expect(createApp).not.toHaveBeenCalled();
        expect(createTag).not.toHaveBeenCalled();
    });

    it("refuses to create a managed database that already exists by name", async () => {
        const { createDatabase, listDatabases } = await import(
            "../providers/digitalocean/databases/databases.js"
        );
        vi.mocked(listDatabases).mockResolvedValueOnce([
            { id: "db-1", name: "db", engine: "pg", status: "online" }
        ]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        databases: [{ name: "db", engine: "pg", size: "db-s-1vcpu-1gb" }]
                    }
                })
            )
        ).rejects.toThrow(/Database "db" already exists \(id db-1\)/);
        expect(createDatabase).not.toHaveBeenCalled();
    });

    it("refuses to create a load balancer that already exists by name", async () => {
        const { createLoadBalancer, listAllLoadBalancers } = await import(
            "../providers/digitalocean/networking/load-balancer.js"
        );
        vi.mocked(listAllLoadBalancers).mockResolvedValueOnce([{ id: "lb-1", name: "web-lb" }]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    region: "nyc1",
                    resources: {
                        load_balancers: [{ name: "web-lb", region: "nyc1" }]
                    }
                })
            )
        ).rejects.toThrow(/Load balancer "web-lb" already exists \(id lb-1\)/);
        expect(createLoadBalancer).not.toHaveBeenCalled();
    });

    it("refuses to create an alert policy that already exists by description and type", async () => {
        const { createAlertPolicy, listAlertPolicies } = await import(
            "../providers/digitalocean/monitoring/monitoring.js"
        );
        vi.mocked(listAlertPolicies).mockResolvedValueOnce([
            {
                uuid: "alert-1",
                alerts: { email: [] },
                description: "High CPU",
                enabled: true,
                type: "v1/insights/droplet/cpu",
                value: 80,
                window: "5m"
            }
        ]);

        await expect(
            applyGrapeConfig(
                validateGrapeConfig({
                    provider: "digitalocean",
                    resources: {
                        alert_policies: [
                            { description: "High CPU", type: "v1/insights/droplet/cpu", value: 80 }
                        ]
                    }
                })
            )
        ).rejects.toThrow(/Alert policy "High CPU \(v1\/insights\/droplet\/cpu\)" already exists/);
        expect(createAlertPolicy).not.toHaveBeenCalled();
    });

    it("passes App Platform passthrough keys through to createApp", async () => {
        const { createApp } = await import("../providers/digitalocean/apps/apps.js");
        vi.mocked(createApp).mockResolvedValueOnce({ id: "app-1", spec: { name: "my-app" } });

        await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc1",
                resources: {
                    apps: [
                        {
                            spec: {
                                name: "my-app",
                                region: "nyc",
                                ingress: { rules: [{ match: { path: { prefix: "/api" } } }] },
                                workers: [{ name: "worker" }],
                                features: ["buildpack-stack=ubuntu-22"],
                                services: [
                                    {
                                        name: "api",
                                        git: {
                                            repo_clone_url: "https://github.com/org/repo.git",
                                            branch: "main"
                                        }
                                    }
                                ]
                            }
                        }
                    ]
                }
            })
        );

        expect(createApp).toHaveBeenCalledWith({
            spec: expect.objectContaining({
                name: "my-app",
                ingress: { rules: [{ match: { path: { prefix: "/api" } } }] },
                workers: [{ name: "worker" }],
                features: ["buildpack-stack=ubuntu-22"]
            })
        });
    });

    it("reconciles a declared Space ACL on re-apply", async () => {
        const { getSpaceAcl, listSpaces, putSpaceAcl } = await import(
            "../providers/digitalocean/spaces/spaces.js"
        );
        vi.mocked(listSpaces).mockResolvedValueOnce([{ name: "site" }]);
        vi.mocked(getSpaceAcl).mockResolvedValueOnce("private");

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    spaces: [{ name: "site", acl: "public-read" }]
                }
            })
        );

        expect(getSpaceAcl).toHaveBeenCalledWith("site", "nyc3", expect.anything());
        expect(putSpaceAcl).toHaveBeenCalledWith("site", "nyc3", "public-read", expect.anything());
        expect(result.spaces[0]).toMatchObject({ name: "site", acl: "public-read" });
        expect(result.warnings).toContainEqual(expect.stringMatching(/Updated ACL for Space "site"/));
    });

    it("leaves an existing Space ACL alone when none is declared", async () => {
        const { getSpaceAcl, listSpaces, putSpaceAcl } = await import(
            "../providers/digitalocean/spaces/spaces.js"
        );
        vi.mocked(listSpaces).mockResolvedValueOnce([{ name: "site" }]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    spaces: [{ name: "site" }]
                }
            })
        );

        expect(getSpaceAcl).not.toHaveBeenCalled();
        expect(putSpaceAcl).not.toHaveBeenCalled();
        expect(result.spaces[0]).toMatchObject({ name: "site" });
    });

    it("imports a custom image and resolves its name on a droplet", async () => {
        const { createCustomImage, listPrivateImages } = await import(
            "../providers/digitalocean/images/images.js"
        );
        const { createDroplet } = await import("../providers/digitalocean/droplet/droplet.js");
        vi.mocked(listPrivateImages).mockResolvedValueOnce([]);
        vi.mocked(createCustomImage).mockResolvedValueOnce({
            id: 500,
            name: "base",
            status: "available"
        });

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    images: [{ name: "base", url: "https://example.com/base.img" }],
                    droplets: [{ name: "web-01", size: "s-1vcpu-1gb", image: "base" }]
                }
            })
        );

        expect(createCustomImage).toHaveBeenCalledWith(
            expect.objectContaining({ name: "base", region: "nyc3", url: "https://example.com/base.img" })
        );
        expect(createDroplet).toHaveBeenCalledWith(expect.objectContaining({ image: 500 }));
        expect(result.images[0]).toMatchObject({ id: 500, name: "base" });
    });

    it("adopts an existing image by name", async () => {
        const { createCustomImage, listPrivateImages } = await import(
            "../providers/digitalocean/images/images.js"
        );
        vi.mocked(listPrivateImages).mockResolvedValueOnce([
            { id: 7, name: "base", status: "available" }
        ]);

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    images: [{ name: "base", url: "https://example.com/base.img" }]
                }
            })
        );

        expect(createCustomImage).not.toHaveBeenCalled();
        expect(result.images[0]).toMatchObject({ id: 7, name: "base" });
        expect(result.warnings).toContainEqual(expect.stringMatching(/Adopting existing image "base"/));
    });

    it("syncs a Space directory after create", async () => {
        const { syncSpaceDirectory } = await import(
            "../providers/digitalocean/spaces/sync.js"
        );

        const result = await applyGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: {
                    spaces: [{ name: "site", sync: { dir: "dist", delete: true } }]
                }
            })
        );

        expect(syncSpaceDirectory).toHaveBeenCalledWith(
            "site",
            "nyc3",
            expect.stringMatching(/dist$/),
            expect.objectContaining({ delete: true })
        );
        expect(result.space_syncs).toEqual([{ space: "site", uploaded: 2, deleted: 1 }]);
        expect(result.warnings).toContainEqual(expect.stringMatching(/Synced Space "site"/));
    });
});
