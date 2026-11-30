import { doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";

/**
 * DigitalOcean Functions API surface.
 *
 * The public API exposes namespaces, scheduled triggers, and namespace access
 * keys. Function actions/packages themselves are deployed with `doctl
 * serverless` / the faas tooling, not this REST API.
 */
export interface FunctionNamespace {
    namespace?: string;
    uuid?: string;
    label?: string;
    region?: string;
    api_host?: string;
    key?: string;
    created_at?: string;
    updated_at?: string;
}

export interface CreateFunctionNamespaceRequest {
    region: string;
    label: string;
}

export interface FunctionScheduledDetails {
    cron: string;
    body?: Record<string, unknown> | null;
}

export interface FunctionTrigger {
    namespace?: string;
    name: string;
    function: string;
    type: string;
    is_enabled: boolean;
    scheduled_details?: FunctionScheduledDetails;
    created_at?: string;
    updated_at?: string;
    scheduled_runs?: {
        last_run_at?: string | null;
        next_run_at?: string | null;
    };
}

export interface CreateFunctionTriggerRequest {
    name: string;
    function: string;
    type: string;
    is_enabled: boolean;
    scheduled_details: FunctionScheduledDetails;
}

export interface UpdateFunctionTriggerRequest {
    is_enabled?: boolean;
    scheduled_details?: FunctionScheduledDetails;
}

export interface FunctionAccessKey {
    id: string;
    name?: string;
    expires_at?: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface FunctionAccessKeyWithSecret extends FunctionAccessKey {
    /** Returned only on creation. */
    secret: string;
}

export interface CreateFunctionAccessKeyRequest {
    name: string;
    /** Human-readable duration, e.g. `7d` or `1h`. Omitted means no expiry. */
    expires_in?: string;
}

export async function listFunctionNamespaces(): Promise<FunctionNamespace[]> {
    const response = await doRequest<{ namespaces?: FunctionNamespace[] }>({
        method: "GET",
        url: "/functions/namespaces"
    });
    return response.namespaces ?? [];
}

export async function getFunctionNamespace(namespaceId: string): Promise<FunctionNamespace> {
    const response = await doRequest<{ namespace: FunctionNamespace }>({
        method: "GET",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}`
    });
    return response.namespace;
}

export async function createFunctionNamespace(
    request: CreateFunctionNamespaceRequest
): Promise<FunctionNamespace> {
    const response = await doRequest<{ namespace: FunctionNamespace }>({
        method: "POST",
        url: "/functions/namespaces",
        data: cleanPayload(request)
    });
    return response.namespace;
}

export async function deleteFunctionNamespace(namespaceId: string): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}`
    });
}

export async function listFunctionTriggers(namespaceId: string): Promise<FunctionTrigger[]> {
    const response = await doRequest<{ triggers?: FunctionTrigger[] }>({
        method: "GET",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers`
    });
    return response.triggers ?? [];
}

export async function createFunctionTrigger(
    namespaceId: string,
    request: CreateFunctionTriggerRequest
): Promise<FunctionTrigger> {
    const response = await doRequest<{ trigger: FunctionTrigger }>({
        method: "POST",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers`,
        data: cleanPayload(request)
    });
    return response.trigger;
}

export async function getFunctionTrigger(
    namespaceId: string,
    triggerName: string
): Promise<FunctionTrigger> {
    const response = await doRequest<{ trigger: FunctionTrigger }>({
        method: "GET",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers/${encodeURIComponent(triggerName)}`
    });
    return response.trigger;
}

export async function updateFunctionTrigger(
    namespaceId: string,
    triggerName: string,
    request: UpdateFunctionTriggerRequest
): Promise<FunctionTrigger> {
    const response = await doRequest<{ trigger: FunctionTrigger }>({
        method: "PUT",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers/${encodeURIComponent(triggerName)}`,
        data: cleanPayload(request)
    });
    return response.trigger;
}

export async function deleteFunctionTrigger(
    namespaceId: string,
    triggerName: string
): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/triggers/${encodeURIComponent(triggerName)}`
    });
}

export async function listFunctionAccessKeys(namespaceId: string): Promise<FunctionAccessKey[]> {
    const response = await doRequest<{ access_keys?: FunctionAccessKey[] }>({
        method: "GET",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/keys`
    });
    return response.access_keys ?? [];
}

export async function createFunctionAccessKey(
    namespaceId: string,
    request: CreateFunctionAccessKeyRequest
): Promise<FunctionAccessKeyWithSecret> {
    const response = await doRequest<{ access_key: FunctionAccessKeyWithSecret }>({
        method: "POST",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/keys`,
        data: cleanPayload(request)
    });
    return response.access_key;
}

export async function updateFunctionAccessKey(
    namespaceId: string,
    keyId: string,
    name: string
): Promise<FunctionAccessKey> {
    const response = await doRequest<{ access_key: FunctionAccessKey }>({
        method: "PUT",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/keys/${encodeURIComponent(keyId)}`,
        data: { name }
    });
    return response.access_key;
}

export async function deleteFunctionAccessKey(
    namespaceId: string,
    keyId: string
): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/functions/namespaces/${encodeURIComponent(namespaceId)}/keys/${encodeURIComponent(keyId)}`
    });
}
