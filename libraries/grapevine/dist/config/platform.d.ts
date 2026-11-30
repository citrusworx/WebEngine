/**
 * Host platform facts for deployment code and generated-key handling.
 * This is the machine running GrapeVine, not the droplet image.
 */
export declare const hostPlatform: {
    readonly os: NodeJS.Platform;
    readonly isWindows: boolean;
    /**
     * Node applies POSIX permission bits only on POSIX hosts. On Windows the
     * key file relies on the directory ACL; put `.grape/ssh` somewhere only
     * the deploying user can read.
     */
    readonly enforcesPosixFileModes: boolean;
};
