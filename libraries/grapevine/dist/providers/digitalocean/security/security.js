import { doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";
export async function listScans(query = {}) {
    const response = await doRequest({
        method: "GET",
        url: "/security/scans",
        params: cleanPayload(query)
    });
    return response.scans ?? [];
}
export async function getLatestScans() {
    const response = await doRequest({
        method: "GET",
        url: "/security/scans/latest"
    });
    return "scan" in response && response.scan ? response.scan : response;
}
export async function getScan(scanId) {
    const response = await doRequest({
        method: "GET",
        url: `/security/scans/${scanId}`
    });
    return "scan" in response && response.scan ? response.scan : response;
}
export async function listSettings(query = {}) {
    return doRequest({
        method: "GET",
        url: "/security/settings",
        params: cleanPayload(query)
    });
}
export async function listAffectedResources(scanId, findingUuid, query = {}) {
    const response = await doRequest({
        method: "GET",
        url: `/security/scans/${scanId}/findings/${findingUuid}/affected_resources`,
        params: cleanPayload(query)
    });
    return response.resources ?? response.affected_resources ?? [];
}
export async function createScan() {
    const response = await doRequest({
        method: "POST",
        url: "/security/scans"
    });
    return "scan" in response && response.scan ? response.scan : response;
}
export async function createScanRule(resource) {
    await doRequest({
        method: "POST",
        url: "/security/scans/rules",
        data: { resource }
    });
}
export async function createSuppression(request) {
    return doRequest({
        method: "POST",
        url: "/security/settings/suppressions",
        data: request
    });
}
export async function updatePlan(request) {
    return doRequest({
        method: "PUT",
        url: "/security/settings/plan",
        data: request
    });
}
export async function deleteSuppression(suppressionUuid) {
    await doRequest({
        method: "DELETE",
        url: `/security/settings/suppressions/${suppressionUuid}`
    });
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/**
 * Poll a scan until `COMPLETED`. `FAILED`, `CSPM_NOT_ENABLED`, and
 * `SCAN_NOT_RUN` throw with the terminal status.
 */
export async function waitForSecurityScan(scanId, options = {}) {
    const timeoutMs = options.timeoutMs ?? 10 * 60 * 1000;
    const pollMs = options.pollMs ?? 5_000;
    const deadline = Date.now() + timeoutMs;
    const failed = new Set(["FAILED", "CSPM_NOT_ENABLED", "SCAN_NOT_RUN"]);
    let current = await getScan(scanId);
    for (;;) {
        if (current.status === "COMPLETED") {
            return current;
        }
        if (current.status && failed.has(current.status)) {
            throw new Error(`Security scan ${scanId} ended with ${current.status}`);
        }
        if (Date.now() > deadline) {
            throw new Error(`Timed out waiting for security scan ${scanId} (last status: ${current.status ?? "unknown"})`);
        }
        await sleep(pollMs);
        current = await getScan(scanId);
    }
}
/** Start a scan and wait for its terminal state. */
export async function runSecurityScanAndWait(options = {}) {
    const scan = await createScan();
    if (!scan.id) {
        throw new Error("Security scan did not return an id");
    }
    return waitForSecurityScan(scan.id, options);
}
//# sourceMappingURL=security.js.map