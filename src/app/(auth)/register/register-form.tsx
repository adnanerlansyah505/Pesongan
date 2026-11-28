import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AuthHeading } from '@/components/auth/auth-heading';
import { Field } from '@/components/auth/field';
import { PhoneField } from '@/components/auth/phone-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const linkClass = 'text-primary font-medium underline-offset-4 hover:underline';

export function RegisterForm() {
  return (
    <div className="space-y-6">
      <AuthHeading
        title="Buat akun Pesongan"
        description="Isi data dasar kamu untuk mulai. Semua kolom wajib diisi."
      />

      <form className="space-y-5">
        <Field label="Nama kamu" htmlFor="register-name" hint="Nama yang akan ditampilkan ke pengguna lain.">
          <Input id="register-name" type="text" autoComplete="name" placeholder="Asep" />
        </Field>

        <PhoneField id="register-phone" />

        <label className="text-muted-foreground flex items-start gap-3 text-xs leading-relaxed">
          <input type="checkbox" className="accent-primary mt-0.5 size-4" />
          <span>
            Saya menyetujui{' '}
            <Link href="/#faq" className={linkClass}>
              Syarat & Ketentuan
            </Link>{' '}
            dan{' '}
            <Link href="/#faq" className={linkClass}>
              Kebijakan Privasi
            </Link>
            .
          </span>
        </label>

        <Button asChild size="pill" className="w-full">
          <Link href="/register/verifikasi">
            Kirim kode OTP
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </form>

      <p className="text-muted-foreground text-center text-xs">
        Sudah punya akun?{' '}
        <Link href="/login" className={linkClass}>
          Masuk
        </Link>
      </p>
    </div>
  );
}
