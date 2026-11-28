import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';
import noHardcodedColors from './scripts/eslint/no-hardcoded-colors.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

const config = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    ignores: ['.next/**', 'node_modules/**', 'drizzle/**', 'next-env.d.ts'],
  },
  {
    rules: {
      // The BFF boundary: UI must never reach into the server/database layer directly.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/server/db/*', '@/server/modules/*/repository', 'drizzle-orm', 'postgres'],
              message:
                'UI code must call the BFF over HTTP. Import from @/lib/api-client instead of touching the database layer.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/server/**/*.ts', 'src/app/api/**/*.ts', 'scripts/**/*.ts', 'drizzle.config.ts'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  {
    // Design-system guardrail: UI colors must come from globals.css tokens.
    // See .opencode/skills/design-system-slicing/SKILL.md.
    files: ['src/**/*.tsx'],
    plugins: {
      'design-system': {
        rules: { 'no-hardcoded-colors': noHardcodedColors },
      },
    },
    rules: {
      'design-system/no-hardcoded-colors': 'error',
    },
  },
];

export default config;
