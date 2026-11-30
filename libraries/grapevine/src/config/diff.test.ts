import { describe, expect, it } from "vitest";
import { compareGrapeConfig, type DiffInventory, type GrapeDiff } from "./diff.js";
import { validateGrapeConfig } from "./schema.js";

function inventory(partial: Partial<DiffInventory> = {}): DiffInventory {
    return {
        tags: [],
        images: [],
        ssh_keys: [],
        vpcs: [],
        droplets: [],
        firewalls: [],
        domains: [],
        load_balancers: [],
        alert_policies: [],
        apps: [],
        databases: [],
        spaces: [],
        certificates: [],
        cdn: [],
        projects: [],
        volumes: [],
        kubernetes_clusters: [],
        reserved_ips: [],
        domain_records: {},
        space_acls: {},
        ...partial
    };
}

function status(diff: GrapeDiff, kind: string, name: string) {
    return diff.entries.find((entry) => entry.kind === kind && entry.name === name)?.status;
}

describe("compareGrapeConfig", () => {
    it("classifies create, refuse, and ambiguous by live identity", () => {
        const config = validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc1",
            resources: {
                apps: [{ spec: { name: "live-app" } }, { spec: { name: "new-app" } }],
                databases: [{ name: "db", engine: "pg", size: "db-s-1vcpu-1gb" }],
                vpcs: [{ name: "main", ip_range: "10.10.0.0/16" }]
            }
        });

        const diff = compareGrapeConfig(
            config,
            inventory({
                apps: [
                    { id: "app-1", spec: { name: "live-app" } },
                    { id: "app-2", spec: { name: "live-app" } }
                ],
                databases: [{ id: "db-1", name: "db", engine: "pg", status: "online" }],
                vpcs: [{ id: "vpc-1", name: "main", region: "sfo3" } as never]
            })
        );

        expect(status(diff, "app", "live-app")).toBe("ambiguous");
        expect(status(diff, "app", "new-app")).toBe("create");
        expect(status(diff, "database", "db")).toBe("refuse");
        expect(status(diff, "vpc", "main")).toBe("refuse");
    });

    it("compares a declared Space ACL", () => {
        const config = validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc3",
            resources: { spaces: [{ name: "site", acl: "public-read" }] }
        });
        const liveSpace = { name: "site" };

        const update = compareGrapeConfig(
            config,
            inventory({ spaces: [liveSpace], space_acls: { site: "private" } })
        );
        expect(status(update, "space", "site")).toBe("update");

        const unchanged = compareGrapeConfig(
            config,
            inventory({ spaces: [liveSpace], space_acls: { site: "public-read" } })
        );
        expect(status(unchanged, "space", "site")).toBe("unchanged");

        const noAcl = compareGrapeConfig(
            validateGrapeConfig({
                provider: "digitalocean",
                region: "nyc3",
                resources: { spaces: [{ name: "site" }] }
            }),
            inventory({ spaces: [liveSpace] })
        );
        expect(status(noAcl, "space", "site")).toBe("adopt");
    });

    it("compares CDN TTL, custom domain, and certificate", () => {
        const config = validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc3",
            resources: {
                spaces: [{ name: "site" }],
                cdn: [
                    {
                        space: "site",
                        ttl: 3600,
                        custom_domain: "static.example.com",
                        certificate_id: "cert-1"
                    }
                ]
            }
        });
        const origin = "site.nyc3.digitaloceanspaces.com";

        const update = compareGrapeConfig(
            config,
            inventory({
                spaces: [{ name: "site" }],
                cdn: [
                    {
                        id: "cdn-1",
                        origin,
                        endpoint: "site.nyc3.cdn.digitaloceanspaces.com",
                        ttl: 600,
                        custom_domain: "old.example.com",
                        certificate_id: "cert-old"
                    }
                ]
            })
        );
        expect(status(update, "cdn", origin)).toBe("update");
        expect(update.entries.find((entry) => entry.kind === "cdn")?.detail?.changes).toMatch(
            /ttl 600 -> 3600/
        );

        const unchanged = compareGrapeConfig(
            config,
            inventory({
                spaces: [{ name: "site" }],
                cdn: [
                    {
                        id: "cdn-1",
                        origin,
                        endpoint: "site.nyc3.cdn.digitaloceanspaces.com",
                        ttl: 3600,
                        custom_domain: "static.example.com",
                        certificate_id: "cert-1"
                    }
                ]
            })
        );
        expect(status(unchanged, "cdn", origin)).toBe("unchanged");
    });

    it("detects DNS record create and update needs", () => {
        const config = validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc1",
            resources: {
                domains: [
                    {
                        name: "example.com",
                        records: [
                            { type: "A", name: "@", data: "203.0.113.20" },
                            { type: "CNAME", name: "www", data: "example.com" }
                        ]
                    }
                ]
            }
        });

        const diff = compareGrapeConfig(
            config,
            inventory({
                domains: [{ name: "example.com" } as never],
                domain_records: {
                    "example.com": [
                        { id: 1, type: "A", name: "@", data: "203.0.113.10" },
                        { id: 2, type: "CNAME", name: "www", data: "example.com." }
                    ]
                }
            })
        );

        expect(status(diff, "domain", "example.com")).toBe("update");
        expect(diff.entries.find((entry) => entry.kind === "domain")?.detail).toMatchObject({
            create_records: 0,
            update_records: 1
        });
    });

    it("treats an explicit reserved IP missing from the account as a refusal", () => {
        const config = validateGrapeConfig({
            provider: "digitalocean",
            resources: { reserved_ips: [{ ip: "203.0.113.99" }] }
        });

        expect(
            status(compareGrapeConfig(config, inventory()), "reserved_ip", "203.0.113.99")
        ).toBe("refuse");
        expect(
            status(
                compareGrapeConfig(
                    config,
                    inventory({
                        reserved_ips: [{ ip: "203.0.113.99", region: { slug: "nyc1" } }]
                    })
                ),
                "reserved_ip",
                "203.0.113.99"
            )
        ).toBe("adopt");
    });

    it("counts every status in the summary", () => {
        const config = validateGrapeConfig({
            provider: "digitalocean",
            region: "nyc1",
            resources: {
                tags: ["live-tag", "new-tag"],
                apps: [{ spec: { name: "live-app" } }]
            }
        });
        const diff = compareGrapeConfig(
            config,
            inventory({
                tags: [{ name: "live-tag" }],
                apps: [{ id: "app-1", spec: { name: "live-app" } }]
            })
        );

        const total = Object.values(diff.summary).reduce((sum, count) => sum + count, 0);
        expect(total).toBe(diff.entries.length);
        expect(diff.summary.create).toBe(1);
        expect(diff.summary.adopt).toBe(1);
        expect(diff.summary.refuse).toBe(1);
    });
});
