/** SHA256 of an empty payload. Required on SigV4 requests with no body. */
export declare const EMPTY_PAYLOAD_SHA256 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
export interface SpacesSignatureInput {
    method: string;
    host: string;
    path?: string;
    query?: Record<string, string | undefined>;
    headers?: Record<string, string>;
    body?: string | Buffer;
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
    now?: Date;
}
export interface SpacesSignature {
    authorization: string;
    headers: Record<string, string>;
    canonicalRequest: string;
    queryString: string;
}
export interface SpacesPresignInput {
    method: string;
    host: string;
    path?: string;
    query?: Record<string, string | undefined>;
    expiresSeconds?: number;
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
    now?: Date;
}
/**
 * Query-string SigV4 (presigned URL) for a GET/PUT. The host header is the
 * only signed header, matching the S3 presign form.
 */
export declare function presignSpacesUrl(input: SpacesPresignInput): string;
export declare function canonicalUri(path?: string): string;
export declare function canonicalQueryString(query?: Record<string, string | undefined>): string;
/**
 * AWS Signature Version 4 for the DigitalOcean Spaces (S3-compatible) API.
 * Service is always `s3`. The region slug is the Spaces region (`nyc3`, …).
 */
export declare function signSpacesRequest(input: SpacesSignatureInput): SpacesSignature;
