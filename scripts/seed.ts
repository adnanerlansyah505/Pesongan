import bcrypt from 'bcryptjs';
import postgres from 'postgres';
import { loadEnv } from './load-env';

loadEnv();

/**
 * Development seed. Idempotent: running it twice leaves three usable accounts
 * and resets their passwords to the value below.
 */
const PASSWORD = 'Password123';

const ACCOUNTS = [
  {
    email: 'customer@pesongan.test',
    name: 'Rina Pembeli',
    role: 'customer',
    verified: true,
  },
  {
    email: 'vendor@pesongan.test',
    name: 'Pak Budi Siomay',
    role: 'vendor',
    verified: false,
  },
  {
    email: 'admin@pesongan.test',
    name: 'Admin Pesongan',
    role: 'admin',
    verified: true,
  },
] as const;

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
    const passwordHash = await bcrypt.hash(PASSWORD, 12);

    console.log('');

    for (const account of ACCOUNTS) {
      await sql`
        INSERT INTO users (email, password_hash, name, role, email_verified_at)
        VALUES (
          ${account.email},
          ${passwordHash},
          ${account.name},
          ${account.role}::user_role,
          ${account.verified ? sql`now()` : null}
        )
        ON CONFLICT (email) DO UPDATE SET
          password_hash     = EXCLUDED.password_hash,
          name              = EXCLUDED.name,
          role              = EXCLUDED.role,
          email_verified_at = EXCLUDED.email_verified_at,
          updated_at        = now()
      `;

      console.log(
        `  ${account.verified ? 'verified  ' : 'unverified'} ${account.email.padEnd(26)} ${account.role}`,
      );
    }

    console.log('\n  All seeded accounts use the password: ' + PASSWORD);
    console.log('  Sign in at http://localhost:3000/login\n');
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error('\n  Seeding failed.\n');
  console.error(error);
  process.exit(1);
});
