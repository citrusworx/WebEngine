import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { auditGrapeConfig } from "../config/audit.js";
import { parseConfigText } from "../config/load.js";
import { validateGrapeConfig } from "../config/schema.js";
import {
    collectCitrodeAnswers,
    defaultCitrodeAnswers,
    renderCitrodeSecureConfig,
    runCitrodeWizard,
    writeCitrodeSecureConfig
} from "./wizard.js";

describe("Citrode secure host wizard", () => {
    const dirs: string[] = [];

    afterEach(async () => {
        for (const dir of dirs.splice(0)) {
            await rm(dir, { recursive: true, force: true });
        }
    });

    it("renders a config that validates and passes the strict audit", () => {
        const text = renderCitrodeSecureConfig(defaultCitrodeAnswers());
        const config = validateGrapeConfig(parseConfigText(text, "wizard"));
        const audit = auditGrapeConfig(config);

        expect(audit.counts).toEqual({ error: 0, warning: 0, info: 0 });
        expect(text).toContain("reserved_ips:");
        expect(text).toContain("firewalls:");
        expect(text).toContain("sources: [\"203.0.113.10/32\"]");
        expect(text).not.toContain("domains:");
    });

    it("renders the secure web profile with app-managed TLS", () => {
        const text = renderCitrodeSecureConfig(
            defaultCitrodeAnswers({
                web: true,
                domain: "app.example.com",
                reservedIp: "203.0.113.50",
                acmeEmail: "ops@example.com"
            })
        );
        const config = validateGrapeConfig(parseConfigText(text, "wizard-web"));
        const audit = auditGrapeConfig(config);

        expect(audit.counts).toEqual({ error: 0, warning: 0, info: 1 });
        expect(audit.findings[0]?.code).toBe("tls-app-managed-unverified");
        expect(text).toContain("security:");
        expect(text).toContain("tls: app-managed");
        expect(text).toContain("stack:");
        expect(text).toContain("ACME_EMAIL");
        expect(text).toContain("ports: \"80,443\"");
        expect(text).toContain("name: app.example.com");
    });

    it("collects the web profile and rejects incomplete web answers", async () => {
        const values: Record<string, string> = {
            "Public web with app-managed TLS? (y/N)": "y",
            "Domain (required for public web)": "app.example.com",
            "Existing reserved IP (required for DNS/ACME)": "203.0.113.50",
            "ACME contact email": "ops@example.com"
        };
        const answers = await collectCitrodeAnswers({
            ask: async (question, fallback) => values[question] ?? fallback,
            note: () => undefined
        });
        expect(answers.web).toBe(true);
        expect(answers.domain).toBe("app.example.com");
        expect(answers.reservedIp).toBe("203.0.113.50");
        expect(answers.acmeEmail).toBe("ops@example.com");

        await expect(
            runCitrodeWizard({
                answers: { web: true, domain: "app.example.com" }
            })
        ).rejects.toThrow(/requires an existing reserved IP/);
        await expect(
            runCitrodeWizard({
                answers: { web: true, domain: "app.example.com", reservedIp: "203.0.113.50" }
            })
        ).rejects.toThrow(/requires an ACME contact email/);
    });

    it("collects defaults without prompting for anything unusual", async () => {
        const notes: string[] = [];
        const answers = await collectCitrodeAnswers({
            ask: async (_question, fallback) => fallback,
            note: (message) => notes.push(message)
        });

        expect(answers).toMatchObject({
            region: "nyc3",
            baseName: "citrode",
            dropletName: "citrode-web-01",
            volumeSize: 10
        });
        expect(answers.domain).toBeUndefined();
        expect(answers.reservedIp).toBeUndefined();
        expect(notes).toEqual([]);
    });

    it("writes a generated config and refuses overwrite without force", async () => {
        const dir = await mkdtemp(path.join(tmpdir(), "grape-wizard-"));
        dirs.push(dir);
        const out = path.join(dir, "grape.config.yaml");

        const result = await writeCitrodeSecureConfig(defaultCitrodeAnswers(), { out });
        expect(result.configPath).toBe(out);
        expect(result.audit.counts.error).toBe(0);
        expect(await readFile(out, "utf8")).toContain("provider: digitalocean");

        await expect(writeCitrodeSecureConfig(defaultCitrodeAnswers(), { out })).rejects.toThrow(
            /--force/
        );
    });

    it("supports a custom base name and explicit domain/IP", async () => {
        const dir = await mkdtemp(path.join(tmpdir(), "grape-wizard-domain-"));
        dirs.push(dir);
        const out = path.join(dir, "grape.config.yaml");

        const result = await runCitrodeWizard({
            out,
            answers: {
                baseName: "citrode",
                dropletName: "citrode-secure-01",
                sshSource: "198.51.100.10/32",
                domain: "citrode.example",
                reservedIp: "203.0.113.50"
            }
        });

        const text = await readFile(out, "utf8");
        expect(result.audit.counts).toEqual({ error: 0, warning: 0, info: 0 });
        expect(text).toContain("name: citrode-secure-01");
        expect(text).toContain("ip: 203.0.113.50");
        expect(text).toContain("name: citrode.example");
        expect(text).toContain("data: 203.0.113.50");
        expect(text).toContain("data: citrode.example");
    });

    it("rejects world-open SSH and a domain without an IP", async () => {
        await expect(
            runCitrodeWizard({
                answers: { sshSource: "0.0.0.0/0" }
            })
        ).rejects.toThrow(/SSH must not be open to the world/);

        await expect(
            runCitrodeWizard({
                answers: { domain: "citrode.example" }
            })
        ).rejects.toThrow(/needs an explicit reserved IP/);
    });
});
