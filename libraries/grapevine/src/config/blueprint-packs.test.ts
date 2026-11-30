import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { auditGrapeConfig } from "./audit.js";
import { loadGrapeConfig } from "./load.js";
import { planGrapeConfig } from "./plan.js";

const packsDir = path.resolve(fileURLToPath(import.meta.url), "../../../examples/blueprints");

describe("kiwipress blueprint packs", () => {
    it.each([
        {
            id: "kiwipress-compose",
            droplet: "kiwipress-01",
            databases: 0,
            composeHint: "mariadb"
        },
        {
            id: "kiwipress-managed",
            droplet: "kiwipress-01",
            databases: 2,
            composeHint: "MYSQL_CLIENT_FLAGS"
        }
    ])("validates and plans $id without a DigitalOcean token", async ({ id, droplet, databases, composeHint }) => {
        const source = path.join(packsDir, id, "grape.config.yaml");
        const config = await loadGrapeConfig(source);
        expect(config.provider).toBe("digitalocean");
        expect(config.security?.secrets).toBe("external");
        expect(config.security?.tls).toBe("app-managed");

        const stacks = config.stack ? (Array.isArray(config.stack) ? config.stack : [config.stack]) : [];
        expect(stacks).toHaveLength(1);
        expect(stacks[0]?.secrets?.script).toBe("./scripts/fetch-secrets.sh");

        const plan = planGrapeConfig(config);
        expect(plan.warnings.filter((warning) => warning.startsWith("stack assets"))).toEqual([]);
        expect(plan.counts.droplets).toBe(1);
        expect(plan.counts.databases).toBe(databases);
        expect(plan.counts.stacks).toBe(1);
        expect(plan.resources.some((resource) => resource.kind === "droplet" && resource.name === droplet)).toBe(true);
        expect(plan.resources.some((resource) => resource.kind === "stack" && resource.detail.droplet === droplet)).toBe(
            true
        );
        expect(plan.resources.filter((resource) => resource.kind === "stack_step").map((resource) => resource.name)).toEqual([
            "install-docker",
            "write-compose",
            "write-env",
            "fetch-secrets",
            "compose-up",
            "health-wait"
        ]);

        const stack = plan.resources.find((resource) => resource.kind === "stack");
        expect(stack?.detail.compose).toContain("docker-compose.yml");
        expect(stack?.detail.env_keys).toContain("WP_URL");
        expect(stack?.detail.env_keys).toContain("ACME_EMAIL");
        expect(stack?.detail.env_keys).not.toMatch(/dop_v1|REPLACE_ME/);
        expect(stack?.detail.secrets_script).toBe("/opt/kiwipress/scripts/fetch-secrets.sh");
        expect(stack?.detail.secrets_env_file).toBe("/opt/kiwipress/.env");

        const report = auditGrapeConfig(config);
        expect(report.counts.error).toBe(0);
        expect(report.counts.warning).toBe(0);
        const codes = report.findings.map((finding) => finding.code);
        expect(codes).toContain("tls-app-managed-unverified");
        expect(codes).not.toContain("http-without-managed-tls");
        expect(codes).not.toContain("external-secrets-without-script");
        expect(codes).not.toContain("external-secrets-env-file");
        expect(codes).not.toContain("secret-in-user-data");
        expect(codes).not.toContain("database-connection-env-in-user-data");
        if (databases > 0) {
            expect(codes).toContain("database-connection-env-external");
        }

        const packDir = path.join(packsDir, id);
        expect(existsSync(path.join(packDir, "scripts", "fetch-secrets.sh"))).toBe(true);
        expect(existsSync(path.join(packDir, "stack", "secrets.env.example"))).toBe(true);
        expect(readFileSync(path.join(packDir, "scripts", "fetch-secrets.sh"), "utf8")).toContain(
            "/etc/kiwipress/secrets.env"
        );
        expect(readFileSync(path.join(packDir, "scripts", "fetch-secrets.sh"), "utf8")).toContain("chmod 0600");
        const bootstrap = readFileSync(path.join(packDir, "scripts", "bootstrap.sh"), "utf8");
        expect(bootstrap).toContain("fetch-secrets.sh");
        expect(bootstrap).toContain("WP_HOST");
        expect(bootstrap).toContain("--resolve");
        expect(bootstrap).toContain("wp-bootstrap");

        expect(existsSync(path.join(packDir, "stack", "disabled", "nginx.conf"))).toBe(true);
        expect(stacks[0]?.files?.some((file) => file.src.includes("disabled/nginx.conf"))).toBe(true);

        const composeFile = path.join(packDir, "stack", "docker-compose.yml");
        const compose = readFileSync(composeFile, "utf8");
        expect(compose).toContain(composeHint);
        expect(compose).not.toMatch(/blackwater/i);
        expect(compose).toContain("pgsty/silo:RELEASE.2026-11-12T00-00-00Z");
        expect(compose).toContain("pgsty/mc:RELEASE.2026-11-12T00-00-00Z");
        expect(compose).not.toContain("minio/minio:");
        expect(compose).not.toContain("pgsty/minio:");
        expect(compose).toContain("TRAEFIK_CERTIFICATESRESOLVERS_LE_ACME_HTTPCHALLENGE_ENTRYPOINT");
        expect(compose).toContain("traefik.http.routers.minio.service=minio");
        expect(compose).toContain("traefik.http.routers.minio-console.service=minio-console");
        expect(compose).toContain("traefik.http.routers.api.service=api");
        expect(compose).toContain("traefik.http.routers.api.priority=10");
        expect(compose).toContain("traefik.http.routers.front.service=front");
        expect(compose).toContain("traefik.http.routers.front.priority=10");
        expect(compose).toContain("container_name: kp-disabled");

        const routes = readFileSync(path.join(packDir, "stack", "traefik", "dynamic", "routes.yml.tmpl"), "utf8");
        expect(routes).toContain("Host(`${WP_HOST}`)");
        expect(routes).toContain("Host(`${API_HOST}`)");
        expect(routes).toContain("Host(`${FRONT_HOST}`)");
        expect(routes).toContain("api-disabled");
        expect(routes).toContain("front-disabled");
        expect(routes).toContain("service: disabled");
        expect(routes).toContain("priority: 1");
        expect(routes).toContain("http://kp-disabled:80");

        const traefik = readFileSync(path.join(packDir, "stack", "traefik", "traefik.yml"), "utf8");
        expect(traefik).toContain("certificatesResolvers:");
        expect(traefik).toContain("httpChallenge:");
    });
});
