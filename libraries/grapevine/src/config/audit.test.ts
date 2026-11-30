import { describe, expect, it } from "vitest";
import { auditGrapeConfig } from "./audit.js";
import { validateGrapeConfig, type GrapeConfig, type GrapeResources } from "./schema.js";

function report(resources: GrapeResources, extra: Partial<GrapeConfig> = {}) {
    return auditGrapeConfig(
        validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc1",
            resources,
            ...extra
        })
    );
}

const secureResources: GrapeResources = {
    vpcs: [{ name: "main", ip_range: "10.10.0.0/16" }],
    ssh_keys: [{ name: "laptop", public_key: "ssh-ed25519 AAAA" }],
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
            inbound: [
                {
                    protocol: "tcp",
                    ports: "22",
                    sources: ["203.0.113.10/32"]
                }
            ],
            outbound: [
                {
                    protocol: "tcp",
                    ports: "1-65535",
                    destinations: ["0.0.0.0/0"]
                }
            ]
        }
    ]
};

describe("auditGrapeConfig", () => {
    it("passes a minimal secure host recipe", () => {
        const result = report(secureResources);
        expect(result.findings).toEqual([]);
        expect(result.passed).toBe(true);
        expect(result.counts).toEqual({ error: 0, warning: 0, info: 0 });
    });

    it("flags SSH open to the world", () => {
        const result = report({
            ...secureResources,
            firewalls: [
                {
                    ...secureResources.firewalls![0],
                    inbound: [
                        {
                            protocol: "tcp",
                            ports: "22",
                            sources: ["0.0.0.0/0"]
                        }
                    ]
                }
            ]
        });
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "ssh-open-to-world", severity: "error" })
        );
        expect(result.passed).toBe(false);
    });

    it("flags all TCP ports open to the world without flooding sensitive-port findings", () => {
        const result = report({
            ...secureResources,
            firewalls: [
                {
                    ...secureResources.firewalls![0],
                    inbound: [
                        {
                            protocol: "tcp",
                            ports: "all",
                            sources: ["0.0.0.0/0"]
                        }
                    ]
                }
            ]
        });
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "firewall-world-all-ports", severity: "error" })
        );
        expect(result.findings.some((finding) => finding.code === "ssh-open-to-world")).toBe(false);
        expect(result.findings.some((finding) => finding.code === "sensitive-port-open-to-world")).toBe(
            false
        );
    });

    it("flags a droplet without firewall coverage", () => {
        const result = report({
            ...secureResources,
            firewalls: undefined
        });
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "droplet-without-firewall", severity: "error" })
        );
    });

    it("flags droplets with no SSH key and explicit empty SSH keys", () => {
        const noKeys = report({
            ...secureResources,
            ssh_keys: undefined
        });
        expect(noKeys.findings).toContainEqual(
            expect.objectContaining({ code: "droplet-without-ssh-key", severity: "error" })
        );

        const emptyKeys = report({
            ...secureResources,
            droplets: [
                {
                    ...secureResources.droplets![0],
                    ssh_keys: []
                }
            ]
        });
        expect(emptyKeys.findings).toContainEqual(
            expect.objectContaining({ code: "droplet-without-ssh-key", severity: "error" })
        );
    });

    it("flags a droplet without a VPC and an unknown VPC reference", () => {
        const noVpc = report({
            ...secureResources,
            droplets: [
                {
                    name: "web-01",
                    size: "s-1vcpu-1gb",
                    image: "ubuntu-24-04-x64"
                }
            ]
        });
        expect(noVpc.findings).toContainEqual(
            expect.objectContaining({ code: "droplet-without-vpc", severity: "warning" })
        );

        const unknownVpc = report({
            ...secureResources,
            droplets: [
                {
                    ...secureResources.droplets![0],
                    vpc: "missing"
                }
            ]
        });
        expect(unknownVpc.findings).toContainEqual(
            expect.objectContaining({ code: "droplet-unknown-vpc", severity: "error" })
        );
    });

    it("flags a firewall with no outbound rules and one with no declared attachment", () => {
        const noOutbound = report({
            ...secureResources,
            firewalls: [
                {
                    name: "web",
                    droplets: ["web-01"],
                    inbound: secureResources.firewalls![0].inbound
                }
            ]
        });
        expect(noOutbound.findings).toContainEqual(
            expect.objectContaining({ code: "firewall-outbound-default-allow", severity: "warning" })
        );

        const unattached = report({
            ...secureResources,
            firewalls: [{ name: "orphan" }]
        });
        expect(unattached.findings).toContainEqual(
            expect.objectContaining({ code: "firewall-unattached", severity: "warning" })
        );
    });

    it("flags a firewall that references an unknown droplet", () => {
        const result = report({
            ...secureResources,
            firewalls: [
                {
                    name: "web",
                    droplets: ["missing"],
                    outbound: secureResources.firewalls![0].outbound
                }
            ]
        });
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "firewall-unknown-droplet", severity: "error" })
        );
    });

    it("notes unverifiable coverage when only numeric droplet ids are attached", () => {
        const result = report({
            ...secureResources,
            firewalls: [
                {
                    name: "web",
                    droplet_ids: [123],
                    outbound: secureResources.firewalls![0].outbound
                }
            ]
        });
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "firewall-coverage-unverifiable", severity: "info" })
        );
        expect(result.passed).toBe(true);
    });

    it("flags a public managed database and a public-connection preference", () => {
        const publicDb = report({
            databases: [{ name: "db", engine: "pg", size: "db-s-1vcpu-1gb" }]
        });
        expect(publicDb.findings).toContainEqual(
            expect.objectContaining({ code: "database-public", severity: "error" })
        );

        const publicConnection = report({
            ...secureResources,
            databases: [
                {
                    name: "db",
                    engine: "pg",
                    size: "db-s-1vcpu-1gb",
                    vpc: "main",
                    private: false
                }
            ]
        });
        expect(publicConnection.findings).toContainEqual(
            expect.objectContaining({ code: "database-public-connection", severity: "warning" })
        );
        expect(publicConnection.findings).toContainEqual(
            expect.objectContaining({ code: "database-trusted-sources-unmanaged", severity: "info" })
        );
    });

    it("audits database trusted sources", () => {
        const managed = report({
            ...secureResources,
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
            ]
        });
        expect(
            managed.findings.some((finding) => finding.code === "database-trusted-sources-unmanaged")
        ).toBe(false);

        const world = report({
            ...secureResources,
            databases: [
                {
                    name: "db",
                    engine: "pg",
                    size: "db-s-1vcpu-1gb",
                    vpc: "main",
                    trusted_sources: [{ type: "ip_addr", value: "0.0.0.0/0" }]
                }
            ]
        });
        expect(world.findings).toContainEqual(
            expect.objectContaining({ code: "database-world-open", severity: "error" })
        );

        const empty = report({
            ...secureResources,
            databases: [
                {
                    name: "db",
                    engine: "pg",
                    size: "db-s-1vcpu-1gb",
                    vpc: "main",
                    trusted_sources: []
                }
            ]
        });
        expect(empty.findings).toContainEqual(
            expect.objectContaining({ code: "database-trusted-sources-empty", severity: "warning" })
        );

        const unknownDroplet = report({
            ...secureResources,
            databases: [
                {
                    name: "db",
                    engine: "pg",
                    size: "db-s-1vcpu-1gb",
                    vpc: "main",
                    trusted_sources: [{ type: "droplet", value: "missing" }]
                }
            ]
        });
        expect(unknownDroplet.findings).toContainEqual(
            expect.objectContaining({
                code: "database-unknown-droplet-trusted-source",
                severity: "error"
            })
        );
    });

    it("warns when stack env and database connection values enter user_data", () => {
        const result = report(
            {
                ...secureResources,
                databases: [
                    {
                        name: "db",
                        engine: "pg",
                        size: "db-s-1vcpu-1gb",
                        vpc: "main",
                        connection_env: {
                            host: "DB_HOST",
                            password: "DB_PASSWORD"
                        }
                    }
                ]
            },
            {
                stack: {
                    name: "app",
                    droplet: "web-01",
                    compose: { inline: "services: {}\n" },
                    env: { keys: { DB_PASSWORD: "placeholder" } }
                }
            }
        );

        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "database-connection-env-in-user-data", severity: "warning" })
        );
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "stack-env-secret", severity: "warning" })
        );
    });

    it("requires external secrets scripts and rejects secret-like user_data values", () => {
        const external = report(
            {
                ...secureResources,
                databases: [
                    {
                        name: "db",
                        engine: "pg",
                        size: "db-s-1vcpu-1gb",
                        vpc: "main",
                        connection_env: { password: "DB_PASSWORD" }
                    }
                ]
            },
            {
                security: { secrets: "external" },
                stack: {
                    name: "web",
                    droplet: "web-01",
                    compose: { inline: "services: {}\n" },
                    env: { keys: { DOMAIN: "app.example.com" } },
                    secrets: { script: "./fetch-secrets.sh" }
                }
            }
        );
        expect(external.findings).toContainEqual(
            expect.objectContaining({ code: "database-connection-env-external", severity: "info" })
        );
        expect(
            external.findings.some((finding) => finding.code === "database-connection-env-in-user-data")
        ).toBe(false);

        const missingScript = report(
            { ...secureResources },
            {
                security: { secrets: "external" },
                stack: {
                    name: "web",
                    droplet: "web-01",
                    compose: { inline: "services: {}\n" }
                }
            }
        );
        expect(missingScript.findings).toContainEqual(
            expect.objectContaining({ code: "external-secrets-without-script", severity: "error" })
        );

        const envFile = report(
            { ...secureResources },
            {
                security: { secrets: "external" },
                stack: {
                    name: "web",
                    droplet: "web-01",
                    compose: { inline: "services: {}\n" },
                    env: { file: "./.env" },
                    secrets: { script: "./fetch-secrets.sh" }
                }
            }
        );
        expect(envFile.findings).toContainEqual(
            expect.objectContaining({ code: "external-secrets-env-file", severity: "error" })
        );

        const secretKey = report(
            { ...secureResources },
            {
                security: { secrets: "external" },
                stack: {
                    name: "web",
                    droplet: "web-01",
                    compose: { inline: "services: {}\n" },
                    env: { keys: { DB_PASSWORD: "secret" } },
                    secrets: { script: "./fetch-secrets.sh" }
                }
            }
        );
        expect(secretKey.findings).toContainEqual(
            expect.objectContaining({ code: "secret-in-user-data", severity: "error" })
        );

        const secretUserData = report({
            ...secureResources,
            droplets: [
                {
                    ...secureResources.droplets![0],
                    user_data: "export DB_PASSWORD=secret\n"
                }
            ]
        }, { security: { secrets: "external" } });
        expect(secretUserData.findings).toContainEqual(
            expect.objectContaining({ code: "secret-in-user-data", severity: "error" })
        );
    });

    it("warns on inline certificate private keys and secret-looking user_data", () => {
        const result = report({
            ...secureResources,
            droplets: [
                {
                    ...secureResources.droplets![0],
                    user_data: "export DB_PASSWORD=not-a-real-secret\n"
                }
            ],
            certificates: [
                {
                    name: "custom",
                    type: "custom",
                    private_key: "KEY",
                    leaf_certificate: "CERT"
                }
            ]
        });

        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "certificate-inline-private-key", severity: "warning" })
        );
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "user-data-secret", severity: "warning" })
        );
    });

    it("accepts a declared app-managed TLS stack without the generic TLS warning", () => {
        const result = report(
            {
                ...secureResources,
                firewalls: [
                    {
                        ...secureResources.firewalls![0],
                        inbound: [
                            ...secureResources.firewalls![0].inbound!,
                            {
                                protocol: "tcp",
                                ports: "80,443",
                                sources: ["0.0.0.0/0"]
                            }
                        ]
                    }
                ]
            },
            {
                security: { tls: "app-managed" },
                stack: {
                    name: "web",
                    droplet: "web-01",
                    compose: { inline: "services: {}\n" }
                }
            }
        );

        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "tls-app-managed-unverified", severity: "info" })
        );
        expect(result.findings.some((finding) => finding.code === "http-without-managed-tls")).toBe(
            false
        );
        expect(result.passed).toBe(true);
    });

    it("rejects app-managed TLS without a stack and managed TLS without a resource", () => {
        const withoutStack = report(
            {
                ...secureResources,
                firewalls: [
                    {
                        ...secureResources.firewalls![0],
                        inbound: [
                            ...secureResources.firewalls![0].inbound!,
                            { protocol: "tcp", ports: "443", sources: ["0.0.0.0/0"] }
                        ]
                    }
                ]
            },
            { security: { tls: "app-managed" } }
        );
        expect(withoutStack.findings).toContainEqual(
            expect.objectContaining({ code: "tls-app-managed-without-stack", severity: "error" })
        );

        const managedWithoutResource = report(
            {
                ...secureResources,
                firewalls: [
                    {
                        ...secureResources.firewalls![0],
                        inbound: [
                            ...secureResources.firewalls![0].inbound!,
                            { protocol: "tcp", ports: "443", sources: ["0.0.0.0/0"] }
                        ]
                    }
                ]
            },
            { security: { tls: "managed" } }
        );
        expect(managedWithoutResource.findings).toContainEqual(
            expect.objectContaining({ code: "tls-managed-without-resource", severity: "error" })
        );
    });

    it("accepts managed TLS with a certificate and rejects tls: none", () => {
        const managed = report(
            {
                ...secureResources,
                certificates: [
                    {
                        name: "web-cert",
                        type: "lets_encrypt",
                        dns_names: ["app.example.com"]
                    }
                ],
                firewalls: [
                    {
                        ...secureResources.firewalls![0],
                        inbound: [
                            ...secureResources.firewalls![0].inbound!,
                            { protocol: "tcp", ports: "443", sources: ["0.0.0.0/0"] }
                        ]
                    }
                ]
            },
            { security: { tls: "managed" } }
        );
        expect(managed.findings.some((finding) => finding.code.startsWith("tls-"))).toBe(false);

        const none = report(
            {
                ...secureResources,
                firewalls: [
                    {
                        ...secureResources.firewalls![0],
                        inbound: [
                            ...secureResources.firewalls![0].inbound!,
                            { protocol: "tcp", ports: "443", sources: ["0.0.0.0/0"] }
                        ]
                    }
                ]
            },
            { security: { tls: "none" } }
        );
        expect(none.findings).toContainEqual(
            expect.objectContaining({ code: "tls-explicitly-disabled", severity: "error" })
        );
    });

    it("warns when HTTP is public without a managed TLS resource", () => {
        const result = report({
            ...secureResources,
            firewalls: [
                {
                    ...secureResources.firewalls![0],
                    inbound: [
                        ...secureResources.firewalls![0].inbound!,
                        {
                            protocol: "tcp",
                            ports: "80,443",
                            sources: ["0.0.0.0/0"]
                        }
                    ]
                }
            ]
        });
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "http-without-managed-tls", severity: "warning" })
        );
    });

    it("warns on deprecated networking flags and accepted-but-unapplied services", () => {
        const result = report(
            {},
            {
                networking: { ssl: true, cdn: true },
                services: { frontend: { type: "app" } }
            }
        );
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "deprecated-networking-ssl", severity: "warning" })
        );
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "deprecated-networking-cdn", severity: "warning" })
        );
        expect(result.findings).toContainEqual(
            expect.objectContaining({ code: "services-not-applied", severity: "info" })
        );
    });
});
