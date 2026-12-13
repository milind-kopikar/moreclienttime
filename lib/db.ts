import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { Pool } from "pg";
import { contactMode } from "./config";

export const schema = `
CREATE TABLE IF NOT EXISTS namo_callbacks (
 id uuid PRIMARY KEY, email text NOT NULL, phone text NOT NULL, placement text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','sent','captured','failed','bounced')),
 attempts integer NOT NULL DEFAULT 0, provider_id text UNIQUE, next_attempt timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS namo_due ON namo_callbacks (next_attempt) WHERE status IN ('pending','sending');
CREATE TABLE IF NOT EXISTS namo_limits (bucket text PRIMARY KEY, hits integer NOT NULL, expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS namo_counts (
 day date NOT NULL DEFAULT current_date, event text NOT NULL, total integer NOT NULL DEFAULT 1,
 PRIMARY KEY(day,event)
);
`;
export interface Database {
  rows<T>(sql: string, values?: unknown[]): Promise<T[]>;
  close(): Promise<void>;
}

export async function embedded(path?: string): Promise<Database> {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite(path);
  await db.exec(schema);
  return {
    async rows<T>(sql: string, values: unknown[] = []) {
      return (await db.query<T>(sql, values)).rows;
    },
    close: () => db.close(),
  };
}
export function postgres(connectionString: string) {
  const pool = new Pool({
    connectionString,
    max: 3,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 15000,
  });
  pool.on("error", () => console.error("Database connection lost"));
  return {
    async init() {
      await pool.query(schema);
    },
    async rows<T>(sql: string, values: unknown[] = []): Promise<T[]> {
      return (await pool.query(sql, values)).rows;
    },
    close: () => pool.end(),
  };
}
async function open(): Promise<Database> {
  const mode = contactMode();
  if (mode === "unavailable")
    throw Error("Live contact storage is unavailable");
  if (mode === "live") return postgres(process.env.DATABASE_URL!);
  if (process.env.VERCEL_ENV === "preview" && process.env.PREVIEW_DATABASE_URL)
    return postgres(process.env.PREVIEW_DATABASE_URL);
  if (process.env.VERCEL) return embedded();
  if (process.env.LOCAL_DATABASE_URL)
    return postgres(process.env.LOCAL_DATABASE_URL);
  const dir = join(process.cwd(), ".local", "callbacks");
  await mkdir(dir, { recursive: true });
  return embedded(dir);
}
const state = globalThis as typeof globalThis & { namoDb?: Promise<Database> };
export function database() {
  state.namoDb ??= open().catch((error) => {
    state.namoDb = undefined;
    throw error;
  });
  return state.namoDb;
}
