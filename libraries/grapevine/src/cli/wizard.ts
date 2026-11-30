import { writeFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { auditGrapeConfig, type AuditReport } from "../config/audit.js";
import { parseConfigText } from "../config/load.js";
import { validateGrapeConfig, type GrapeConfig } from "../config/schema.js";
import { CliError } from "./errors.js";
import { println } from "./format.js";
import { DEFAULT_INIT_OUT } from "./init.js";

export interface CitrodeWizardAnswers {
    region: string;
    baseName: string;
    dropletName: string;
    size: string;
    image: string;
    vpcCidr: string;
    sshSource: string;
    volumeSize: number;
    /** Public 80/443 with app-managed Traefik/Let's Encrypt TLS. */
    web: boolean;
    domain?: string;
    reservedIp?: string;
    acmeEmail?: string;
}

export interface WizardIO {
    ask(question: string, fallback: string): Promise<string>;
    note(message: string): void;
}

export interface WizardWriteResult {
    configPath: string;
    config: GrapeConfig;
    audit: AuditReport;
}

const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const REGION = /^[a-z0-9-]+$/i;
const SLUG = /^[A-Za-z0-9._-]+$/;
const DOMAIN = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;
const IPV4 = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function assertLabel(value: string, label: string): void {
    if (!LABEL.test(value)) {
        throw new CliError(`${label} must be a lowercase DNS label (letters, numbers, hyphens).`);
    }
}

function assertRegion(value: string): void {
    if (!REGION.test(value)) {
        throw new CliError(`Region "${value}" is not a valid region slug.`);
    }
}

function assertSlug(value: string, label: string): void {
    if (!SLUG.test(value)) {
        throw new CliError(`${label} contains unsupported characters.`);
    }
}

function assertIpv4(value: string, label: string): void {
    if (!IPV4.test(value)) {
        throw new CliError(`${label} must be an IPv4 address.`);
    }
}

function assertIpv4Cidr(value: string, label: string, requireCidr = true): void {
    const [address, prefix, ...rest] = value.trim().split("/");
    if (rest.length > 0 || !address) {
        throw new CliError(`${label} must be an IPv4 CIDR.`);
    }
    assertIpv4(address, label);
    if (prefix === undefined) {
        if (requireCidr) {
            throw new CliError(`${label} must include a prefix length, for example ${address}/32.`);
        }
        return;
    }
    if (prefix === "") {
        throw new CliError(`${label} must include a prefix length, for example ${address}/32.`);
    }
    const bits = Number(prefix);
    if (!Number.isInteger(bits) || bits < 0 || bits > 32) {
        throw new CliError(`${label} prefix must be between 0 and 32.`);
    }
}

function assertDomain(value: string): void {
    if (!DOMAIN.test(value)) {
        throw new CliError(`Domain "${value}" is not a valid DNS name.`);
    }
}

function assertEmail(value: string): void {
    if (!EMAIL.test(value)) {
        throw new CliError(`ACME email "${value}" is not a valid email address.`);
    }
}

function validateAnswers(answers: CitrodeWizardAnswers): void {
    assertRegion(answers.region);
    assertLabel(answers.baseName, "Base name");
    assertLabel(answers.dropletName, "Droplet name");
    assertSlug(answers.size, "Size");
    assertSlug(answers.image, "Image");
    assertIpv4Cidr(answers.vpcCidr, "VPC CIDR");
    assertIpv4Cidr(answers.sshSource, "SSH CIDR");
    const sshSource = answers.sshSource.trim();
    if (sshSource === "0.0.0.0/0" || sshSource === "::/0") {
        throw new CliError("SSH must not be open to the world. Use your admin IP/CIDR.");
    }
    if (!Number.isInteger(answers.volumeSize) || answers.volumeSize < 10) {
        throw new CliError("Volume size must be an integer of at least 10 GB.");
    }
    if (answers.domain) {
        assertDomain(answers.domain);
    }
    if (answers.reservedIp) {
        assertIpv4(answers.reservedIp, "Reserved IP");
    }
    if (answers.web) {
        if (!answers.domain) {
            throw new CliError("The secure web profile requires a domain.");
        }
        if (!answers.reservedIp) {
            throw new CliError("The secure web profile requires an existing reserved IP.");
        }
        if (!answers.acmeEmail) {
            throw new CliError("The secure web profile requires an ACME contact email.");
        }
        assertEmail(answers.acmeEmail);
    } else if (answers.domain && !answers.reservedIp) {
        throw new CliError("A DNS A record needs an explicit reserved IP. Provide both or neither.");
    }
}

export function defaultCitrodeAnswers(
    overrides: Partial<CitrodeWizardAnswers> = {}
): CitrodeWizardAnswers {
    const baseName = overrides.baseName ?? "citrode";
    return {
        region: "nyc3",
        baseName,
        dropletName: `${baseName}-web-01`,
        size: "s-1vcpu-1gb",
        image: "ubuntu-24-04-x64",
        vpcCidr: "10.70.0.0/16",
        sshSource: "203.0.113.10/32",
        volumeSize: 10,
        web: false,
        ...overrides
    };
}

export function renderCitrodeSecureConfig(answers: CitrodeWizardAnswers): string {
    validateAnswers(answers);
    const web = answers.web;
    const domainBlock =
        answers.domain && answers.reservedIp
            ? `
  domains:
    - name: ${answers.domain}
      records:
        - type: A
          name: "@"
          data: ${answers.reservedIp}
        - type: CNAME
          name: www
          data: ${answers.domain}
`
            : "";
    const reservedIpBlock = answers.reservedIp
        ? `    - ip: ${answers.reservedIp}
      assign_to: ${answers.dropletName}`
        : `    - assign_to: ${answers.dropletName}`;
    const securityBlock = web
        ? `security:
  tls: app-managed
`
        : "";
    const inboundBlock = web
        ? `        - protocol: tcp
          ports: "22"
          sources: ["${answers.sshSource}"]
        - protocol: tcp
          ports: "80,443"
          sources: ["0.0.0.0/0"]`
        : `        - protocol: tcp
          ports: "22"
          sources: ["${answers.sshSource}"]`;
    const stackBlock = web
        ? `
stack:
  name: ${answers.baseName}-web
  droplet: ${answers.dropletName}
  workdir: /opt/${answers.baseName}
  compose:
    inline: |
      services:
        traefik:
          image: traefik:v3.6
          command:
            - --providers.docker=true
            - --entrypoints.web.address=:80
            - --entrypoints.websecure.address=:443
            - --certificatesresolvers.le.acme.email=\${ACME_EMAIL}
            - --certificatesresolvers.le.acme.storage=/letsencrypt/acme.json
            - --certificatesresolvers.le.acme.httpchallenge=true
            - --certificatesresolvers.le.acme.httpchallenge.entrypoint=web
          ports:
            - "80:80"
            - "443:443"
          volumes:
            - /var/run/docker.sock:/var/run/docker.sock:ro
            - traefik-letsencrypt:/letsencrypt
          restart: unless-stopped
        app:
          image: traefik/whoami:v1.11
          labels:
            - traefik.enable=true
            - traefik.http.routers.app.rule=Host(\`\${DOMAIN}\`)
            - traefik.http.routers.app.entrypoints=websecure
            - traefik.http.routers.app.tls.certresolver=le
            - traefik.http.services.app.loadbalancer.server.port=80
          restart: unless-stopped
      volumes:
        traefik-letsencrypt:
  env:
    keys:
      DOMAIN: ${answers.domain}
      ACME_EMAIL: ${answers.acmeEmail}
  health:
    command: "docker compose ps --quiet | grep -q ."
`
        : "";

    return `# Generated by grape init --wizard citrode.
#
# SECURITY: replace ${answers.sshSource} with your admin IP/CIDR before apply.
# ${
        web
            ? "This recipe exposes SSH and public 80/443; Traefik terminates TLS with Let's Encrypt."
            : "This recipe exposes SSH only. Add 80/443 after you have a TLS story."
    }
# The reserved IP is ${answers.reservedIp ? "adopted/assigned" : "created/assigned"} by apply${answers.domain ? " and written into the DNS A record" : ""}.
#
#   grape validate -c ./grape.config.yaml
#   grape audit -c ./grape.config.yaml --strict
#   grape plan -c ./grape.config.yaml
#   grape apply -c ./grape.config.yaml
version: "0.1"
provider: digitalocean
credentials:
  source: env
  env: DO_TOKEN
region: ${answers.region}
${securityBlock}
resources:
  tags:
    - ${answers.baseName}
  ssh_keys:
    - name: ${answers.baseName}-ops
      generate: true
  vpcs:
    - name: ${answers.baseName}
      description: ${answers.baseName} secure ${web ? "web" : "host"} VPC
      ip_range: ${answers.vpcCidr}
  volumes:
    - name: ${answers.baseName}-data
      size_gigabytes: ${answers.volumeSize}
  droplets:
    - name: ${answers.dropletName}
      size: ${answers.size}
      image: ${answers.image}
      vpc: ${answers.baseName}
      volumes: [${answers.baseName}-data]
      tags: [${answers.baseName}]
      backups: true
      monitoring: true
  reserved_ips:
${reservedIpBlock}
  firewalls:
    - name: ${answers.baseName}-web
      droplets: [${answers.dropletName}]
      inbound:
${inboundBlock}
      outbound:
        - protocol: tcp
          ports: "53"
          destinations: ["0.0.0.0/0"]
        - protocol: udp
          ports: "53"
          destinations: ["0.0.0.0/0"]
        - protocol: tcp
          ports: "80,443"
          destinations: ["0.0.0.0/0"]
        - protocol: udp
          ports: "123"
          destinations: ["0.0.0.0/0"]${domainBlock}${stackBlock}`;
}

export async function writeCitrodeSecureConfig(
    answers: CitrodeWizardAnswers,
    options: { out?: string; force?: boolean } = {}
): Promise<WizardWriteResult> {
    const configPath = path.resolve(options.out ?? DEFAULT_INIT_OUT);
    const text = renderCitrodeSecureConfig(answers);
    const config = validateGrapeConfig(parseConfigText(text, configPath));
    const audit = auditGrapeConfig(config);

    if (audit.counts.error > 0 || audit.counts.warning > 0) {
        const details = audit.findings
            .filter((finding) => finding.severity !== "info")
            .map((finding) => `  - ${finding.severity}: ${finding.code} ${finding.message}`)
            .join("\n");
        throw new CliError(`Generated config did not pass strict security audit:\n${details}`);
    }

    try {
        await writeFile(configPath, text, {
            encoding: "utf8",
            flag: options.force ? "w" : "wx"
        });
    } catch (error) {
        const code = error && typeof error === "object" && "code" in error
            ? (error as NodeJS.ErrnoException).code
            : undefined;
        if (code === "EEXIST") {
            throw new CliError(`Refusing to overwrite ${configPath} (pass --force)`);
        }
        throw error;
    }

    return { configPath, config, audit };
}

export async function collectCitrodeAnswers(
    io: WizardIO,
    options: { web?: boolean } = {}
): Promise<CitrodeWizardAnswers> {
    const region = await io.ask("Region", "nyc3");
    const baseName = await io.ask("Base name", "citrode");
    const dropletName = await io.ask("Droplet name", `${baseName}-web-01`);
    const size = await io.ask("Droplet size", "s-1vcpu-1gb");
    const image = await io.ask("Image", "ubuntu-24-04-x64");
    const vpcCidr = await io.ask("VPC CIDR", "10.70.0.0/16");
    const sshSource = await io.ask("Admin SSH CIDR", "203.0.113.10/32");
    const volumeInput = await io.ask("Volume size in GB", "10");
    const web =
        options.web ??
        /^y(es)?$/i.test(await io.ask("Public web with app-managed TLS? (y/N)", "n"));

    const domainInput = await io.ask(
        web ? "Domain (required for public web)" : "Domain (optional)",
        web ? "app.example.com" : ""
    );
    const reservedInput = await io.ask(
        web
            ? "Existing reserved IP (required for DNS/ACME)"
            : "Existing reserved IP (optional; blank = create/assign automatically)",
        ""
    );
    const acmeInput = web ? await io.ask("ACME contact email", "ops@example.com") : "";

    const answers = defaultCitrodeAnswers({
        region,
        baseName,
        dropletName,
        size,
        image,
        vpcCidr,
        sshSource,
        volumeSize: Number(volumeInput),
        web,
        domain: domainInput.trim().replace(/\.$/, "") || undefined,
        reservedIp: reservedInput.trim() || undefined,
        acmeEmail: acmeInput.trim() || undefined
    });

    if (!web && answers.domain && !answers.reservedIp) {
        io.note("Skipping DNS: an A record needs an explicit reserved IP. Add both or neither.");
        answers.domain = undefined;
    }

    validateAnswers(answers);
    return answers;
}

export async function runCitrodeWizard(options: {
    out?: string;
    force?: boolean;
    web?: boolean;
    answers?: Partial<CitrodeWizardAnswers>;
    io?: WizardIO;
}): Promise<WizardWriteResult> {
    if (options.answers) {
        const answers = defaultCitrodeAnswers({
            ...options.answers,
            ...(options.web !== undefined ? { web: options.web } : {})
        });
        validateAnswers(answers);
        return writeCitrodeSecureConfig(answers, { out: options.out, force: options.force });
    }

    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const io: WizardIO = options.io ?? {
        ask: async (question, fallback) => {
            const answer = (await rl.question(`${question} [${fallback}]: `)).trim();
            return answer || fallback;
        },
        note: (message) => println(message)
    };

    try {
        const answers = await collectCitrodeAnswers(io, { web: options.web });
        const result = await writeCitrodeSecureConfig(answers, { out: options.out, force: options.force });
        io.note(`Wrote secure Citrode config to ${result.configPath}`);
        io.note("Next: grape validate -c ./grape.config.yaml");
        io.note("      grape audit -c ./grape.config.yaml --strict");
        io.note("      grape plan -c ./grape.config.yaml");
        io.note("      grape apply -c ./grape.config.yaml");
        return result;
    } finally {
        if (!options.io) {
            rl.close();
        }
    }
}
