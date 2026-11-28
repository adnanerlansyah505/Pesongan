import type { EmailMessage, EmailProvider } from './types';

/**
 * Development provider. Prints the email to the terminal so the verification
 * and reset flows can be tested without configuring an inbox.
 */
export const consoleProvider: EmailProvider = {
  async send(message: EmailMessage) {
    const line = '─'.repeat(72);
    console.log(`\n${line}`);
    console.log(`  EMAIL (console provider)`);
    console.log(`  To      : ${message.to}`);
    console.log(`  Subject : ${message.subject}`);
    console.log(`${line}`);
    console.log(message.text);
    console.log(`${line}\n`);
  },
};
