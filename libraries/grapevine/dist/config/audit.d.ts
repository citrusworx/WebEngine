import type { GrapeConfig } from "./schema.js";
export type AuditSeverity = "error" | "warning" | "info";
export interface AuditFinding {
    code: string;
    severity: AuditSeverity;
    message: string;
    resource?: string;
}
export interface AuditReport {
    provider: "digitalocean";
    region?: string;
    findings: AuditFinding[];
    counts: Record<AuditSeverity, number>;
    /** False when at least one error was found. Strict mode also fails warnings. */
    passed: boolean;
}
export declare function auditGrapeConfig(config: GrapeConfig): AuditReport;
