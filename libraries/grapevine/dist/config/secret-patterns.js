/** Heuristic names for environment keys that usually carry secrets. */
export const SECRET_ENV_KEY = /(^|_)(PASS|PASSWORD|SECRET|TOKEN|PRIVATE|ACCESS_KEY|API_KEY|CREDENTIALS?)(_|$)/i;
/** Heuristic values that look like secret assignments in a shell/cloud-init file. */
export const SECRET_VALUE = /(PASSWORD|SECRET|TOKEN|PRIVATE KEY|BEGIN [A-Z ]*PRIVATE KEY)\s*[:=]/i;
export function looksLikeSecretKey(key) {
    return SECRET_ENV_KEY.test(key);
}
export function looksLikeSecretValue(value) {
    return SECRET_VALUE.test(value);
}
//# sourceMappingURL=secret-patterns.js.map