import Link from 'next/link';
import { MailWarning } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function VerifyEmailBanner({ email }: { email: string }) {
  return (
    <Alert variant="warning">
      <div className="flex items-start gap-3">
        <MailWarning className="text-primary mt-0.5 size-4 shrink-0" />
        <div>
          <AlertTitle>Email Anda belum diverifikasi</AlertTitle>
          <AlertDescription>
            Verifikasi <span className="text-foreground font-medium">{email}</span> agar kami bisa
            mengirim notifikasi dan memulihkan akun Anda kalau password hilang.{' '}
            <Link
              href={`/resend-verification?email=${encodeURIComponent(email)}`}
              className="text-primary font-medium underline underline-offset-2"
            >
              Kirim tautan verifikasi
            </Link>
          </AlertDescription>
        </div>
      </div>
    </Alert>
  );
}
