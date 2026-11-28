import { z } from 'zod';

/**
 * Environment is validated lazily so that `next build` succeeds on a fresh
 * checkout before the developer has filled in `.env.local`.
 *
 * Never import this module from client components.
 */

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required. Copy .env.example to .env.local and fill it in.'),
  APP_URL: z.string().url().default('http://localhost:3000'),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters.'),
  JWT_REFRESH_PEPPER: z.string().min(32, 'JWT_REFRESH_PEPPER must be at least 32 characters.'),
  REQUIRE_EMAIL_VERIFICATION: z
    .string()
    .optional()
    .transform((value) => value === 'true'),
  EMAIL_PROVIDER: z.enum(['console', 'smtp']).default('console'),
  SMTP_URL: z.string().optional(),
  EMAIL_FROM: z.string().default('Pesongan <no-reply@pesongan.local>'),
  ALLOW_DEV_EMAIL_PREVIEW: z
    .string()
    .optional()
    .transform((value) => value === 'true'),
  UPSTASH_REDIS_URL: z.string().optional(),
  UPSTASH_REDIS_TOKEN: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function env(): Env {
  if (cached) return cached;

  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }

  cached = parsed.data;
  return cached;
}

/** True when verification/reset links may be returned in API responses. */
export function devEmailPreviewEnabled(): boolean {
  const current = env();
  return current.NODE_ENV === 'development' && current.ALLOW_DEV_EMAIL_PREVIEW;
}

export function isProduction(): boolean {
  return env().NODE_ENV === 'production';
}
