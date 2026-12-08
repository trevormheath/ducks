/**
 * Proves the app can use both Neon services with the settings in .env.local:
 *   1. Postgres: runs a query through the app's own database layer.
 *   2. Object Storage: writes a small file, reads it back, then deletes it.
 *
 * Run with: npm run check:neon
 */
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { loadEnvConfig } from "@next/env";
import { sql } from "drizzle-orm";
import { createDb } from "../src/db/client";
import { items } from "../src/db/schema";
import { createStorage, UPLOADS_BUCKET } from "../src/lib/storage-client";

loadEnvConfig(process.cwd());

async function checkPostgres() {
  const db = createDb();
  try {
    const [info] = await db.execute<{ version: string; database: string }>(
      sql`select split_part(version(), ' ', 2) as version, current_database() as database`,
    );
    const itemCount = await db.$count(items);
    const pooled = new URL(process.env.DATABASE_URL ?? "").hostname.includes("-pooler");
    console.log(
      `Postgres OK: version ${info.version}, database "${info.database}", ` +
        `${itemCount} items, pooled connection: ${pooled ? "yes" : "no"}`,
    );
  } finally {
    await db.$client.end();
  }
}

async function checkObjectStorage() {
  const storage = createStorage();
  const key = `health/check-${Date.now()}.txt`;
  const body = `ducks storage check ${new Date().toISOString()}`;
  try {
    await storage.send(
      new PutObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key, Body: body, ContentType: "text/plain" }),
    );
    const read = await storage.send(new GetObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }));
    const text = await read.Body?.transformToString();
    if (text !== body) throw new Error(`Read back different content from ${UPLOADS_BUCKET}/${key}`);
    await storage.send(new DeleteObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }));
    console.log(`Object Storage OK: wrote, read back and deleted ${UPLOADS_BUCKET}/${key}`);
  } finally {
    storage.destroy();
  }
}

async function main() {
  let failed = false;
  for (const [name, check] of [
    ["Postgres", checkPostgres],
    ["Object Storage", checkObjectStorage],
  ] as const) {
    try {
      await check();
    } catch (error) {
      failed = true;
      console.error(`${name} FAILED: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (failed) process.exitCode = 1;
}

void main();
