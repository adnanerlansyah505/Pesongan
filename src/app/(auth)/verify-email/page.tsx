import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { OtpBlock } from '@/components/auth/otp-block';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Verifikasi akun',
};

export default function VerifyAccountPage() {
  return (
    <AuthSplitShell
      eyebrow="JADI BAGIAN DARI PESONGAN"
      title="Pelanggan dekat, rezeki mendekat."
      description="Verifikasi nomor HP kamu untuk mengaktifkan akun Pesongan."
    >
      <div className="space-y-6">
        <OtpBlock
          title="Verifikasi akun kamu"
          description="Kami sudah mengirim kode 6 digit lewat SMS ke nomor HP kamu. Masukkan kode tersebut untuk mengaktifkan akun."
          resendHref="/resend-verification"
        />
        <div className="space-y-3">
          <Button asChild size="pill" className="w-full">
            <Link href="/login">Verifikasi & masuk</Link>
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/resend-verification">Kirim ulang kode OTP</Link>
          </Button>
        </div>
      </div>
    </AuthSplitShell>
  );
}
