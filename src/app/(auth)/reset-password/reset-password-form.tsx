import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AuthHeading } from '@/components/auth/auth-heading';
import { Field } from '@/components/auth/field';
import { FormNote } from '@/components/auth/form-note';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ResetPasswordForm() {
  return (
    <div className="space-y-6">
      <AuthHeading
        title="Buat password baru"
        description="Gunakan password yang belum pernah kamu pakai sebelumnya."
      />

      <form className="space-y-5">
        <Field label="Password baru" htmlFor="new-password" hint="Minimal 8 karakter.">
          <Input id="new-password" type="password" autoComplete="new-password" placeholder="Password baru" />
        </Field>
        <Field label="Konfirmasi password" htmlFor="confirm-password">
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            placeholder="Ulangi password baru"
          />
        </Field>

        <Button asChild size="pill" className="w-full">
          <Link href="/login">
            Simpan password baru
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </form>

      <FormNote>
        Setelah password berhasil diubah, kamu akan diminta masuk lagi dengan password baru.
      </FormNote>
    </div>
  );
}
