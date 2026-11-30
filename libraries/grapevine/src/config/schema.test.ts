import { describe, expect, it } from "vitest";
import { safeValidateGrapeConfig, validateGrapeConfig } from "./schema.js";

const validConfig = {
    version: "0.1",
    provider: "digitalocean",
    credentials: { source: "env", env: "DO_TOKEN" },
    region: "nyc1",
    resources: {
        tags: ["prod"],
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
                inbound: [{ protocol: "tcp", ports: "443", sources: ["0.0.0.0/0"] }]
            }
        ],
        domains: [
            {
                name: "example.com",
                records: [{ type: "A", name: "www", data: "203.0.113.10" }]
            }
        ]
    }
};

describe("grape config schema", () => {
    it("accepts a resource-oriented DigitalOcean config", () => {
        const parsed = validateGrapeConfig(validConfig);
        expect(parsed.provider).toBe("digitalocean");
        expect(parsed.credentials.env).toBe("DO_TOKEN");
        const droplet = parsed.resources.droplets?.[0];
        expect(droplet && "name" in droplet ? droplet.name : undefined).toBe("web-01");
    });

    it("defaults credentials to env/DO_TOKEN", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            region: "sfo3"
        });
        expect(parsed.credentials).toEqual({ source: "env", env: "DO_TOKEN" });
        expect(parsed.resources).toEqual({});
    });

    it("accepts spaces, certificates, and cdn as resources", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc3",
            resources: {
                spaces: [{ name: "replace-space-name", acl: "public-read" }],
                certificates: [{ name: "juice-static", dns_names: ["static.example.com"] }],
                cdn: [{ space: "replace-space-name", ttl: 3600, certificate: "juice-static" }]
            }
        });
        expect(parsed.resources.spaces?.[0]?.acl).toBe("public-read");
        expect(parsed.resources.certificates?.[0]?.type).toBe("lets_encrypt");
        expect(parsed.resources.cdn?.[0]?.ttl).toBe(3600);
    });

    it("rejects a Let's Encrypt certificate without dns names", () => {
        const result = safeValidateGrapeConfig({
            provider: "digitalocean",
            resources: {
                certificates: [{ name: "juice-static", type: "lets_encrypt" }]
            }
        });
        expect(result.success).toBe(false);
    });

    it("accepts a declared security.tls mode and external secrets", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            security: { tls: "app-managed", secrets: "external" },
            stack: {
                droplet: "web-01",
                compose: { inline: "services: {}\n" },
                secrets: { script: "./fetch-secrets.sh", env_file: ".env.secrets" }
            }
        });
        expect(parsed.security?.tls).toBe("app-managed");
        expect(parsed.security?.secrets).toBe("external");
        expect(parsed.stack && !Array.isArray(parsed.stack) ? parsed.stack.secrets?.script : undefined).toBe(
            "./fetch-secrets.sh"
        );

        const rejected = safeValidateGrapeConfig({
            provider: "digitalocean",
            security: { tls: "maybe" }
        });
        expect(rejected.success).toBe(false);

        const rejectedSecrets = safeValidateGrapeConfig({
            provider: "digitalocean",
            security: { secrets: "maybe" }
        });
        expect(rejectedSecrets.success).toBe(false);
    });

    it("rejects unsupported providers", () => {
        const result = safeValidateGrapeConfig({
            provider: "aws",
            region: "us-east-1"
        });
        expect(result.success).toBe(false);
    });

    it("accepts a classic droplet blueprint document", () => {
        const parsed = validateGrapeConfig({
            grapevine: "1.0",
            blueprint: {
                name: "create-single-droplet",
                droplet: {
                    name: "web-01",
                    region: "nyc3",
                    size: "s-1vcpu-1gb",
                    image: "ubuntu-24-04-x64"
                }
            }
        });
        const droplet = parsed.resources.droplets?.[0];
        expect(droplet && "blueprint" in droplet ? droplet.blueprint.droplet.name : undefined).toBe("web-01");
    });

    it("rejects droplets missing required fields", () => {
        const result = safeValidateGrapeConfig({
            provider: "digitalocean",
            resources: {
                droplets: [{ name: "broken" }]
            }
        });
        expect(result.success).toBe(false);
    });

    it("accepts a stack with inline compose and env keys", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            resources: {
                droplets: [
                    {
                        name: "kp-01",
                        size: "s-2vcpu-4gb",
                        image: "ubuntu-24-04-x64"
                    }
                ]
            },
            stack: {
                name: "kiwipress",
                droplet: "kp-01",
                compose: { inline: "services:\n  web:\n    image: nginx\n" },
                env: { keys: { WP_URL: "http://wp.example.test" } },
                health: { url: "http://127.0.0.1/", wait_seconds: 60 }
            }
        });
        expect(parsed.stack && !Array.isArray(parsed.stack) ? parsed.stack.droplet : undefined).toBe("kp-01");
    });

    it("rejects stack.compose without a source", () => {
        const result = safeValidateGrapeConfig({
            provider: "digitalocean",
            stack: {
                droplet: "kp-01",
                compose: {}
            }
        });
        expect(result.success).toBe(false);
    });

    it("accepts resources.databases for managed DigitalOcean databases", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc1",
            resources: {
                databases: [
                    {
                        name: "kiwipress-mysql",
                        engine: "mysql",
                        version: "8",
                        size: "db-s-1vcpu-1gb",
                        vpc: "kiwipress",
                        connection_env: {
                            host: "WORDPRESS_DB_HOST",
                            user: "WORDPRESS_DB_USER",
                            password: "WORDPRESS_DB_PASSWORD",
                            database: "WORDPRESS_DB_NAME"
                        }
                    }
                ]
            }
        });
        expect(parsed.resources.databases?.[0]?.engine).toBe("mysql");
        expect(parsed.resources.databases?.[0]?.connection_env?.host).toBe("WORDPRESS_DB_HOST");
    });

    it("accepts database trusted_sources rules", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            resources: {
                databases: [
                    {
                        name: "db",
                        engine: "pg",
                        size: "db-s-1vcpu-1gb",
                        trusted_sources: [
                            { type: "tag", value: "citrode" },
                            { type: "droplet", value: "web-01" },
                            { type: "ip_addr", value: "203.0.113.0/24" }
                        ]
                    }
                ]
            }
        });
        expect(parsed.resources.databases?.[0]?.trusted_sources).toHaveLength(3);

        const rejected = safeValidateGrapeConfig({
            provider: "digitalocean",
            resources: {
                databases: [
                    {
                        name: "db",
                        engine: "pg",
                        size: "db-s-1vcpu-1gb",
                        trusted_sources: [{ type: "world", value: "0.0.0.0/0" }]
                    }
                ]
            }
        });
        expect(rejected.success).toBe(false);
    });

    it("accepts convenience firewall port forms all and comma lists", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            firewall: {
                inbound: [
                    { protocol: "tcp", ports: "all", sources: ["0.0.0.0/0"] },
                    { protocol: "tcp", ports: "80,443", sources: ["0.0.0.0/0"] },
                    { protocol: "icmp", sources: ["0.0.0.0/0"] }
                ]
            }
        });
        expect(parsed.firewall?.inbound?.map((rule) => rule.ports)).toEqual(["all", "80,443", undefined]);
    });

    it("accepts reserved_ips with an address or a same-apply droplet assignment", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc1",
            resources: {
                reserved_ips: [
                    { ip: "203.0.113.50" },
                    { assign_to: "web-01", region: "nyc1" },
                    { droplet_id: 123 }
                ]
            }
        });
        expect(parsed.resources.reserved_ips?.[0]?.ip).toBe("203.0.113.50");
        expect(parsed.resources.reserved_ips?.[1]?.assign_to).toBe("web-01");
        expect(parsed.resources.reserved_ips?.[2]?.droplet_id).toBe(123);
    });

    it("rejects a reserved_ip with no identity", () => {
        const result = safeValidateGrapeConfig({
            provider: "digitalocean",
            resources: {
                reserved_ips: [{ region: "nyc1" }]
            }
        });
        expect(result.success).toBe(false);
    });

    it("rejects assign_to and droplet_id together", () => {
        const result = safeValidateGrapeConfig({
            provider: "digitalocean",
            resources: {
                reserved_ips: [{ assign_to: "web-01", droplet_id: 123 }]
            }
        });
        expect(result.success).toBe(false);
    });

    it("accepts ssh_keys generate with optional private_key_path", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            resources: {
                ssh_keys: [
                    { name: "grapevine", generate: true, private_key_path: ".grape/ssh/grapevine" }
                ]
            }
        });
        expect(parsed.resources.ssh_keys?.[0]).toMatchObject({
            name: "grapevine",
            generate: true,
            private_key_path: ".grape/ssh/grapevine"
        });
    });

    it("preserves App Platform passthrough keys and git sources", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            resources: {
                apps: [
                    {
                        spec: {
                            name: "my-app",
                            region: "nyc",
                            ingress: { rules: [{ match: { path: { prefix: "/api" } } }] },
                            workers: [{ name: "worker" }],
                            jobs: [{ name: "job" }],
                            envs: [{ key: "X", value: "1" }],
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
        });

        const spec = parsed.resources.apps?.[0]?.spec as Record<string, unknown>;
        expect(spec.ingress).toEqual({ rules: [{ match: { path: { prefix: "/api" } } }] });
        expect(spec.workers).toEqual([{ name: "worker" }]);
        expect(spec.jobs).toEqual([{ name: "job" }]);
        expect(spec.envs).toEqual([{ key: "X", value: "1" }]);
        expect(spec.features).toEqual(["buildpack-stack=ubuntu-22"]);
        const services = spec.services as Array<Record<string, unknown>>;
        expect(services[0]?.git).toEqual({
            repo_clone_url: "https://github.com/org/repo.git",
            branch: "main"
        });
    });

    it("rejects loose services that apply does not use", () => {
        const result = safeValidateGrapeConfig({
            provider: "digitalocean",
            services: { web: { image: "nginx" } }
        });
        expect(result.success).toBe(false);
    });

    it("accepts stack-shaped services as a stack alias", () => {
        const parsed = validateGrapeConfig({
            provider: "digitalocean",
            services: {
                droplet: "web-01",
                compose: { inline: "services: {}\n" }
            }
        });
        expect(parsed.services).toEqual({
            droplet: "web-01",
            compose: { inline: "services: {}\n" }
        });
    });

    it("rejects top-level monitoring and deprecated networking flags", () => {
        for (const extra of [
            { monitoring: { enabled: true } },
            { networking: { ssl: true } },
            { networking: { cdn: true } }
        ]) {
            const result = safeValidateGrapeConfig({
                provider: "digitalocean",
                ...extra
            });
            expect(result.success).toBe(false);
        }
    });
});
