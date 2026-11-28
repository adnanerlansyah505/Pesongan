import type { Metadata } from 'next';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { RoleSelectForm } from './role-select-form';

export const metadata: Metadata = {
  title: 'Pilih tipe akun',
};

export default function ChooseAccountPage() {
  return (
    <AuthSplitShell
      eyebrow="JADI BAGIAN DARI PESONGAN"
      title="Pilih peran kamu di Pesongan."
      description="Pelanggan mencari jajanan, pedagang mengajukan usahanya. Kamu bisa menentukan sekarang."
    >
      <RoleSelectForm />
    </AuthSplitShell>
  );
}
