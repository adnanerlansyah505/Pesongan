import postgres from 'postgres';
import { loadEnv } from './load-env';

loadEnv();

/**
 * Prints a short report about the configured database. Use it right after
 * creating the Neon project to confirm the connection string works and that
 * PostGIS is available.
 */
async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error(
      '\n  DATABASE_URL is not set.\n' +
        '  Copy .env.example to .env.local and paste your Neon connection string.\n',
    );
    process.exit(1);
  }

  const sql = postgres(databaseUrl, { max: 1, prepare: false, connect_timeout: 15 });

  try {
    const [info] = await sql<{ database: string; username: string; version: string }[]>`
      SELECT current_database() AS database,
             current_user      AS username,
             version()         AS version
    `;

    console.log('\n  Connection');
    console.log(`    database : ${info?.database}`);
    console.log(`    user     : ${info?.username}`);
    console.log(`    version  : ${info?.version.split(',')[0]}`);

    try {
      const [postgis] = await sql<{ version: string }[]>`SELECT postgis_version() AS version`;
      console.log(`    postgis  : ${postgis?.version}`);
    } catch {
      console.log('    postgis  : not installed (run `npm run db:migrate`)');
    }

    const tables = await sql<{ table_name: string }[]>`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;

    console.log('\n  Tables');
    if (tables.length === 0) {
      console.log('    (none — run `npm run db:migrate`)');
    } else {
      for (const table of tables) {
        console.log(`    - ${table.table_name}`);
      }
    }

    console.log('');
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error('\n  Could not reach the database.\n');
  console.error(error);
  process.exit(1);
});
