import { defineConfig } from 'drizzle-kit';

/**
 * Drizzle Kit is used for schema introspection (`npm run db:studio`) and for
 * generating SQL diffs during development.
 *
 * Applying migrations in this project is handled by `scripts/migrate.ts`, which
 * runs the plain SQL files in `db/migrations` in lexicographic order. That keeps
 * the migration path transparent and lets us ship PostGIS-specific statements
 * that a schema diff would not produce.
 */
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/server/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
  verbose: true,
  strict: true,
});
