import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AuthHeading } from '@/components/auth/auth-heading';
import { PhoneField } from '@/components/auth/phone-field';
import { FormNote } from '@/components/auth/form-note';
import { Button } from '@/components/ui/button';

export function ForgotPasswordForm() {
  return (
    <div className="space-y-6">
      <AuthHeading
        title="Lupa password?"
        description="Masukkan nomor HP akun kamu. Kami akan mengirim kode OTP untuk mengatur ulang password."
      />

      <form className="space-y-6">
        <PhoneField id="recovery-phone" />
        <Button asChild size="pill" className="w-full">
          <Link href="/forgot-password/verifikasi">
            Kirim kode OTP
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </form>

      <FormNote>
        Kode OTP hanya dikirim ke nomor HP yang sudah terdaftar di Pesongan.
      </FormNote>

      <p className="text-center text-xs">
        <Link href="/login" className="text-primary font-medium underline-offset-4 hover:underline">
          ← Kembali ke halaman masuk
        </Link>
      </p>
    </div>
  );
}
