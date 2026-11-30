/**
 * Opt-in live provisioning smoke test.
 *
 * This file is excluded from `yarn test` and only runs through:
 *
 *   GRAPEVINE_LIVE=1 \
 *   GRAPEVINE_LIVE_DOMAIN=example.com \
 *   DO_TOKEN=dop_v1_... \
 *   yarn workspace @citrusworx/grapevine test:live
 *
 * It creates real, billable DigitalOcean resources, applies the same config
 * twice, updates one DNS record, and destroys the stack. Do not point it at a
 * shared production account. Set GRAPEVINE_LIVE_KEEP=1 to leave resources for
 * debugging.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { applyGrapeConfig } from "../config/apply.js";
import { resolveDoToken } from "../config/credentials.js";
import { hostPlatform } from "../config/platform.js";
import { destroyGrapeResources, type DestroyResult } from "../config/destroy.js";
import { validateGrapeConfig, type GrapeConfig } from "../config/schema.js";
import { listAllDroplets } from "../providers/digitalocean/droplet/droplet.js";
import { getFirewall, listAllFirewalls } from "../providers/digitalocean/firewall/firewall.js";
import { listAllDomains, listAllDomainRecords } from "../providers/digitalocean/networking/domains.js";
import { getReservedIp, listReservedIps } from "../providers/digitalocean/reserved-ips/reserved-ips.js";
import { listSSHKeys } from "../providers/digitalocean/ssh/ssh.js";
import { listAllTags } from "../providers/digitalocean/tags/tags.js";
import { listAllVPCs } from "../providers/digitalocean/vpc/vpc.js";
import { listVolumes } from "../providers/digitalocean/volumes/volumes.js";

const LIVE = process.env.GRAPEVINE_LIVE === "1";
const KEEP = process.env.GRAPEVINE_LIVE_KEEP === "1";
const TOKEN_ENV = process.env.GRAPEVINE_LIVE_TOKEN_ENV?.trim() || "DO_TOKEN";
const REGION = process.env.GRAPEVINE_LIVE_REGION?.trim() || "nyc3";
const VPC_CIDR = process.env.GRAPEVINE_LIVE_VPC_CIDR?.trim() || "10.250.0.0/16";
const BASE_DOMAIN = (process.env.GRAPEVINE_LIVE_DOMAIN?.trim() || "").replace(/\.$/, "");
const DNS_IP_ONE = "203.0.113.50";
const DNS_IP_TWO = "203.0.113.51";

interface SmokeNames {
    tag: string;
    key: string;
    vpc: string;
    volume: string;
    droplet: string;
    firewall: string;
    domain: string;
}

function makeRunId(): string {
    const stamp = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
    const random = Math.random().toString(36).slice(2, 8);
    return `${stamp}-${random}`;
}

const runId = makeRunId();
let names: SmokeNames;
let privateKeyDir: string | undefined;
let config: GrapeConfig | undefined;
let destroyed = false;

function buildConfig(domainIp: string, sshSource = "203.0.113.10/32"): GrapeConfig {
    return validateGrapeConfig({
        version: "0.1",
        provider: "digitalocean",
        credentials: { source: "env", env: TOKEN_ENV },
        region: REGION,
        resources: {
            tags: [names.tag],
            ssh_keys: [
                {
                    name: names.key,
                    generate: true,
                    private_key_path: path.join(privateKeyDir!, names.key)
                }
            ],
            vpcs: [
                {
                    name: names.vpc,
                    description: "Grapevine live smoke",
                    ip_range: VPC_CIDR
                }
            ],
            volumes: [{ name: names.volume, size_gigabytes: 10 }],
            droplets: [
                {
                    name: names.droplet,
                    size: "s-1vcpu-1gb",
                    image: "ubuntu-24-04-x64",
                    vpc: names.vpc,
                    volumes: [names.volume],
                    tags: [names.tag]
                }
            ],
            reserved_ips: [{ assign_to: names.droplet }],
            firewalls: [
                {
                    name: names.firewall,
                    droplets: [names.droplet],
                    inbound: [
                        {
                            protocol: "tcp",
                            ports: "22",
                            sources: [sshSource]
                        }
                    ]
                }
            ],
            domains: [
                {
                    name: names.domain,
                    records: [{ type: "A", name: "@", data: domainIp }]
                }
            ]
        }
    });
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function waitFor<T>(
    label: string,
    load: () => Promise<T>,
    done: (value: T) => boolean,
    timeoutMs = 5 * 60 * 1000,
    intervalMs = 5_000
): Promise<T> {
    const deadline = Date.now() + timeoutMs;
    let last: T | undefined;
    let lastError: unknown;

    while (Date.now() < deadline) {
        try {
            last = await load();
            if (last !== undefined && done(last)) {
                return last;
            }
        } catch (error) {
            lastError = error;
        }
        await sleep(intervalMs);
    }

    const suffix = lastError
        ? `: ${lastError instanceof Error ? lastError.message : String(lastError)}`
        : "";
    throw new Error(`Timed out waiting for ${label}${suffix}`);
}

function apexA(record: { type: string; name: string }): boolean {
    return record.type.toUpperCase() === "A" && (record.name === "@" || record.name === "");
}

async function destroyUntilGone(target: GrapeConfig, attempts = 10): Promise<DestroyResult> {
    let last: DestroyResult | undefined;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
        last = await destroyGrapeResources({ config: target });
        console.info(
            `[grapevine-live] destroy ${attempt}: deleted=${last.deleted.length} failed=${last.failed.length} skipped=${last.skipped.length}`
        );
        if (last.deleted.length === 0 && last.failed.length === 0) {
            return last;
        }
        await sleep(10_000);
    }
    return last!;
}

async function assertAbsent(reservedIp: string): Promise<void> {
    if (!names) {
        return;
    }
    await Promise.all([
        waitFor("droplet deletion", listAllDroplets, (items) => !items.some((item) => item.name === names.droplet)),
        waitFor("VPC deletion", listAllVPCs, (items) => !items.some((item) => item.name === names.vpc)),
        waitFor("firewall deletion", listAllFirewalls, (items) => !items.some((item) => item.name === names.firewall)),
        waitFor("domain deletion", listAllDomains, (items) => !items.some((item) => item.name === names.domain)),
        waitFor("SSH key deletion", listSSHKeys, (items) => !items.some((item) => item.name === names.key)),
        waitFor("tag deletion", listAllTags, (items) => !items.some((item) => item.name === names.tag)),
        waitFor("volume deletion", listVolumes, (items) => !items.some((item) => item.name === names.volume)),
        waitFor("reserved IP deletion", listReservedIps, (items) => !items.some((item) => item.ip === reservedIp))
    ]);
}

beforeAll(async () => {
    if (!LIVE) {
        throw new Error(
            "Live smoke tests are opt-in. Set GRAPEVINE_LIVE=1 and run `yarn workspace @citrusworx/grapevine test:live`."
        );
    }
    if (!process.env[TOKEN_ENV]?.trim()) {
        throw new Error(`${TOKEN_ENV} is not set. Export a sandbox DigitalOcean token.`);
    }
    if (!BASE_DOMAIN || !BASE_DOMAIN.includes(".")) {
        throw new Error(
            "GRAPEVINE_LIVE_DOMAIN is required. Set it to a base domain you control, for example example.com; the harness creates and deletes a unique subdomain zone."
        );
    }

    names = {
        tag: `gv-smoke-${runId}`,
        key: `gv-smoke-${runId}`,
        vpc: `gv-smoke-${runId}`,
        volume: `gv-smoke-${runId}-data`,
        droplet: `gv-smoke-${runId}-web`,
        firewall: `gv-smoke-${runId}-fw`,
        domain: `gv-smoke-${runId}.${BASE_DOMAIN}`
    };

    if (names.domain.length > 253) {
        throw new Error(`Generated domain is too long: ${names.domain}`);
    }

    privateKeyDir = await mkdtemp(path.join(tmpdir(), "grapevine-live-"));
    config = buildConfig(DNS_IP_ONE);
    resolveDoToken(config.credentials);

    console.info(
        `[grapevine-live] run=${runId} host=${hostPlatform.os} node=${process.version} region=${REGION} domain=${names.domain}`
    );
});

afterAll(async () => {
    if (KEEP) {
        console.warn(
            `[grapevine-live] GRAPEVINE_LIVE_KEEP=1; resources were left in ${REGION} with prefix gv-smoke-${runId}`
        );
        return;
    }

    if (config && !destroyed) {
        try {
            await destroyUntilGone(config, 10);
        } catch (error) {
            console.error(
                `[grapevine-live] cleanup failed: ${error instanceof Error ? error.message : String(error)}`
            );
        }
    }

    if (privateKeyDir) {
        await rm(privateKeyDir, { recursive: true, force: true });
    }
});

describe("live smoke", () => {
    it("creates, re-applies, updates DNS, and destroys a Citrode-style stack", async () => {
        expect(config).toBeDefined();

        const first = await applyGrapeConfig(config!);
        const dropletId = first.droplets[0]?.id;
        const reservedIp = first.reserved_ips[0]?.ip;

        expect(typeof dropletId).toBe("number");
        expect(first.vpcs).toHaveLength(1);
        expect(first.volumes).toHaveLength(1);
        expect(first.firewalls).toHaveLength(1);
        expect(first.domains).toHaveLength(1);
        expect(first.domains[0]?.records).toBe(1);
        expect(reservedIp).toBeTruthy();
        expect(first.private_key_paths).toHaveLength(1);

        await waitFor(
            "volume attachment",
            async () => (await listVolumes()).find((volume) => volume.name === names.volume),
            (volume) => Boolean(volume?.droplet_ids?.includes(dropletId!))
        );

        await waitFor(
            "reserved IP assignment",
            () => getReservedIp(reservedIp!),
            (reserved) => reserved.droplet?.id === dropletId
        );

        const initialRecords = await waitFor(
            "initial DNS record",
            () => listAllDomainRecords(names.domain),
            (records) => records.some((record) => apexA(record) && record.data === DNS_IP_ONE)
        );
        expect(initialRecords.filter((record) => apexA(record))).toHaveLength(1);

        const second = await applyGrapeConfig(config!);
        expect(second.droplets[0]?.id).toBe(dropletId);
        expect(second.vpcs[0]?.id).toBe(first.vpcs[0]?.id);
        expect(second.volumes[0]?.id).toBe(first.volumes[0]?.id);
        expect(second.firewalls[0]?.id).toBe(first.firewalls[0]?.id);
        expect(second.ssh_keys[0]?.id).toBe(first.ssh_keys[0]?.id);
        expect(second.reserved_ips[0]?.ip).toBe(reservedIp);
        expect(second.domains[0]?.name).toBe(names.domain);
        expect(second.private_key_paths).toEqual([]);
        expect(second.warnings.some((warning) => warning.includes("Adopting existing droplet"))).toBe(true);
        expect(second.warnings.some((warning) => warning.includes("Adopting existing VPC"))).toBe(true);
        expect(second.warnings.some((warning) => warning.includes("Adopting existing volume"))).toBe(true);
        expect(second.warnings.some((warning) => warning.includes("Adopting existing reserved IP") || warning.includes("already assigned"))).toBe(true);

        const updatedConfig = buildConfig(DNS_IP_TWO);
        const third = await applyGrapeConfig(updatedConfig);
        expect(third.droplets[0]?.id).toBe(dropletId);
        expect(third.reserved_ips[0]?.ip).toBe(reservedIp);
        expect(third.domains[0]?.records).toBe(1);

        const updatedRecords = await waitFor(
            "DNS record update",
            () => listAllDomainRecords(names.domain),
            (records) => {
                const apex = records.filter((record) => apexA(record));
                return apex.length === 1 && apex[0]?.data === DNS_IP_TWO;
            }
        );
        expect(updatedRecords.filter((record) => apexA(record))).toHaveLength(1);
        expect(updatedRecords.some((record) => apexA(record) && record.data === DNS_IP_ONE)).toBe(false);

        const privateKey = await readFile(first.private_key_paths[0]!, "utf8");
        const privateKeyBody = privateKey
            .split("\n")
            .filter((line) => line && !line.startsWith("-----"))
            .join("");
        const serialized = JSON.stringify(third);
        expect(serialized).not.toContain("BEGIN OPENSSH PRIVATE KEY");
        expect(serialized).not.toContain("BEGIN RSA PRIVATE KEY");
        expect(serialized).not.toContain(privateKeyBody.slice(0, 64));
        expect(serialized).not.toContain(process.env[TOKEN_ENV]!);

        const firewallId = first.firewalls[0]?.id;
        expect(firewallId).toBeTruthy();

        const tightenedConfig = buildConfig(DNS_IP_TWO, "203.0.113.11/32");
        const fourth = await applyGrapeConfig(tightenedConfig);
        expect(fourth.firewalls[0]?.id).toBe(firewallId);
        expect(fourth.warnings.some((warning) => warning.includes("Updated existing firewall"))).toBe(true);
        expect(fourth.warnings.some((warning) => warning.includes("rules differ"))).toBe(true);

        const tightenedFirewall = await waitFor(
            "firewall rule update",
            () => getFirewall(firewallId!),
            (firewall) =>
                (firewall.inbound_rules ?? []).some(
                    (rule) =>
                        rule.protocol.toLowerCase() === "tcp" &&
                        rule.ports === "22" &&
                        (rule.sources?.addresses ?? []).includes("203.0.113.11/32")
                )
        );
        expect(tightenedFirewall.droplet_ids ?? []).toContain(dropletId);
        const sameNameFirewalls = (await listAllFirewalls()).filter(
            (firewall) => firewall.name === names.firewall
        );
        expect(sameNameFirewalls).toHaveLength(1);

        if (KEEP) {
            console.warn(
                `[grapevine-live] GRAPEVINE_LIVE_KEEP=1; leaving droplet=${names.droplet} id=${dropletId} reserved_ip=${reservedIp} domain=${names.domain} region=${REGION}`
            );
            return;
        }

        const destroyResult = await destroyUntilGone(tightenedConfig);
        expect(destroyResult.failed).toEqual([]);

        await assertAbsent(reservedIp!);

        const finalDestroy = await destroyGrapeResources({ config: tightenedConfig });
        expect(finalDestroy.failed).toEqual([]);
        expect(finalDestroy.deleted).toEqual([]);
        destroyed = true;
    });
});
