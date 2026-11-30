/** Heuristic names for environment keys that usually carry secrets. */
export declare const SECRET_ENV_KEY: RegExp;
/** Heuristic values that look like secret assignments in a shell/cloud-init file. */
export declare const SECRET_VALUE: RegExp;
export declare function looksLikeSecretKey(key: string): boolean;
export declare function looksLikeSecretValue(value: string): boolean;
