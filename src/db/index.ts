import "server-only";
import { createDb, type Db } from "./client";

// One connection pool per server process. Kept on globalThis so hot reloads in dev
// reuse it instead of opening a new pool on every file save.
const globalForDb = globalThis as typeof globalThis & { __db?: Db };

export function getDb(): Db {
  globalForDb.__db ??= createDb();
  return globalForDb.__db;
}
