import { doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";
export async function listFunctionNamespaces() {
    const response = await doRequest({
        method: "GET",
        url: "/functions/namespaces"
    });
    return response.namespaces ?? [];
}
export async function getFunctionNamespace(namespaceId) {
    const response = await doRequest({
        method: "GET",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}`
    });
    return response.namespace;
}
export async function createFunctionNamespace(request) {
    const response = await doRequest({
        method: "POST",
        url: "/functions/namespaces",
        data: cleanPayload(request)
    });
    return response.namespace;
}
export async function deleteFunctionNamespace(namespaceId) {
    await doRequest({
        method: "DELETE",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}`
    });
}
export async function listFunctionTriggers(namespaceId) {
    const response = await doRequest({
        method: "GET",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers`
    });
    return response.triggers ?? [];
}
export async function createFunctionTrigger(namespaceId, request) {
    const response = await doRequest({
        method: "POST",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers`,
        data: cleanPayload(request)
    });
    return response.trigger;
}
export async function getFunctionTrigger(namespaceId, triggerName) {
    const response = await doRequest({
        method: "GET",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers/${encodeURIComponent(triggerName)}`
    });
    return response.trigger;
}
export async function updateFunctionTrigger(namespaceId, triggerName, request) {
    const response = await doRequest({
        method: "PUT",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers/${encodeURIComponent(triggerName)}`,
        data: cleanPayload(request)
    });
    return response.trigger;
}
export async function deleteFunctionTrigger(namespaceId, triggerName) {
    await doRequest({
        method: "DELETE",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers/${encodeURIComponent(triggerName)}`
    });
}
export async function listFunctionAccessKeys(namespaceId) {
    const response = await doRequest({
        method: "GET",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/keys`
    });
    return response.access_keys ?? [];
}
export async function createFunctionAccessKey(namespaceId, request) {
    const response = await doRequest({
        method: "POST",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/keys`,
        data: cleanPayload(request)
    });
    return response.access_key;
}
export async function updateFunctionAccessKey(namespaceId, keyId, name) {
    const response = await doRequest({
        method: "PUT",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/keys/${encodeURIComponent(keyId)}`,
        data: { name }
    });
    return response.access_key;
}
export async function deleteFunctionAccessKey(namespaceId, keyId) {
    await doRequest({
        method: "DELETE",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/keys/${encodeURIComponent(keyId)}`
    });
}
//# sourceMappingURL=functions.js.map