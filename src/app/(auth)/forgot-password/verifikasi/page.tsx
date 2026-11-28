import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { OtpBlock } from '@/components/auth/otp-block';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Verifikasi kode OTP',
};

export default function ForgotPasswordVerificationPage() {
  return (
    <AuthSplitShell
      eyebrow="MASUK KE PESONGAN"
      title="Jajanan dekat, gampang ditemukan."
      description="Cari pedagang jajanan di sekitarmu dan pantau lokasi terakhir mereka langsung dari browser."
      features={[
        { number: '01', text: 'Gratis untuk pelanggan' },
        { number: '02', text: 'Langsung lewat browser' },
        { number: '03', text: 'Lihat usia lokasi pedagang' },
      ]}
      noteTitle="Satu hal penting"
      note="Lokasi pedagang diperbarui saat mode jualan terbuka. Kami menampilkan usia lokasi, bukan janji pelacakan tanpa henti."
    >
      <div className="space-y-6">
        <OtpBlock
          description="Kami sudah mengirim kode 6 digit ke nomor HP kamu. Masukkan kode tersebut untuk membuat password baru."
          resendHref="/resend-verification"
        />
        <div className="space-y-3">
          <Button asChild size="pill" className="w-full">
            <Link href="/reset-password">Lanjut buat password baru</Link>
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/forgot-password">← Ubah nomor HP</Link>
          </Button>
        </div>
      </div>
    </AuthSplitShell>
  );
}
