import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/** Opens a Drizzle connection to Postgres. Used by the app (src/db/index.ts) and by scripts. */
export function createDb(url: string | undefined = process.env.DATABASE_URL) {
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and paste in your Postgres connection string (see README).",
    );
  }
  // prepare: false keeps this working behind connection poolers, like Neon's pooled connection string.
  const client = postgres(url, { prepare: false });
  return drizzle(client, { schema, casing: "snake_case" });
}

export type Db = ReturnType<typeof createDb>;
