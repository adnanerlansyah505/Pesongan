import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from '@/server/env';
import * as schema from './schema';

export type Database = PostgresJsDatabase<typeof schema>;

/**
 * Lazily created so that importing this module never opens a connection and
 * never throws during `next build`.
 *
 * `prepare: false` is required for Neon's pooled (PgBouncer) endpoint, which does
 * not support prepared statements in transaction mode.
 */
let client: ReturnType<typeof postgres> | null = null;
let database: Database | null = null;

export function getDb(): Database {
  if (!database) {
    client = postgres(env().DATABASE_URL, {
      prepare: false,
      max: 10,
      idle_timeout: 20,
      connect_timeout: 15,
    });
    database = drizzle(client, { schema });
  }
  return database;
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.end({ timeout: 5 });
    client = null;
    database = null;
  }
}

export { schema };
