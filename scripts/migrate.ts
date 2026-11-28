/**
 * Minimal forward-only SQL migration runner.
 *
 * Why not `drizzle-kit migrate`? Because the first migration must create the
 * PostGIS extension, which a schema diff cannot express, and because a plain
 * file runner is easier to audit. `drizzle-kit` remains available for
 * `db:studio` and for generating diffs during development.
 *
 * Each file is applied inside its own transaction and recorded in
 * `_migrations`, so a failure leaves the database in the previous state.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import postgres from 'postgres';
import { loadEnv } from './load-env';

loadEnv();

const MIGRATIONS_DIR = join(process.cwd(), 'db', 'migrations');

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error(
      '\n  DATABASE_URL is not set.\n' +
        '  Copy .env.example to .env.local and fill in your Neon connection string.\n',
    );
    process.exit(1);
  }

  const sql = postgres(databaseUrl, { max: 1, prepare: false, onnotice: () => {} });

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS _migrations (
        name       text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )
    `;

    const applied = new Set(
      (await sql<{ name: string }[]>`SELECT name FROM _migrations`).map((row) => row.name),
    );

    const files = (await readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith('.sql')).sort();

    if (files.length === 0) {
      console.log('No migration files found.');
      return;
    }

    let count = 0;

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`  skipped  ${file}`);
        continue;
      }

      const contents = await readFile(join(MIGRATIONS_DIR, file), 'utf8');

      await sql.begin(async (tx) => {
        await tx.unsafe(contents);
        await tx`INSERT INTO _migrations (name) VALUES (${file})`;
      });

      console.log(`  applied  ${file}`);
      count += 1;
    }

    console.log(`\nDone. ${count} migration(s) applied.`);
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error('\nMigration failed:\n', error);
  process.exit(1);
});
