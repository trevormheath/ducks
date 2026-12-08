import { S3Client } from "@aws-sdk/client-s3";
import { parseEnv } from "@neon/env";
import config from "../../neon";

/** The private bucket declared in neon.ts. Nothing in the app stores files yet. */
export const UPLOADS_BUCKET = "uploads";

/**
 * Creates an S3 client for Neon Object Storage. Used by the app (src/lib/storage.ts) and by scripts.
 *
 * `neon deploy` writes the four AWS_* variables into .env.local. parseEnv checks they are
 * all set and names any that are missing.
 */
export function createStorage(): S3Client {
  const { storage } = parseEnv(config, [
    "AWS_ACCESS_KEY_ID",
    "AWS_SECRET_ACCESS_KEY",
    "AWS_ENDPOINT_URL_S3",
    "AWS_REGION",
  ]);

  return new S3Client({
    region: storage.region,
    endpoint: storage.endpoint,
    // Passed explicitly so the client never falls back to other AWS logins on this machine.
    credentials: {
      accessKeyId: storage.accessKeyId,
      secretAccessKey: storage.secretAccessKey,
    },
    forcePathStyle: true, // Neon uses path-style addresses: <endpoint>/<bucket>/<key>
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
}
