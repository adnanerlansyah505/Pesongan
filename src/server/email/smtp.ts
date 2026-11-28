import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '@/server/env';
import type { EmailMessage, EmailProvider } from './types';

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;

  const current = env();
  if (!current.SMTP_URL) {
    throw new Error('EMAIL_PROVIDER=smtp requires SMTP_URL to be set.');
  }

  transporter = nodemailer.createTransport(current.SMTP_URL);
  return transporter;
}

export const smtpProvider: EmailProvider = {
  async send(message: EmailMessage) {
    await getTransporter().sendMail({
      from: env().EMAIL_FROM,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  },
};
