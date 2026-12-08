import { HeadBucketCommand } from "@aws-sdk/client-s3";
import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { getDb } from "@/db";
import { getStorage, UPLOADS_BUCKET } from "@/lib/storage";

type Check = "ok" | "error";

/** Runs a check and logs the reason on failure, so details stay in the server log. */
async function check(name: string, run: () => Promise<unknown>): Promise<Check> {
  try {
    await run();
    return "ok";
  } catch (error) {
    console.error(`[health] ${name} check failed:`, error);
    return "error";
  }
}

/** GET /api/health: can the app reach its database and its file storage right now? */
export async function GET() {
  // Wait for a real request, so the build never tries to reach these services.
  await connection();

  const [postgres, objectStorage] = await Promise.all([
    check("postgres", () => getDb().execute(sql`select 1`)),
    check("objectStorage", () =>
      getStorage().send(new HeadBucketCommand({ Bucket: UPLOADS_BUCKET })),
    ),
  ]);

  const healthy = postgres === "ok" && objectStorage === "ok";
  return Response.json({ postgres, objectStorage }, { status: healthy ? 200 : 503 });
}
