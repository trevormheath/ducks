import "server-only";
import { DEMO_USER_ID } from "@/lib/demo-user";

/**
 * Who is using the app right now.
 *
 * Placeholder until accounts exist (see the roadmap): everyone is the demo user.
 * Every query filters by this id, so adding real sign-in later only changes this file.
 */
export async function getCurrentUserId(): Promise<string> {
  return DEMO_USER_ID;
}
