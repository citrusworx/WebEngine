import { beforeEach, describe, expect, it, vi } from "vitest";
import { doRequest } from "../providers/digitalocean/client.js";
import { createApp } from "../providers/digitalocean/apps/apps.js";
import {
    createDatabase,
    pickDatabaseConnection
} from "../providers/digitalocean/databases/databases.js";
import { createDroplet } from "../providers/digitalocean/droplet/droplet.js";
import { createFireWall } from "../providers/digitalocean/firewall/firewall.js";
import { createAlertPolicy } from "../providers/digitalocean/monitoring/monitoring.js";
import { createLoadBalancer } from "../providers/digitalocean/networking/load-balancer.js";
import { createVPC } from "../providers/digitalocean/vpc/vpc.js";
import { createReplay, readFixture, type RecordedExchange } from "./recorded.js";

vi.mock("../providers/digitalocean/client.js", () => ({
    doRequest: vi.fn()
}));

const mockedRequest = vi.mocked(doRequest);

function replay(exchanges: RecordedExchange[]) {
    const recorder = createReplay(exchanges);
    mockedRequest.mockImplementation(recorder.request as unknown as typeof doRequest);
    return recorder;
}

describe("DigitalOcean recorded create contracts", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("POST /apps keeps the App Platform spec intact and parses deployment state", async () => {
        const recorder = replay([
            { method: "POST", path: "/apps", response: readFixture("app-create.json") }
        ]);
        const spec = {
            name: "mm-contract",
            region: "nyc",
            ingress: {
                rules: [{ match: { path: { prefix: "/api" } }, component: { name: "api" } }]
            },
            features: ["buildpack-stack=ubuntu-22"],
            services: [
                {
                    name: "api",
                    git: {
                        repo_clone_url: "https://github.com/example/repo.git",
                        branch: "main"
                    },
                    routes: [{ path: "/api", preserve_path_prefix: true }]
                }
            ]
        };

        const app = await createApp({ spec });

        expect(app.id).toBe("app-contract-1");
        expect(app.live_url).toBe("https://mm-contract.ondigitalocean.app");
        expect(app.active_deployment?.phase).toBe("ACTIVE");
        expect(recorder.requests).toHaveLength(1);
        expect(recorder.requests[0]).toMatchObject({
            method: "POST",
            url: "/apps",
            data: { spec }
        });
    });

    it("POST /databases parses public and private connections", async () => {
        const recorder = replay([
            { method: "POST", path: "/databases", response: readFixture("database-create.json") }
        ]);

        const database = await createDatabase({
            name: "contract-db",
            engine: "pg",
            version: "16",
            region: "nyc3",
            size: "db-s-1vcpu-1gb"
        });

        expect(database.id).toBe("db-contract-1");
        expect(database.status).toBe("online");
        expect(pickDatabaseConnection(database, true)?.host).toBe("private-db.example.com");
        expect(pickDatabaseConnection(database, false)?.host).toBe("public-db.example.com");
        expect(recorder.requests[0]).toMatchObject({
            method: "POST",
            url: "/databases",
            data: {
                name: "contract-db",
                engine: "pg",
                version: "16",
                region: "nyc3",
                size: "db-s-1vcpu-1gb",
                num_nodes: 1
            }
        });
    });

    it("POST /load_balancers sends the declared blueprint", async () => {
        const recorder = replay([
            {
                method: "POST",
                path: "/load_balancers",
                response: readFixture("load-balancer-create.json")
            }
        ]);
        const blueprint = {
            name: "contract-lb",
            region: "nyc3",
            droplet_ids: [424242],
            forwarding_rules: [
                {
                    entry_protocol: "http",
                    entry_port: 80,
                    target_protocol: "http",
                    target_port: 8080
                }
            ],
            health_check: {
                protocol: "http",
                port: 8080,
                path: "/",
                check_interval_seconds: 10,
                response_timeout_seconds: 5,
                unhealthy_threshold: 3,
                healthy_threshold: 5
            }
        };

        const loadBalancer = await createLoadBalancer(blueprint);

        expect(loadBalancer.id).toBe("lb-contract-1");
        expect(loadBalancer.ip).toBe("203.0.113.10");
        expect(recorder.requests[0]).toMatchObject({
            method: "POST",
            url: "/load_balancers",
            data: blueprint
        });
    });

    it("POST /monitoring/alerts parses the created policy", async () => {
        const recorder = replay([
            {
                method: "POST",
                path: "/monitoring/alerts",
                response: readFixture("alert-policy-create.json")
            }
        ]);
        const policy = {
            alerts: { email: ["ops@example.com"] },
            compare: "GreaterThan" as const,
            description: "High CPU",
            enabled: true,
            type: "v1/insights/droplet/cpu",
            value: 80,
            window: "5m"
        };

        const created = await createAlertPolicy(policy);

        expect(created.uuid).toBe("alert-contract-1");
        expect(created.description).toBe("High CPU");
        expect(recorder.requests[0]).toMatchObject({
            method: "POST",
            url: "/monitoring/alerts",
            data: policy
        });
    });

    it("covers the core stack create chain: VPC, droplet, firewall", async () => {
        const recorder = replay([
            { method: "POST", path: "/vpcs", response: readFixture("vpc-create.json") },
            { method: "POST", path: "/droplets", response: readFixture("droplet-create.json") },
            { method: "POST", path: "/firewalls", response: readFixture("firewall-create.json") }
        ]);

        const vpc = await createVPC({
            name: "contract-vpc",
            region: "nyc3",
            ip_range: "10.10.0.0/16"
        });
        const droplet = await createDroplet({
            name: "contract-droplet",
            region: "nyc3",
            size: "s-1vcpu-1gb",
            image: "ubuntu-24-04-x64",
            vpc_uuid: vpc.id,
            ssh_keys: [7]
        });
        const firewall = await createFireWall({
            name: "contract-fw",
            droplet_ids: [droplet.id!],
            inbound_rules: [
                {
                    protocol: "tcp",
                    ports: "22",
                    sources: { addresses: ["203.0.113.10/32"] }
                }
            ],
            outbound_rules: [
                {
                    protocol: "tcp",
                    ports: "all",
                    destinations: { addresses: ["0.0.0.0/0"] }
                }
            ]
        });

        expect(vpc.id).toBe("vpc-contract-1");
        expect(droplet.id).toBe(424242);
        expect(firewall.id).toBe("fw-contract-1");
        expect(recorder.requests.map((request) => `${request.method} ${request.url}`)).toEqual([
            "POST /vpcs",
            "POST /droplets",
            "POST /firewalls"
        ]);
        expect(recorder.requests[1]?.data).toMatchObject({
            name: "contract-droplet",
            vpc_uuid: "vpc-contract-1",
            ssh_keys: [7]
        });
    });

    it("fails when a provider call has no recorded exchange", async () => {
        replay([]);

        await expect(createApp({ spec: { name: "unrecorded" } })).rejects.toThrow(
            /No recorded contract exchange for POST \/apps/
        );
    });
});
