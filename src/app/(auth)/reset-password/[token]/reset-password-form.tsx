'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordFieldsSchema } from '@/shared/schemas/auth';
import { ApiClientError, api } from '@/lib/api-client';
import { FieldError, FormError } from '@/components/forms/messages';
import { PasswordInput } from '@/components/forms/password-input';
import { SubmitButton } from '@/components/forms/submit-button';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface ResetFormValues {
  password: string;
  confirmPassword: string;
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetPasswordFieldsSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    try {
      await api.post('/api/auth/reset-password', {
        token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      setDone(true);
    } catch (error) {
      if (!(error instanceof ApiClientError)) {
        setFormError('Tidak bisa menghubungi server. Periksa koneksi Anda.');
        return;
      }

      const fields = error.fieldErrors;
      if (fields) {
        for (const [field, message] of Object.entries(fields)) {
          if (field === 'password' || field === 'confirmPassword') {
            setError(field, { message });
          }
        }
      }

      setFormError(error.message);
    }
  });

  if (done) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="bg-success/15 text-success flex size-12 items-center justify-center rounded-full">
            <CheckCircle2 className="size-6" />
          </span>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Password berhasil diubah</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Semua sesi lain sudah dikeluarkan. Silakan masuk dengan password baru Anda.
            </p>
          </div>
        </div>

        <Button asChild className="w-full">
          <Link href="/login">Masuk</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {formError ? <FormError message={formError} /> : null}

      <div className="space-y-2">
        <Label htmlFor="password">Password baru</Label>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          aria-invalid={Boolean(errors.password)}
          {...register('password')}
        />
        <FieldError message={errors.password?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Ulangi password baru</Label>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          placeholder="Ulangi password baru"
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register('confirmPassword')}
        />
        <FieldError message={errors.confirmPassword?.message} />
      </div>

      <SubmitButton className="w-full" loading={isSubmitting}>
        Simpan password baru
      </SubmitButton>
    </form>
  );
}
