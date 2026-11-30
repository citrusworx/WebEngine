import { beforeEach, describe, expect, it, vi } from "vitest";
import { doRequest } from "../client.js";
import {
    createFunctionAccessKey,
    createFunctionNamespace,
    createFunctionTrigger,
    deleteFunctionAccessKey,
    deleteFunctionNamespace,
    deleteFunctionTrigger,
    getFunctionNamespace,
    getFunctionTrigger,
    listFunctionAccessKeys,
    listFunctionNamespaces,
    listFunctionTriggers,
    updateFunctionAccessKey,
    updateFunctionTrigger
} from "./functions.js";

vi.mock("../client.js", () => ({
    doRequest: vi.fn()
}));

const mockedRequest = vi.mocked(doRequest);

const namespace = {
    namespace: "fn-1",
    uuid: "uuid-1",
    label: "prod",
    region: "nyc1",
    api_host: "https://fn-1.example"
};

const trigger = {
    name: "nightly",
    function: "hello",
    type: "SCHEDULED",
    is_enabled: true,
    scheduled_details: { cron: "0 0 * * *" }
};

describe("digitalocean functions", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("lists, creates, gets, and deletes namespaces", async () => {
        mockedRequest.mockResolvedValueOnce({ namespaces: [namespace] });
        await expect(listFunctionNamespaces()).resolves.toEqual([namespace]);
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "GET",
            url: "/functions/namespaces"
        });

        mockedRequest.mockResolvedValueOnce({ namespace });
        await createFunctionNamespace({ region: "nyc1", label: "prod" });
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "POST",
            url: "/functions/namespaces",
            data: { region: "nyc1", label: "prod" }
        });

        mockedRequest.mockResolvedValueOnce({ namespace });
        await expect(getFunctionNamespace("fn-1")).resolves.toEqual(namespace);
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "GET",
            url: "/functions/namespaces/fn-1"
        });

        mockedRequest.mockResolvedValueOnce(undefined);
        await deleteFunctionNamespace("fn-1");
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "DELETE",
            url: "/functions/namespaces/fn-1"
        });
    });

    it("covers scheduled trigger CRUD", async () => {
        mockedRequest.mockResolvedValueOnce({ triggers: [trigger] });
        await expect(listFunctionTriggers("fn-1")).resolves.toEqual([trigger]);

        mockedRequest.mockResolvedValueOnce({ trigger });
        await createFunctionTrigger("fn-1", {
            name: "nightly",
            function: "hello",
            type: "SCHEDULED",
            is_enabled: true,
            scheduled_details: { cron: "0 0 * * *" }
        });
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "POST",
            url: "/functions/namespaces/fn-1/triggers",
            data: {
                name: "nightly",
                function: "hello",
                type: "SCHEDULED",
                is_enabled: true,
                scheduled_details: { cron: "0 0 * * *" }
            }
        });

        mockedRequest.mockResolvedValueOnce({ trigger });
        await getFunctionTrigger("fn-1", "nightly");
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "GET",
            url: "/functions/namespaces/fn-1/triggers/nightly"
        });

        mockedRequest.mockResolvedValueOnce({ trigger: { ...trigger, is_enabled: false } });
        await updateFunctionTrigger("fn-1", "nightly", { is_enabled: false });
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "PUT",
            url: "/functions/namespaces/fn-1/triggers/nightly",
            data: { is_enabled: false }
        });

        mockedRequest.mockResolvedValueOnce(undefined);
        await deleteFunctionTrigger("fn-1", "nightly");
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "DELETE",
            url: "/functions/namespaces/fn-1/triggers/nightly"
        });
    });

    it("covers namespace access keys", async () => {
        const key = { id: "dof_v1_1", name: "ci" };
        mockedRequest.mockResolvedValueOnce({ access_keys: [key] });
        await expect(listFunctionAccessKeys("fn-1")).resolves.toEqual([key]);
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "GET",
            url: "/functions/namespaces/fn-1/keys"
        });

        mockedRequest.mockResolvedValueOnce({ access_key: { ...key, secret: "secret" } });
        await expect(
            createFunctionAccessKey("fn-1", { name: "ci", expires_in: "7d" })
        ).resolves.toMatchObject({ id: "dof_v1_1", secret: "secret" });
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "POST",
            url: "/functions/namespaces/fn-1/keys",
            data: { name: "ci", expires_in: "7d" }
        });

        mockedRequest.mockResolvedValueOnce({ access_key: { ...key, name: "renamed" } });
        await updateFunctionAccessKey("fn-1", "dof_v1_1", "renamed");
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "PUT",
            url: "/functions/namespaces/fn-1/keys/dof_v1_1",
            data: { name: "renamed" }
        });

        mockedRequest.mockResolvedValueOnce(undefined);
        await deleteFunctionAccessKey("fn-1", "dof_v1_1");
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "DELETE",
            url: "/functions/namespaces/fn-1/keys/dof_v1_1"
        });
    });
});
