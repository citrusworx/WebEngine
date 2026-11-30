import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { listCdnEndpoints } from "./cdn/cdn.js";
import { listCertificates } from "./certificates/certificates.js";
import { listAllDroplets } from "./droplet/droplet.js";
import { listAllFirewalls } from "./firewall/firewall.js";
import { listAllLoadBalancers } from "./networking/load-balancer.js";
import { listSSHKeys } from "./ssh/ssh.js";
import { listAllVPCs } from "./vpc/vpc.js";

vi.mock("axios", () => {
    const request = vi.fn();
    const isAxiosError = (error: unknown) =>
        Boolean(error && typeof error === "object" && "isAxiosError" in error);
    return {
        default: { request, isAxiosError },
        isAxiosError
    };
});

const mockedAxios = vi.mocked(axios);

describe("DigitalOcean adoption list pagination", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        process.env.DO_TOKEN = "fake-token";
    });

    it.each([
        {
            name: "droplets",
            url: "/droplets",
            key: "droplets",
            first: { id: 1, name: "web-01", status: "active", memory: 1024, image: {}, size: {} },
            second: { id: 2, name: "web-02", status: "active", memory: 1024, image: {}, size: {} },
            load: listAllDroplets
        },
        {
            name: "VPCs",
            url: "/vpcs",
            key: "vpcs",
            first: {
                id: "vpc-1",
                name: "main",
                description: "",
                region: "nyc1",
                ip_range: "10.0.0.0/16",
                default: false,
                urn: "do:vpc:vpc-1",
                created_at: ""
            },
            second: {
                id: "vpc-2",
                name: "apps",
                description: "",
                region: "nyc1",
                ip_range: "10.1.0.0/16",
                default: false,
                urn: "do:vpc:vpc-2",
                created_at: ""
            },
            load: listAllVPCs
        },
        {
            name: "firewalls",
            url: "/firewalls",
            key: "firewalls",
            first: { id: "fw-1", name: "web", status: "succeeded", inbound_rules: [], outbound_rules: [] },
            second: { id: "fw-2", name: "db", status: "succeeded", inbound_rules: [], outbound_rules: [] },
            load: listAllFirewalls
        },
        {
            name: "SSH keys",
            url: "/account/keys",
            key: "ssh_keys",
            first: { id: 1, name: "laptop", fingerprint: "fp-1", public_key: "ssh-ed25519 AAAA" },
            second: { id: 2, name: "ci", fingerprint: "fp-2", public_key: "ssh-ed25519 BBBB" },
            load: listSSHKeys
        },
        {
            name: "load balancers",
            url: "/load_balancers",
            key: "load_balancers",
            first: { id: "lb-1", name: "web", status: "active" },
            second: { id: "lb-2", name: "api", status: "active" },
            load: listAllLoadBalancers
        },
        {
            name: "certificates",
            url: "/certificates",
            key: "certificates",
            first: { id: "cert-1", name: "web" },
            second: { id: "cert-2", name: "api" },
            load: listCertificates
        },
        {
            name: "CDN endpoints",
            url: "/cdn/endpoints",
            key: "endpoints",
            first: { id: "cdn-1", origin: "web.example.com", endpoint: "web.cdn.example.com" },
            second: { id: "cdn-2", origin: "api.example.com", endpoint: "api.cdn.example.com" },
            load: listCdnEndpoints
        }
    ])("$name follow links.pages.next", async ({ url, key, first, second, load }) => {
        const next = `${url}?page=2`;
        mockedAxios.request
            .mockResolvedValueOnce({ data: { [key]: [first], links: { pages: { next } } } })
            .mockResolvedValueOnce({ data: { [key]: [second] } });

        await expect(load()).resolves.toEqual([first, second]);
        expect(mockedAxios.request).toHaveBeenNthCalledWith(
            1,
            expect.objectContaining({ method: "GET", url, params: { per_page: 200 } })
        );
        expect(mockedAxios.request).toHaveBeenNthCalledWith(
            2,
            expect.objectContaining({ method: "GET", url: next, params: undefined })
        );
    });
});
