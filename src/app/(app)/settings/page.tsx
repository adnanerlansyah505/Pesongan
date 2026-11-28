import type { Metadata } from 'next';
import { requireUser } from '@/server/auth/session';
import { LogoutButton } from '@/components/auth/logout-button';
import { VerifyEmailBanner } from '@/components/auth/verify-email-banner';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChangePasswordForm } from './change-password-form';

export const metadata: Metadata = {
  title: 'Pengaturan',
};

export default async function SettingsPage() {
  const user = await requireUser('/settings');

  const joined = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(
    new Date(user.createdAt),
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Pengaturan</h1>
        <p className="text-muted-foreground text-sm">Kelola akun dan keamanan Anda.</p>
      </div>

      {!user.emailVerified ? <VerifyEmailBanner email={user.email} /> : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Informasi akun</CardTitle>
          <CardDescription>
            Email dan peran tidak dapat diubah sendiri untuk saat ini.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Nama</span>
            <span className="font-medium">{user.name}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Email</span>
            <span className="truncate font-medium">{user.email}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Status email</span>
            <Badge variant={user.emailVerified ? 'success' : 'outline'}>
              {user.emailVerified ? 'Terverifikasi' : 'Belum diverifikasi'}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Peran</span>
            <span className="font-medium">
              {user.role === 'vendor' ? 'Pedagang' : user.role === 'admin' ? 'Admin' : 'Pembeli'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Bergabung</span>
            <span className="font-medium">{joined}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ubah password</CardTitle>
          <CardDescription>
            Setelah password diubah, semua sesi di perangkat lain akan dikeluarkan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sesi</CardTitle>
          <CardDescription>Keluar dari perangkat ini.</CardDescription>
        </CardHeader>
        <CardContent>
          <LogoutButton variant="outline" size="default" />
        </CardContent>
      </Card>
    </div>
  );
}