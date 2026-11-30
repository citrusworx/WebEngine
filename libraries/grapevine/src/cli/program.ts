import { createRequire } from "node:module";
import { Command } from "commander";
import { DESTROY_V1_NOTES } from "../config/destroy.js";
import {
    handleApply,
    handleAudit,
    handleCatalog,
    handleDestroy,
    handleDiff,
    handleInit,
    handleOfferings,
    handlePlan,
    handleStatus,
    handleTelemetry,
    handleValidate,
    type CommandOptions
} from "./commands.js";

const require = createRequire(import.meta.url);
const pkg = require("../../package.json") as { version: string };

function addCommonOptions(command: Command): Command {
    return command
        .option("-c, --config <path>", "Local YAML/JSON file or HTTP(S) URL")
        .option("--json", "Machine-readable JSON output")
        .option("-y, --yes", "Skip confirmation for destructive operations")
        .option("--dry-run", "Show what would happen without mutating DigitalOcean");
}

function mergedOptions(command: Command, extra: Partial<CommandOptions> = {}): CommandOptions {
    const opts = command.optsWithGlobals() as CommandOptions;
    return { ...opts, ...extra };
}

export function createProgram(): Command {
    const program = new Command();

    program
        .name("grape")
        .description(
            "Grapevine DigitalOcean CLI. KiwiEngine is not required; kiwi --grape delegates to this binary when it is on PATH."
        )
        .version(pkg.version)
        .showHelpAfterError()
        .showSuggestionAfterError()
        .enablePositionalOptions()
        .exitOverride();

    addCommonOptions(program);

    addCommonOptions(
        program
            .command("validate")
            .description("Schema-validate a grape config without calling DigitalOcean")
    ).action(async (_opts, command: Command) => {
        await handleValidate(mergedOptions(command));
    });

    program
        .command("audit")
        .description("Run offline security checks against a grape config")
        .option("-c, --config <path>", "Local YAML/JSON file or HTTP(S) URL")
        .option("--json", "Machine-readable JSON output")
        .option("--strict", "Fail on warnings as well as errors")
        .action(async (_opts, command: Command) => {
            await handleAudit(mergedOptions(command));
        });

    addCommonOptions(
        program
            .command("plan")
            .description("Print the resource graph that apply would create (no DigitalOcean mutations)")
    ).action(async (_opts, command: Command) => {
        await handlePlan(mergedOptions(command));
    });

    addCommonOptions(
        program
            .command("diff")
            .description(
                "Compare a config to live DigitalOcean resources (read-only; no mutations)"
            )
    ).action(async (_opts, command: Command) => {
        await handleDiff(mergedOptions(command));
    });

    addCommonOptions(
        program
            .command("apply")
            .description("Create the resources declared in a grape config")
    ).action(async (_opts, command: Command) => {
        await handleApply(mergedOptions(command));
    });

    addCommonOptions(
        program
            .command("destroy")
            .alias("teardown")
            .description("Tear down matching DigitalOcean resources (requires --yes unless stdin is a TTY)")
            .option("--tag <tag>", "Delete droplets with this tag and clearly attached firewalls")
            .addHelpText("after", `\n${DESTROY_V1_NOTES}\n`)
    ).action(async (_opts, command: Command) => {
        await handleDestroy(mergedOptions(command));
    });

    addCommonOptions(
        program
            .command("status")
            .description("Show live DigitalOcean resources, and optionally compare them to a config")
    ).action(async (_opts, command: Command) => {
        await handleStatus(mergedOptions(command));
    });

    addCommonOptions(
        program
            .command("catalog")
            .description(
                "Print the DigitalOcean provider catalog (dashboard contract). No API call unless --offerings is set."
            )
            .option("--offerings", "List live offerings (requires DO_TOKEN); same as grape offerings")
    ).action(async (_opts, command: Command) => {
        await handleCatalog(mergedOptions(command));
    });

    addCommonOptions(
        program
            .command("offerings")
            .description(
                "List DigitalOcean regions, sizes, public images, database engines, and Kubernetes versions (requires DO_TOKEN)"
            )
    ).action(async (_opts, command: Command) => {
        await handleOfferings(mergedOptions(command));
    });

    addCommonOptions(
        program
            .command("telemetry")
            .alias("metrics")
            .description("List alert policies and uptime checks. --droplet adds bandwidth, CPU, and memory.")
            .option("--droplet <id>", "Droplet id for monitoring metrics")
            .option("--start <unix>", "Metrics window start (unix seconds)")
            .option("--end <unix>", "Metrics window end (unix seconds)")
    ).action(async (_opts, command: Command) => {
        await handleTelemetry(mergedOptions(command));
    });

    addCommonOptions(
        program
            .command("init")
            .description("Scaffold grape.config.yaml from a packaged blueprint")
            .argument("[blueprint]", "Blueprint id or alias (omit to list)")
            .option("--list", "List available blueprints")
            .option("--wizard", "Generate a secure Citrode config interactively")
            .option("--web", "With --wizard, generate the public web/TLS profile")
            .option("-f, --force", "Overwrite grape.config.yaml if it exists")
    ).action(async (blueprint: string | undefined, _opts, command: Command) => {
        await handleInit(mergedOptions(command, { blueprint }));
    });

    program.addHelpText(
        "after",
        `
Examples:
  grape validate -c ./grape.config.yaml
  grape audit -c ./grape.config.yaml
  grape audit -c ./grape.config.yaml --strict
  grape plan -c ./grape.config.yaml
  grape diff -c ./grape.config.yaml
  grape apply --dry-run -c ./grape.config.yaml
  grape apply -c ./grape.config.yaml
  grape status
  grape status -c ./grape.config.yaml
  grape catalog
  grape catalog --json
  grape offerings
  grape telemetry
  grape telemetry --droplet 123456
  grape init --list
  grape init 02
  grape destroy -c ./grape.config.yaml --yes
  grape destroy --tag grapevine-smoke --yes
  kiwi --grape -c ./grape.config.yaml
`
    );

    return program;
}
