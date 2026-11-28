import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { OtpBlock } from '@/components/auth/otp-block';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Verifikasi nomor HP',
};

export default function RegisterVerificationPage() {
  return (
    <AuthSplitShell
      eyebrow="JADI BAGIAN DARI PESONGAN"
      title="Pelanggan dekat, rezeki mendekat."
      description="Satu langkah lagi sebelum kamu memilih tipe akun."
    >
      <div className="space-y-6">
        <OtpBlock resendHref="/resend-verification" />
        <div className="space-y-3">
          <Button asChild size="pill" className="w-full">
            <Link href="/register/pilih-akun">Verifikasi & lanjut</Link>
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/register">← Ubah nomor HP</Link>
          </Button>
        </div>
      </div>
    </AuthSplitShell>
  );
}
