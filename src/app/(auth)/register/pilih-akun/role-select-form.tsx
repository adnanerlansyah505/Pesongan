'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AuthHeading } from '@/components/auth/auth-heading';
import { RoleSelect, type AccountRole } from '@/components/auth/role-select';
import { Button } from '@/components/ui/button';

export function RoleSelectForm() {
  const [role, setRole] = useState<AccountRole | undefined>();

  return (
    <div className="space-y-6">
      <AuthHeading
        title="Pilih tipe akun"
        description="Nomor HP kamu sudah terverifikasi. Lanjutkan sesuai kebutuhanmu."
      />

      <RoleSelect value={role} onChange={setRole} />

      {role ? (
        <Button asChild size="pill" className="w-full">
          <Link
            href={role === 'pedagang' ? '/register/pedagang/usaha' : '/register/pelanggan/selesai'}
          >
            Lanjutkan
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      ) : (
        <Button type="button" size="pill" className="w-full" disabled>
          Lanjutkan
          <ArrowRight aria-hidden />
        </Button>
      )}
    </div>
  );
}
