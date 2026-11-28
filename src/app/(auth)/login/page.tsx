import type { Metadata } from 'next';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: 'Masuk',
  description: 'Masuk ke Pesongan dengan nomor HP, kode OTP, atau password.',
};

export default function LoginPage() {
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
      <LoginForm />
    </AuthSplitShell>
  );
}
