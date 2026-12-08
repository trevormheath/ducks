import "server-only";
import { createStorage } from "./storage-client";

export { UPLOADS_BUCKET } from "./storage-client";

// One client per server process, reused across requests and hot reloads.
const globalForStorage = globalThis as typeof globalThis & {
  __storage?: ReturnType<typeof createStorage>;
};

/** The S3 client for Neon Object Storage. Server-side only. */
export function getStorage() {
  globalForStorage.__storage ??= createStorage();
  return globalForStorage.__storage;
}
