import { digitalOceanCatalog, formatProviderCatalog } from "../providers/catalog/catalog.js";
import { fetchDigitalOceanOfferings, formatOfferings } from "../providers/digitalocean/offerings/offerings.js";
import { fetchTelemetry } from "../providers/digitalocean/monitoring/telemetry.js";
import { applyGrapeConfig } from "../config/apply.js";
import { auditGrapeConfig } from "../config/audit.js";
import { DESTROY_V1_NOTES, destroyGrapeResources, planDestroy } from "../config/destroy.js";
import { diffGrapeConfig } from "../config/diff.js";
import { loadGrapeConfig } from "../config/load.js";
import { tryResolveDoToken } from "../config/credentials.js";
import { fetchLiveInventory } from "../config/live.js";
import { planGrapeConfig } from "../config/plan.js";
import { CliError } from "./errors.js";
import { confirmDestroy } from "./confirm.js";
import { printJson, println } from "./format.js";
import {
    copyBlueprint,
    DEFAULT_INIT_OUT,
    listBlueprints,
    resolveBlueprintsDir
} from "./init.js";
import { runCitrodeWizard } from "./wizard.js";
import {
    destroySummary,
    overlapWithConfig,
    renderApply,
    renderAudit,
    renderDestroy,
    renderDiff,
    renderLiveStatus,
    renderOverlap,
    renderPlan,
    renderValidate
} from "./render.js";

export interface CommandOptions {
    config?: string;
    json?: boolean;
    yes?: boolean;
    dryRun?: boolean;
    tag?: string;
    list?: boolean;
    force?: boolean;
    blueprint?: string;
    offerings?: boolean;
    droplet?: string;
    start?: string;
    end?: string;
    strict?: boolean;
    wizard?: boolean;
    web?: boolean;
}

function requireConfig(config: string | undefined): string {
    if (!config) {
        throw new CliError("Missing required -c/--config <path|url>");
    }
    return config;
}

export async function handleValidate(options: CommandOptions): Promise<void> {
    const source = requireConfig(options.config);
    const config = await loadGrapeConfig(source);
    const plan = planGrapeConfig(config);
    if (options.json) {
        printJson({
            valid: true,
            source,
            provider: plan.provider,
            region: plan.region ?? null,
            counts: plan.counts,
            resources: plan.resources,
            warnings: plan.warnings
        });
        return;
    }
    renderValidate(plan, source);
}

export async function handleAudit(options: CommandOptions): Promise<void> {
    const source = requireConfig(options.config);
    const config = await loadGrapeConfig(source);
    const report = auditGrapeConfig(config);
    const strict = Boolean(options.strict);
    const failed = report.counts.error > 0 || (strict && report.counts.warning > 0);

    if (options.json) {
        printJson({
            source,
            strict,
            ...report,
            passed: !failed
        });
    } else {
        renderAudit(report, source, strict);
    }

    if (failed) {
        throw new CliError(
            `Security audit failed: ${report.counts.error} error(s), ${report.counts.warning} warning(s)${strict ? " (strict)" : ""}.`,
            1
        );
    }
}

export async function handlePlan(options: CommandOptions, heading?: string): Promise<void> {
    const source = requireConfig(options.config);
    const config = await loadGrapeConfig(source);
    const plan = planGrapeConfig(config);
    if (options.json) {
        printJson({ ...plan, source });
        return;
    }
    renderPlan(plan, heading);
}

export async function handleDiff(options: CommandOptions): Promise<void> {
    const source = requireConfig(options.config);
    const config = await loadGrapeConfig(source);
    const diff = await diffGrapeConfig(config);
    if (options.json) {
        printJson({ ...diff, source });
        return;
    }
    renderDiff(diff, source);
}

export async function handleApply(options: CommandOptions): Promise<void> {
    if (options.dryRun) {
        await handlePlan(options, "Apply dry-run  (no DigitalOcean mutations)");
        return;
    }

    const source = requireConfig(options.config);
    const config = await loadGrapeConfig(source);
    const result = await applyGrapeConfig(config);
    if (options.json) {
        printJson(result);
        return;
    }
    renderApply(result);
}

export async function handleDestroy(options: CommandOptions): Promise<void> {
    if (!options.config && !options.tag) {
        throw new CliError("Destroy requires -c/--config <path|url> and/or --tag <tag>");
    }

    const config = options.config ? await loadGrapeConfig(options.config) : undefined;
    const token = tryResolveDoToken(config?.credentials);
    if (!token.set) {
        throw new CliError(`${token.env} is not set. Export a DigitalOcean personal access token.`);
    }

    const dryRun = Boolean(options.dryRun);
    if (!dryRun) {
        const inventory = await fetchLiveInventory();
        const plan = planDestroy(inventory, { config, tag: options.tag });
        if (!options.json) {
            println(DESTROY_V1_NOTES);
            println();
        }
        if (plan.targets.length > 0) {
            await confirmDestroy({
                yes: Boolean(options.yes),
                stdinIsTTY: Boolean(process.stdin.isTTY),
                summary: destroySummary(plan.targets)
            });
        }
        const result = await destroyGrapeResources({
            config,
            tag: options.tag,
            dryRun: false,
            inventory
        });
        if (options.json) {
            printJson(result);
            return;
        }
        renderDestroy(result);
        return;
    }

    const result = await destroyGrapeResources({
        config,
        tag: options.tag,
        dryRun: true
    });
    if (options.json) {
        printJson(result);
        return;
    }
    println(DESTROY_V1_NOTES);
    println();
    renderDestroy(result);
}

export async function handleStatus(options: CommandOptions): Promise<void> {
    const config = options.config ? await loadGrapeConfig(options.config) : undefined;
    const token = tryResolveDoToken(config?.credentials);
    const envName = token.env;
    const tokenSet = token.set;
    const plan = config ? planGrapeConfig(config) : undefined;

    let inventory = null;
    let liveError: string | undefined;
    if (tokenSet) {
        try {
            inventory = await fetchLiveInventory(config?.credentials);
        } catch (error) {
            liveError = error instanceof Error ? error.message : String(error);
        }
    }

    if (options.json) {
        printJson({
            token: { env: envName, set: tokenSet },
            config: plan
                ? {
                      source: options.config,
                      provider: plan.provider,
                      region: plan.region ?? null,
                      counts: plan.counts,
                      resources: plan.resources
                  }
                : null,
            live: inventory,
            overlap: plan && inventory ? overlapWithConfig(plan, inventory) : [],
            live_error: liveError ?? null
        });
        return;
    }

    println(tokenSet ? `${envName} is set` : `${envName} is not set`);
    println();

    if (plan && options.config) {
        renderValidate(plan, options.config, "Config");
        println();
    }

    if (!tokenSet && !plan) {
        throw new CliError(
            `${envName} is not set. Export a DigitalOcean personal access token to view live resources.`
        );
    }

    if (!tokenSet) {
        println("Live account skipped (token not set).");
        return;
    }

    if (!inventory) {
        println(`Live status unavailable: ${liveError}`);
        return;
    }

    renderLiveStatus(inventory);

    if (plan) {
        println();
        renderOverlap(overlapWithConfig(plan, inventory));
    }
}

function requireToken(): void {
    const token = tryResolveDoToken();
    if (!token.set) {
        throw new CliError(`${token.env} is not set. Export a DigitalOcean personal access token.`);
    }
}

export async function handleCatalog(options: CommandOptions): Promise<void> {
    if (options.offerings) {
        await handleOfferings(options);
        return;
    }
    if (options.json) {
        printJson(digitalOceanCatalog);
        return;
    }
    println(formatProviderCatalog());
}

export async function handleOfferings(options: CommandOptions): Promise<void> {
    requireToken();
    const offerings = await fetchDigitalOceanOfferings();
    if (options.json) {
        printJson(offerings);
        return;
    }
    println(formatOfferings(offerings));
}

export async function handleTelemetry(options: CommandOptions): Promise<void> {
    requireToken();
    const start = options.start !== undefined ? Number(options.start) : undefined;
    const end = options.end !== undefined ? Number(options.end) : undefined;
    if ((options.start !== undefined && !Number.isFinite(start)) || (options.end !== undefined && !Number.isFinite(end))) {
        throw new CliError("--start and --end must be unix timestamps in seconds");
    }
    const report = await fetchTelemetry({
        dropletId: options.droplet,
        start,
        end
    });
    if (options.json) {
        printJson(report);
        return;
    }
    println(`Alert policies (${report.alert_policies.length})`);
    if (report.alert_policies.length === 0) {
        println("  (none)");
    } else {
        for (const policy of report.alert_policies) {
            println(`  ${policy.description}  uuid=${policy.uuid}  type=${policy.type}  enabled=${policy.enabled}`);
        }
    }
    println();
    println(`Uptime checks (${report.uptime_checks.length})`);
    if (report.uptime_checks.length === 0) {
        println("  (none)");
    } else {
        for (const check of report.uptime_checks) {
            println(`  ${check.name}  id=${check.id}  ${check.type} ${check.target}  enabled=${check.enabled}`);
        }
    }
    println();
    if (!report.droplet) {
        println("Droplet metrics  (pass --droplet <id> to read bandwidth, CPU, and memory)");
    } else {
        const series = [
            ["bandwidth public inbound", report.droplet.bandwidth_public_inbound],
            ["bandwidth public outbound", report.droplet.bandwidth_public_outbound],
            ["cpu", report.droplet.cpu],
            ["memory available", report.droplet.memory_available],
            ["memory total", report.droplet.memory_total]
        ] as const;
        println(`Droplet ${report.droplet.host_id}  ${report.droplet.start}..${report.droplet.end}`);
        for (const [label, metric] of series) {
            const points = metric.result.reduce((sum, sample) => sum + sample.values.length, 0);
            const agent = metric.agent_required ? "  agent required" : "";
            println(`  ${label}  samples=${points}${agent}`);
        }
    }
    println();
    println("Notes");
    for (const note of report.notes) {
        println(`  - ${note}`);
    }
}

export async function handleInit(options: CommandOptions): Promise<void> {
    if (options.wizard) {
        const requested = options.blueprint?.trim().toLowerCase();
        const allowed = new Set([
            "citrode",
            "06",
            "06-citrode-secure-host",
            "citrode-secure",
            "citrode-host",
            "secure-host"
        ]);
        if (requested && !allowed.has(requested)) {
            throw new CliError(`No wizard for "${options.blueprint}". Available wizard: citrode`);
        }
        if (!process.stdin.isTTY) {
            throw new CliError(
                "init --wizard is interactive. Run it in a TTY, or use `grape init 06` for the non-interactive secure blueprint."
            );
        }
        const result = await runCitrodeWizard({
            out: DEFAULT_INIT_OUT,
            force: Boolean(options.force),
            web: options.web
        });
        if (options.json) {
            printJson({
                wizard: "citrode",
                config: result.configPath,
                audit: result.audit
            });
        }
        return;
    }

    const listOnly = Boolean(options.list) || !options.blueprint;
    if (listOnly && !options.blueprint) {
        const blueprints = await listBlueprints();
        if (options.json) {
            printJson({
                blueprints,
                directory: resolveBlueprintsDir(),
                default_out: DEFAULT_INIT_OUT
            });
            return;
        }
        println("Available blueprints");
        println();
        for (const blueprint of blueprints) {
            const aliases = blueprint.aliases.length ? `  aliases: ${blueprint.aliases.join(", ")}` : "";
            println(`  ${blueprint.id.padEnd(22)}  ${blueprint.summary}${aliases}`);
        }
        println();
        println(`Copy one with: grape init <blueprint>`);
        println(`Writes ${DEFAULT_INIT_OUT} in the current directory (pass --force to overwrite).`);
        return;
    }

    if (!options.blueprint) {
        throw new CliError("Missing blueprint id. Try grape init --list");
    }

    const copied = await copyBlueprint({
        query: options.blueprint,
        force: options.force
    });

    if (options.json) {
        printJson({
            copied: copied.blueprint,
            dest: copied.dest,
            config: copied.configPath
        });
        return;
    }

    println(`Wrote ${copied.blueprint.id} → ${copied.dest}`);
    println(`Next: grape validate -c ${copied.configPath}`);
    println("      grape plan -c " + copied.configPath);
}
