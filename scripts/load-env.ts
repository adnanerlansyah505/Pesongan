import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Minimal .env loader for the scripts in this folder.
 *
 * The Next.js runtime loads .env.local on its own; standalone tsx scripts do
 * not. Keeping this tiny helper avoids a dotenv dependency and works on every
 * Node version this project supports.
 */
export function loadEnv(files: string[] = ['.env.local', '.env']): void {
  for (const file of files) {
    const path = join(process.cwd(), file);
    if (!existsSync(path)) continue;

    const contents = readFileSync(path, 'utf8');

    for (const rawLine of contents.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;

      const separator = line.indexOf('=');
      if (separator === -1) continue;

      const key = line.slice(0, separator).trim();
      if (!key) continue;

      let value = line.slice(separator + 1).trim();

      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      // Real environment variables win over the file.
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
}
