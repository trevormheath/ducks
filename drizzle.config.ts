import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Read the connection strings from .env.local the same way Next.js does.
loadEnvConfig(process.cwd());

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  casing: "snake_case",
  // Migrations need a direct connection, not Neon's pooled one. Other Postgres hosts only set DATABASE_URL.
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "" },
});
