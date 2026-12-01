import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { auditGrapeConfig } from "../config/audit.js";
import { loadGrapeConfig } from "../config/load.js";
import { copyBlueprint, listBlueprints, resolveBlueprint, resolveBlueprintsDir } from "./init.js";
import { CliError } from "./errors.js";

describe("grape init blueprints", () => {
    it("lists packaged blueprints", async () => {
        const dir = resolveBlueprintsDir();
        const blueprints = await listBlueprints(dir);
        expect(blueprints.map((item) => item.id)).toEqual([
            "01-vpc-and-tag",
            "02-droplet-in-vpc",
            "03-web-firewall",
            "04-full-web-stack",
            "05-static-site-spaces",
            "06-citrode-secure-host",
            "07-citrode-secure-web",
            "08-webstore-app",
            "09-blog-app",
            "10-social-network-app",
            "kiwipress-compose",
            "kiwipress-managed"
        ]);
        expect(dir.replaceAll("\\", "/")).toMatch(/examples\/blueprints$/);
    });

    it("ships app-shape configs that load and pass the strict audit", async () => {
        const dir = resolveBlueprintsDir();
        for (const file of [
            "08-webstore-app.yaml",
            "09-blog-app.yaml",
            "10-social-network-app.yaml"
        ]) {
            const config = await loadGrapeConfig(path.join(dir, file));
            const report = auditGrapeConfig(config);
            expect({
                file,
                errors: report.counts.error,
                warnings: report.counts.warning
            }).toEqual({ file, errors: 0, warnings: 0 });
        }
    });

    it("resolves numeric and alias ids", async () => {
        const blueprints = await listBlueprints();
        expect(resolveBlueprint("01", blueprints).id).toBe("01-vpc-and-tag");
        expect(resolveBlueprint("02-droplet-in-vpc.yaml", blueprints).id).toBe("02-droplet-in-vpc");
        expect(resolveBlueprint("full", blueprints).id).toBe("04-full-web-stack");
        expect(resolveBlueprint("citrode", blueprints).id).toBe("06-citrode-secure-host");
        expect(() => resolveBlueprint("nope", blueprints)).toThrow(CliError);
    });

    it("copies a blueprint and refuses overwrite without --force", async () => {
        const dir = await mkdtemp(path.join(tmpdir(), "grape-init-"));
        const dest = path.join(dir, "grape.config.yaml");
        const first = await copyBlueprint({ query: "01", out: dest });
        const body = await readFile(first.dest, "utf8");
        expect(body).toContain("provider: digitalocean");
        expect(body).toContain("name: grapevine");

        await expect(copyBlueprint({ query: "01", out: dest })).rejects.toThrow(/--force/);

        await writeFile(dest, "stale\n", "utf8");
        const second = await copyBlueprint({ query: "02", out: dest, force: true });
        expect(second.blueprint.id).toBe("02-droplet-in-vpc");
        expect(await readFile(dest, "utf8")).toContain("grapevine-web-01");
    });

    it("copies a kiwipress pack directory", async () => {
        const dir = await mkdtemp(path.join(tmpdir(), "grape-init-pack-"));
        const dest = path.join(dir, "kiwipress-compose");
        const copied = await copyBlueprint({ query: "kiwipress-compose", out: dest });
        expect(copied.blueprint.kind).toBe("pack");
        expect(copied.configPath).toBe(path.join(dest, "grape.config.yaml"));
        const body = await readFile(copied.configPath, "utf8");
        expect(body).toContain("stack:");
        expect(body).toContain("kiwipress-01");
        await expect(copyBlueprint({ query: "compose", out: dest })).rejects.toThrow(/--force/);
    });
});
