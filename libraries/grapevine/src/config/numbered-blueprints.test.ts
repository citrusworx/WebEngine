import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadGrapeConfig } from "./load.js";
import { planGrapeConfig } from "./plan.js";

const blueprints = path.resolve(fileURLToPath(import.meta.url), "../../../examples/blueprints");

describe("numbered DigitalOcean blueprints", () => {
    it.each([
        {
            file: "01-vpc-and-tag.yaml",
            counts: { tags: 1, vpcs: 1, droplets: 0, firewalls: 0 }
        },
        {
            file: "02-droplet-in-vpc.yaml",
            counts: { tags: 1, ssh_keys: 1, vpcs: 1, droplets: 1, firewalls: 0 }
        },
        {
            file: "03-web-firewall.yaml",
            counts: { tags: 0, vpcs: 0, droplets: 0, firewalls: 1 }
        },
        {
            file: "04-full-web-stack.yaml",
            counts: { tags: 1, ssh_keys: 1, vpcs: 1, droplets: 1, firewalls: 1 }
        }
    ])("loads and plans $file without DigitalOcean", async ({ file, counts }) => {
        let source = await readFile(path.join(blueprints, file), "utf8");
        source = source
            .replaceAll("REPLACE_DROPLET_ID", "12345")
            .replaceAll("REPLACE_WITH_YOUR_IP", "203.0.113.10");

        const dir = await mkdtemp(path.join(tmpdir(), "grape-blueprint-"));
        const configPath = path.join(dir, file);
        await writeFile(configPath, source, "utf8");

        const config = await loadGrapeConfig(configPath);
        expect(config.provider).toBe("digitalocean");
        const plan = planGrapeConfig(config);
        expect(plan.counts).toMatchObject(counts);
    });
});