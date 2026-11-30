import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DigitalOceanError } from "../client.js";
import { spacesRequest } from "./client.js";
import {
    createSpace,
    createSpacePresignedUrl,
    copySpaceObject,
    deleteSpace,
    deleteSpaceObject,
    deleteSpaceObjects,
    getSpaceAcl,
    listSpaceObjects,
    listSpaces,
    parseListBuckets,
    parseListObjects,
    parseSpaceAcl,
    putSpaceAcl,
    putSpaceObject
} from "./spaces.js";

vi.mock("axios", () => {
    const request = vi.fn();
    const isAxiosError = (error: unknown) => Boolean(error && typeof error === "object" && "isAxiosError" in error);
    return {
        default: { request, isAxiosError },
        isAxiosError
    };
});

const mockedAxios = vi.mocked(axios);

const credentials = {
    accessKeyId: "spaces-key",
    secretAccessKey: "spaces-secret"
};

describe("digitalocean spaces", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        delete process.env.DO_SPACES_ACCESS_KEY_ID;
        delete process.env.DO_SPACES_SECRET_ACCESS_KEY;
    });

    it("parses ListBuckets XML", () => {
        const buckets = parseListBuckets(`<?xml version="1.0" encoding="UTF-8"?>
<ListAllMyBucketsResult>
  <Buckets>
    <Bucket>
      <Name>juice-static</Name>
      <CreationDate>2023-05-01T12:00:00.000Z</CreationDate>
    </Bucket>
  </Buckets>
</ListAllMyBucketsResult>`);
        expect(buckets).toEqual([{ name: "juice-static", creation_date: "2023-05-01T12:00:00.000Z" }]);
    });

    it("lists buckets with a signed GET against the regional endpoint", async () => {
        mockedAxios.request.mockResolvedValue({ status: 200, data: "<ListAllMyBucketsResult><Buckets></Buckets></ListAllMyBucketsResult>" });
        await expect(listSpaces("nyc3", { credentials })).resolves.toEqual([]);
        expect(mockedAxios.request).toHaveBeenCalledWith(
            expect.objectContaining({
                method: "GET",
                url: "https://nyc3.digitaloceanspaces.com/",
                headers: expect.objectContaining({
                    Authorization: expect.stringMatching(/^AWS4-HMAC-SHA256 Credential=spaces-key\//),
                    "x-amz-content-sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
                })
            })
        );
    });

    it("creates a bucket with x-amz-acl on the bucket host", async () => {
        mockedAxios.request.mockResolvedValue({ status: 200, data: "" });
        const created = await createSpace(
            { name: "juice-static", region: "nyc3", acl: "public-read" },
            { credentials }
        );
        expect(created).toEqual({
            name: "juice-static",
            region: "nyc3",
            origin: "juice-static.nyc3.digitaloceanspaces.com",
            acl: "public-read"
        });
        expect(mockedAxios.request).toHaveBeenCalledWith(
            expect.objectContaining({
                method: "PUT",
                url: "https://juice-static.nyc3.digitaloceanspaces.com/",
                headers: expect.objectContaining({
                    "x-amz-acl": "public-read",
                    Authorization: expect.stringContaining("SignedHeaders=host;x-amz-acl;x-amz-content-sha256;x-amz-date")
                })
            })
        );
    });

    it("deletes a bucket and surfaces BucketNotEmpty", async () => {
        mockedAxios.request.mockResolvedValueOnce({ status: 204, data: "" });
        await deleteSpace("juice-static", "nyc3", { credentials });
        expect(mockedAxios.request).toHaveBeenCalledWith(
            expect.objectContaining({
                method: "DELETE",
                url: "https://juice-static.nyc3.digitaloceanspaces.com/"
            })
        );

        mockedAxios.request.mockResolvedValueOnce({
            status: 409,
            data: "<Error><Code>BucketNotEmpty</Code><Message>The bucket you tried to delete is not empty.</Message><RequestId>req-9</RequestId></Error>"
        });
        const error = await deleteSpace("juice-static", "nyc3", { credentials }).catch((caught: unknown) => caught);
        expect(error).toBeInstanceOf(DigitalOceanError);
        expect(error).toMatchObject({
            message: "The bucket you tried to delete is not empty.",
            status: 409,
            id: "BucketNotEmpty",
            requestId: "req-9"
        });
    });

    it("refuses to call Spaces without access keys", async () => {
        await expect(spacesRequest({ method: "GET", region: "nyc3" })).rejects.toThrow(/DO_SPACES_ACCESS_KEY_ID/);
        expect(mockedAxios.request).not.toHaveBeenCalled();
    });

    it("parses ListObjectsV2 XML with decoded keys and a continuation token", () => {
        const list = parseListObjects(`<?xml version="1.0" encoding="UTF-8"?>
<ListBucketResult>
  <Name>juice-static</Name>
  <IsTruncated>true</IsTruncated>
  <NextContinuationToken>tok/1</NextContinuationToken>
  <Contents>
    <Key>index.html</Key>
    <LastModified>2026-01-01T00:00:00.000Z</LastModified>
    <ETag>&quot;abc&quot;</ETag>
    <Size>70</Size>
  </Contents>
  <Contents>
    <Key>assets/a&amp;b.js</Key>
    <Size>5</Size>
  </Contents>
</ListBucketResult>`);

        expect(list.truncated).toBe(true);
        expect(list.next_token).toBe("tok/1");
        expect(list.objects).toEqual([
            {
                key: "index.html",
                size: 70,
                last_modified: "2026-01-01T00:00:00.000Z",
                etag: "abc"
            },
            { key: "assets/a&b.js", size: 5 }
        ]);
    });

    it("parses public-read and private bucket ACLs", () => {
        const publicAcl = `<AccessControlPolicy><AccessControlList>
            <Grant>
                <Grantee><URI>http://acs.amazonaws.com/groups/global/AllUsers</URI></Grantee>
                <Permission>READ</Permission>
            </Grant>
        </AccessControlList></AccessControlPolicy>`;
        const privateAcl = `<AccessControlPolicy><AccessControlList>
            <Grant>
                <Grantee><ID>owner</ID></Grantee>
                <Permission>FULL_CONTROL</Permission>
            </Grant>
        </AccessControlList></AccessControlPolicy>`;

        expect(parseSpaceAcl(publicAcl)).toBe("public-read");
        expect(parseSpaceAcl(privateAcl)).toBe("private");
    });

    it("puts an object with a signed path, content type, and optional ACL", async () => {
        mockedAxios.request.mockResolvedValueOnce({
            status: 200,
            data: "",
            headers: { etag: '"etag-1"' }
        });

        const written = await putSpaceObject(
            "juice-static",
            "nyc3",
            "assets/app.js",
            "console.log(1)",
            { credentials, content_type: "text/javascript", acl: "public-read" }
        );

        expect(written).toEqual({
            bucket: "juice-static",
            key: "assets/app.js",
            bytes: 14,
            acl: "public-read",
            etag: "etag-1"
        });
        expect(mockedAxios.request).toHaveBeenCalledWith(
            expect.objectContaining({
                method: "PUT",
                url: "https://juice-static.nyc3.digitaloceanspaces.com/assets/app.js",
                data: "console.log(1)"
            })
        );
        expect(mockedAxios.request.mock.calls.at(-1)?.[0].headers).toEqual(
            expect.objectContaining({
                "content-type": "text/javascript",
                "x-amz-acl": "public-read"
            })
        );
    });

    it("lists and deletes objects on the bucket host", async () => {
        mockedAxios.request.mockResolvedValueOnce({
            status: 200,
            data: "<ListBucketResult><IsTruncated>false</IsTruncated><Contents><Key>assets/a&amp;b.js</Key><Size>5</Size></Contents></ListBucketResult>"
        });

        const list = await listSpaceObjects("juice-static", "nyc3", {
            credentials,
            prefix: "assets/",
            max_keys: 10
        });
        expect(list.objects).toEqual([{ key: "assets/a&b.js", size: 5 }]);
        const listUrl = String(mockedAxios.request.mock.calls.at(-1)?.[0].url ?? "");
        expect(listUrl).toContain("https://juice-static.nyc3.digitaloceanspaces.com/?");
        expect(listUrl).toContain("list-type=2");
        expect(listUrl).toContain("max-keys=10");
        expect(listUrl).toContain("prefix=assets%2F");

        mockedAxios.request.mockResolvedValueOnce({ status: 204, data: "" });
        await deleteSpaceObject("juice-static", "nyc3", "old/file.png", { credentials });
        expect(mockedAxios.request).toHaveBeenCalledWith(
            expect.objectContaining({
                method: "DELETE",
                url: "https://juice-static.nyc3.digitaloceanspaces.com/old/file.png"
            })
        );
    });

    it("reads and updates a bucket ACL", async () => {
        mockedAxios.request.mockResolvedValueOnce({
            status: 200,
            data: `<AccessControlPolicy><AccessControlList><Grant><Grantee><URI>http://acs.amazonaws.com/groups/global/AllUsers</URI></Grantee><Permission>READ</Permission></Grant></AccessControlList></AccessControlPolicy>`
        });
        await expect(getSpaceAcl("juice-static", "nyc3", { credentials })).resolves.toBe("public-read");
        expect(String(mockedAxios.request.mock.calls.at(-1)?.[0].url ?? "")).toContain("?acl=");

        mockedAxios.request.mockResolvedValueOnce({ status: 200, data: "" });
        await putSpaceAcl("juice-static", "nyc3", "private", { credentials });
        expect(mockedAxios.request).toHaveBeenCalledWith(
            expect.objectContaining({
                method: "PUT",
                url: "https://juice-static.nyc3.digitaloceanspaces.com/?acl="
            })
        );
        expect(mockedAxios.request.mock.calls.at(-1)?.[0].headers).toEqual(
            expect.objectContaining({ "x-amz-acl": "private" })
        );
    });

    it("deletes objects in bulk with Content-MD5", async () => {
        mockedAxios.request.mockResolvedValueOnce({
            status: 200,
            data: `<DeleteResult><Deleted><Key>a.txt</Key></Deleted><Deleted><Key>b.txt</Key></Deleted><Error><Key>c.txt</Key><Code>AccessDenied</Code><Message>Denied</Message></Error></DeleteResult>`
        });

        await expect(
            deleteSpaceObjects("juice-static", "nyc3", ["a.txt", "b.txt", "c.txt"], { credentials })
        ).resolves.toEqual({
            deleted: ["a.txt", "b.txt"],
            errors: [{ key: "c.txt", code: "AccessDenied", message: "Denied" }]
        });

        const call = mockedAxios.request.mock.calls.at(-1)?.[0];
        expect(call).toEqual(
            expect.objectContaining({
                method: "POST",
                url: expect.stringContaining("https://juice-static.nyc3.digitaloceanspaces.com/?delete="),
                data: expect.stringContaining("<Key>a.txt</Key>")
            })
        );
        expect(call?.headers).toEqual(expect.objectContaining({ "content-md5": expect.any(String) }));
    });

    it("copies an object with an encoded x-amz-copy-source", async () => {
        mockedAxios.request.mockResolvedValueOnce({
            status: 200,
            data: `<CopyObjectResult><ETag>&quot;etag-2&quot;</ETag></CopyObjectResult>`
        });

        await expect(
            copySpaceObject("juice-static", "nyc3", "assets/a b.js", "backup/a b.js", {
                credentials,
                metadata_directive: "COPY"
            })
        ).resolves.toEqual({
            bucket: "juice-static",
            key: "backup/a b.js",
            etag: "etag-2"
        });
        const call = mockedAxios.request.mock.calls.at(-1)?.[0];
        expect(call).toEqual(
            expect.objectContaining({
                method: "PUT",
                url: "https://juice-static.nyc3.digitaloceanspaces.com/backup/a%20b.js"
            })
        );
        expect(call?.headers).toEqual(
            expect.objectContaining({
                "x-amz-copy-source": "/juice-static/assets/a%20b.js",
                "x-amz-metadata-directive": "COPY"
            })
        );
    });

    it("presigns an object URL without a network call", () => {
        const before = mockedAxios.request.mock.calls.length;
        const url = createSpacePresignedUrl("juice-static", "nyc3", "assets/a b.js", {
            credentials,
            expires_seconds: 600
        });

        expect(mockedAxios.request.mock.calls.length).toBe(before);
        expect(url).toContain("https://juice-static.nyc3.digitaloceanspaces.com/assets/a%20b.js?");
        expect(url).toContain("X-Amz-Algorithm=AWS4-HMAC-SHA256");
        expect(url).toContain("X-Amz-Expires=600");
        expect(url).toContain("X-Amz-Signature=");
    });
});
