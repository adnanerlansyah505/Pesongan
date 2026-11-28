import Link from 'next/link';
import { requireUser } from '@/server/auth/session';
import { LogoutButton } from '@/components/auth/logout-button';
import { Logo } from '@/components/brand/logo';
import { Badge } from '@/components/ui/badge';

const NAV = [
  { href: '/dashboard', label: 'Beranda' },
  { href: '/settings', label: 'Pengaturan' },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-border/70 bg-background/85 sticky top-0 z-20 border-b backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Logo href="/dashboard" />

            <nav className="hidden items-center gap-1 sm:flex">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-muted-foreground hover:bg-accent hover:text-foreground rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-sm sm:flex">
              <span className="max-w-40 truncate font-medium">{user.name}</span>
              <Badge variant={user.role === 'vendor' ? 'default' : 'secondary'}>
                {user.role === 'vendor' ? 'Pedagang' : user.role === 'admin' ? 'Admin' : 'Pembeli'}
              </Badge>
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="container-page flex-1 py-8">{children}</main>

      <footer className="border-border border-t py-6">
        <div className="container-page text-muted-foreground flex flex-col items-center justify-between gap-2 text-xs sm:flex-row">
          <span>Pesongan — pilot Kecamatan Cikarang Utara</span>
          <nav className="flex items-center gap-4 sm:hidden">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-foreground">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
