'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AuthHeading } from '@/components/auth/auth-heading';
import { Field } from '@/components/auth/field';
import { FormNote } from '@/components/auth/form-note';
import { OtpBlock } from '@/components/auth/otp-block';
import { PhoneField } from '@/components/auth/phone-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Step = 'phone' | 'verify' | 'password';

const linkClass = 'text-primary font-medium underline-offset-4 hover:underline';

export function LoginForm() {
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');

  if (step === 'phone') {
    return (
      <div className="space-y-6">
        <AuthHeading
          title="Masuk ke Pesongan"
          description="Masukkan nomor HP atau WhatsApp kamu. Kami akan mengirim kode OTP untuk memverifikasi akun."
        />

        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            setStep('verify');
          }}
        >
          <PhoneField value={phone} onChange={setPhone} />
          <Button type="submit" size="pill" className="w-full">
            Kirim kode OTP
            <ArrowRight aria-hidden />
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <Link href="/forgot-password" className={linkClass}>
            Lupa password?
          </Link>
          <span className="text-muted-foreground">
            Belum punya akun?{' '}
            <Link href="/register" className={linkClass}>
              Daftar gratis
            </Link>
          </span>
        </div>

        <FormNote>
          Nomor yang belum terdaftar akan diarahkan ke halaman pendaftaran setelah verifikasi.
        </FormNote>
      </div>
    );
  }

  if (step === 'verify') {
    return (
      <div className="space-y-6">
        <OtpBlock resendHref="/resend-verification" />
        <div className="space-y-3">
          <Button asChild size="pill" className="w-full">
            <Link href="/dashboard">Verifikasi & lanjut</Link>
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={() => setStep('password')}>
            Gunakan password
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <button type="button" onClick={() => setStep('phone')} className={linkClass}>
            ← Ubah nomor HP
          </button>
          <span className="text-muted-foreground">
            Nomor baru?{' '}
            <Link href="/register" className={linkClass}>
              Lanjut daftar
            </Link>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AuthHeading
        title="Masuk dengan password"
        description="Atau gunakan kode OTP yang sudah kami kirim ke nomor HP kamu."
      />

      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <Field label="Password" htmlFor="login-password" hint="Password akun Pesongan kamu.">
          <Input id="login-password" type="password" autoComplete="current-password" placeholder="Masukkan password" />
        </Field>
        <Button asChild size="pill" className="w-full">
          <Link href="/dashboard">Masuk</Link>
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <button type="button" onClick={() => setStep('verify')} className={linkClass}>
          <ArrowLeft className="mr-1 inline size-3" aria-hidden />
          Gunakan kode OTP
        </button>
        <Link href="/forgot-password" className={linkClass}>
          Lupa password?
        </Link>
      </div>
    </div>
  );
}
