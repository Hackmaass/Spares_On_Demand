// Dev and test only: an in-process Postgres (PGlite) so the order code runs for real without a Supabase project.
// Selected by DATABASE_URL=pglite:<folder> (empty folder = memory). Never used in production.
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { join } from "node:path";
import * as schema from "./schema";

export async function localDb(folder: string) {
  const db = drizzle(new PGlite(folder || undefined), { schema });
  await migrate(db, { migrationsFolder: join(process.cwd(), "drizzle") });
  return db;
}
