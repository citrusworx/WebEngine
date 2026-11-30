/**
 * Host platform facts for deployment code and generated-key handling.
 * This is the machine running GrapeVine, not the droplet image.
 */
export const hostPlatform = {
    os: process.platform,
    isWindows: process.platform === "win32",
    /**
     * Node applies POSIX permission bits only on POSIX hosts. On Windows the
     * key file relies on the directory ACL; put `.grape/ssh` somewhere only
     * the deploying user can read.
     */
    enforcesPosixFileModes: process.platform !== "win32"
};
//# sourceMappingURL=platform.js.map