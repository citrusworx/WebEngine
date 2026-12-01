import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { auditGrapeConfig } from "./audit.js";
import { loadGrapeConfig } from "./load.js";
import { planGrapeConfig } from "./plan.js";

const packsDir = path.resolve(fileURLToPath(import.meta.url), "../../../examples/blueprints");

const packs = [
    {
        id: "08-webstore-app",
        droplet: "webstore-web-01",
        database: "webstore-pg",
        space: "webstore-media",
        secretsDir: "/etc/webstore",
        workdir: "/opt/webstore",
        dnsName: "shop"
    },
    {
        id: "09-blog-app",
        droplet: "blog-web-01",
        database: "blog-pg",
        space: "blog-media",
        secretsDir: "/etc/blog",
        workdir: "/opt/blog",
        dnsName: "blog"
    },
    {
        id: "10-social-network-app",
        droplet: "social-web-01",
        database: "social-network-pg",
        space: "social-media",
        secretsDir: "/etc/social",
        workdir: "/opt/social",
        dnsName: "social"
    }
];

describe("app-shape blueprint packs", () => {
    it.each(packs)("validates, plans, and audits $id", async (pack) => {
        const packDir = path.join(packsDir, pack.id);
        const source = path.join(packDir, "grape.config.yaml");
        const config = await loadGrapeConfig(source);

        expect(config.provider).toBe("digitalocean");
        expect(config.security?.tls).toBe("app-managed");
        expect(config.security?.secrets).toBe("external");

        const stacks = config.stack ? (Array.isArray(config.stack) ? config.stack : [config.stack]) : [];
        expect(stacks).toHaveLength(1);
        expect(stacks[0]?.secrets?.script).toBe("./scripts/fetch-secrets.sh");
        expect(stacks[0]?.secrets?.env_file).toBe(".env");

        const plan = planGrapeConfig(config);
        expect(plan.counts.droplets).toBe(1);
        expect(plan.counts.databases).toBe(1);
        expect(plan.counts.stacks).toBe(1);
        expect(plan.counts.spaces).toBe(1);
        expect(plan.counts.reserved_ips).toBe(1);
        expect(plan.resources.some((resource) => resource.kind === "droplet" && resource.name === pack.droplet)).toBe(
            true
        );
        expect(
            plan.resources.some((resource) => resource.kind === "database" && resource.name === pack.database)
        ).toBe(true);
        expect(plan.resources.some((resource) => resource.kind === "space" && resource.name === pack.space)).toBe(
            true
        );
        expect(
            plan.resources.filter((resource) => resource.kind === "stack_step").map((resource) => resource.name)
        ).toEqual([
            "install-docker",
            "write-compose",
            "write-env",
            "fetch-secrets",
            "compose-up",
            "health-wait"
        ]);

        const stack = plan.resources.find((resource) => resource.kind === "stack");
        expect(stack?.detail.env_keys).toContain("APP_IMAGE");
        expect(stack?.detail.env_keys).toContain("APP_PORT");
        expect(stack?.detail.env_keys).toContain("S3_BUCKET");
        expect(stack?.detail.env_keys).not.toMatch(/PG_PASS|S3_ACCESS_KEY|S3_SECRET_KEY/);
        expect(stack?.detail.secrets_script).toBe(`${pack.workdir}/scripts/fetch-secrets.sh`);
        expect(stack?.detail.secrets_env_file).toBe(`${pack.workdir}/.env`);

        const report = auditGrapeConfig(config);
        expect(report.counts.error).toBe(0);
        expect(report.counts.warning).toBe(0);
        const codes = report.findings.map((finding) => finding.code);
        expect(codes).toContain("tls-app-managed-unverified");
        expect(codes).toContain("database-connection-env-external");
        expect(codes).not.toContain("database-connection-env-in-user-data");
        expect(codes).not.toContain("external-secrets-without-script");
        expect(codes).not.toContain("secret-in-user-data");

        for (const file of [
            "grape.dns.yaml",
            "README.md",
            "scripts/fetch-secrets.sh",
            "stack/.env.example",
            "stack/secrets.env.example"
        ]) {
            expect({ file, exists: existsSync(path.join(packDir, file)) }).toEqual({ file, exists: true });
        }

        const script = readFileSync(path.join(packDir, "scripts", "fetch-secrets.sh"), "utf8");
        expect(script).toContain(`${pack.secretsDir}/secrets.env`);
        expect(script).toContain("chmod 0600");
        expect(script).toContain("PG_PASS");
        expect(script).toContain("S3_ACCESS_KEY");
        expect(script).toContain("S3_SECRET_KEY");

        const configText = readFileSync(source, "utf8");
        expect(configText).toContain("connection_env:");
        expect(configText).toContain("password: PG_PASS");
        expect(configText).toContain("image: ${APP_IMAGE}");
        expect(configText).toContain("PORT: ${APP_PORT}");

        const dns = await loadGrapeConfig(path.join(packDir, "grape.dns.yaml"));
        const dnsPlan = planGrapeConfig(dns);
        expect(dnsPlan.counts.domains).toBe(1);
        expect(dnsPlan.resources.some((resource) => resource.kind === "domain")).toBe(true);
        expect(dnsPlan.resources.find((resource) => resource.kind === "domain")?.detail.records).toBe("2");

        const dnsAudit = auditGrapeConfig(dns);
        expect(dnsAudit.counts.error).toBe(0);
        expect(dnsAudit.counts.warning).toBe(0);
    });
});
