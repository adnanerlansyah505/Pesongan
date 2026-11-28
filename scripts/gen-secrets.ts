import { randomBytes } from 'node:crypto';

/**
 * Generates the two secrets required by .env.local.
 *
 * Run: npm run gen:secrets
 */
function secret(): string {
  return randomBytes(48).toString('base64url');
}

console.log('\n  Paste these into .env.local (and into your hosting provider):\n');
console.log(`  JWT_ACCESS_SECRET=${secret()}`);
console.log(`  JWT_REFRESH_PEPPER=${secret()}`);
console.log('\n  Rotating either value signs everyone out. Do not commit them.\n');
