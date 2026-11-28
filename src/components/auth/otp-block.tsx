import Link from 'next/link';
import { AuthHeading } from '@/components/auth/auth-heading';
import { FormNote } from '@/components/auth/form-note';
import { OtpInput } from '@/components/auth/otp-input';

interface OtpBlockProps {
  title?: string;
  description?: string;
  resendHref: string;
}

export function OtpBlock({
  title = 'Cek SMS kamu',
  description = 'Kami sudah mengirim kode 6 digit ke nomor HP kamu. Masukkan kode tersebut untuk melanjutkan.',
  resendHref,
}: OtpBlockProps) {
  return (
    <div className="space-y-6">
      <AuthHeading title={title} description={description} />

      <OtpInput />

      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>Kode berlaku selama 5 menit</span>
        <span>
          Tidak dapat kode?{' '}
          <Link href={resendHref} className="text-primary font-medium underline-offset-4 hover:underline">
            Kirim ulang
          </Link>
        </span>
      </div>

      <FormNote title="Jaga kode kamu tetap rahasia">
        Jangan bagikan kode ini kepada siapa pun, termasuk pihak yang mengaku dari Pesongan.
      </FormNote>
    </div>
  );
}
