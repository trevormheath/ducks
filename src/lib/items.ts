import "server-only";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { items } from "@/db/schema";
import { getCurrentUserId } from "@/lib/current-user";

/** All of the current user's items, A to Z. */
export async function listItems() {
  const userId = await getCurrentUserId();
  return getDb().select().from(items).where(eq(items.userId, userId)).orderBy(asc(items.name));
}
