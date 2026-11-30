import { type AuditReport } from "../config/audit.js";
import { type GrapeConfig } from "../config/schema.js";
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
export declare function defaultCitrodeAnswers(overrides?: Partial<CitrodeWizardAnswers>): CitrodeWizardAnswers;
export declare function renderCitrodeSecureConfig(answers: CitrodeWizardAnswers): string;
export declare function writeCitrodeSecureConfig(answers: CitrodeWizardAnswers, options?: {
    out?: string;
    force?: boolean;
}): Promise<WizardWriteResult>;
export declare function collectCitrodeAnswers(io: WizardIO, options?: {
    web?: boolean;
}): Promise<CitrodeWizardAnswers>;
export declare function runCitrodeWizard(options: {
    out?: string;
    force?: boolean;
    web?: boolean;
    answers?: Partial<CitrodeWizardAnswers>;
    io?: WizardIO;
}): Promise<WizardWriteResult>;
