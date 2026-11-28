import type { Metadata } from 'next';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { RegisterForm } from './register-form';

export const metadata: Metadata = {
  title: 'Daftar',
  description: 'Daftar sebagai pelanggan atau pedagang Pesongan dengan nomor HP.',
};

export default function RegisterPage() {
  return (
    <AuthSplitShell
      eyebrow="JADI BAGIAN DARI PESONGAN"
      title="Pelanggan dekat, rezeki mendekat."
      description="Buat akun gratis, lalu pilih apakah kamu ingin mencari jajanan atau menjual daganganmu."
    >
      <RegisterForm />
    </AuthSplitShell>
  );
}
