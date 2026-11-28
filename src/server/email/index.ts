import { env } from '@/server/env';
import { consoleProvider } from './console';
import { smtpProvider } from './smtp';
import type { EmailMessage, EmailProvider } from './types';

export type { EmailMessage, EmailProvider };

function provider(): EmailProvider {
  return env().EMAIL_PROVIDER === 'smtp' ? smtpProvider : consoleProvider;
}

export async function sendEmail(message: EmailMessage): Promise<void> {
  await provider().send(message);
}

export function absoluteUrl(path: string): string {
  const base = env().APP_URL.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}
