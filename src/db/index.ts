import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

// Reused across hot reloads in development so connections are not exhausted.
const globalForDb = globalThis as unknown as { pool?: Pool };
const pool = (globalForDb.pool ??= new Pool({ connectionString: process.env.DATABASE_URL }));

// Without a listener, a dropped idle connection (database restart) would crash the server.
if (!pool.listenerCount("error")) pool.on("error", (error) => console.error("Database connection lost:", error.message));

export const db = drizzle(pool, { schema });
export const closeDb = () => pool.end();
