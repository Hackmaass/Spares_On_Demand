import { drizzle } from "drizzle-orm/postgres-js";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

// one connection per server process, even when the dev server loads this module twice
const g = globalThis as { __sodDb?: Promise<Db> };

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  if (url.startsWith("pglite:")) return (await import("./local")).localDb(url.slice(7)) as unknown as Db;
  // Supabase's transaction pooler (port 6543) does not support prepared statements
  return drizzle(postgres(url, { prepare: false }), { schema }) as unknown as Db;
}

export const getDb = () => (g.__sodDb ??= connect());
