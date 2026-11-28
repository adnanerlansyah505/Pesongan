import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bell, MapPin, Star, Store } from 'lucide-react';
import { requireUser } from '@/server/auth/session';
import { VerifyEmailBanner } from '@/components/auth/verify-email-banner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Beranda',
};

const NEXT_STEPS = [
  {
    icon: MapPin,
    title: 'Peta pedagang sekitar',
    description: 'Posisi terkini pedagang aktif di radius sekitar Anda.',
  },
  {
    icon: Bell,
    title: 'Notifikasi pedagang langganan',
    description: 'Kabar saat pedagang favorit masuk ke area Anda.',
  },
  {
    icon: Star,
    title: 'Rating dan ulasan',
    description: 'Ulasan dari pembeli yang benar-benar bertemu pedagang.',
  },
];

export default async function DashboardPage() {
  const user = await requireUser();

  const joined = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(
    new Date(user.createdAt),
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {!user.emailVerified ? <VerifyEmailBanner email={user.email} /> : null}

      <section className="space-y-2">
        <p className="text-muted-foreground text-sm">Selamat datang kembali,</p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">{user.name}</h1>
          <Badge variant={user.emailVerified ? 'success' : 'outline'}>
            {user.emailVerified ? 'Email terverifikasi' : 'Belum diverifikasi'}
          </Badge>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Akun Anda</CardTitle>
            <CardDescription>Detail akun yang sedang aktif di perangkat ini.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Email</span>
              <span className="truncate font-medium">{user.email}</span>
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

            <Button asChild variant="outline" size="sm" className="mt-1 w-full">
              <Link href="/settings">
                Kelola akun
                <ArrowRight />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {user.role === 'vendor' ? 'Mode berjualan' : 'Mulai berkeliling'}
            </CardTitle>
            <CardDescription>
              {user.role === 'vendor'
                ? 'Saat fitur peta aktif, Anda bisa menyalakan mode berjualan dari sini.'
                : 'Peta pedagang akan muncul di sini setelah fitur pelacakan dirilis.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-border bg-muted/40 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-4 py-8 text-center">
              <span className="bg-background text-muted-foreground flex size-11 items-center justify-center rounded-full">
                <Store className="size-5" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-medium">Belum tersedia</p>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Fitur peta dan pelacakan posisi dibangun setelah autentikasi stabil.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Yang sedang kami siapkan</CardTitle>
          <CardDescription>Urutan pengerjaan mengikuti PRD, dimulai dari fondasi.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-border divide-y">
            {NEXT_STEPS.map((step) => (
              <li key={step.title} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <span className="bg-primary/12 text-primary mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg">
                  <step.icon className="size-4" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}