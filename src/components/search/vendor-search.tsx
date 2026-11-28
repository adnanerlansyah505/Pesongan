'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, Crosshair, Loader2, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { VendorCard } from '@/components/search/vendor-card';
import { VendorDetail } from '@/components/search/vendor-detail';
import { VendorMap } from '@/components/search/vendor-map';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  CATEGORY_OPTIONS,
  DEMO_VENDORS,
  KELURAHAN_OPTIONS,
  RADIUS_OPTIONS,
  RATING_OPTIONS,
  radiusLabel,
  type Vendor,
} from '@/lib/demo-vendors';
import { getCurrentPosition } from '@/platform/location';
import { isWithinIndonesia } from '@/platform/map';

const CONTAINER = 'mx-auto w-full max-w-[81rem] px-6';

const NAV_LINKS = [
  { label: 'Jelajah', href: '/cari', active: true },
  { label: 'Favorit', href: '/#pedagang', active: false },
  { label: 'Panduan', href: '/#faq', active: false },
];

export function VendorSearch() {
  const [query, setQuery] = useState('');
  const [radiusMetres, setRadiusMetres] = useState<number>(1000);
  const [category, setCategory] = useState<(typeof CATEGORY_OPTIONS)[number]>('Semua');
  const [liveOnly, setLiveOnly] = useState(false);
  const [rating, setRating] = useState<(typeof RATING_OPTIONS)[number]>('Semua');
  const [selected, setSelected] = useState<Vendor | null>(null);
  const [locationLabel, setLocationLabel] = useState('Cikarang Utara');
  const [locationOpen, setLocationOpen] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [notifyRequested, setNotifyRequested] = useState(false);

  const vendors = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const minimumRating = rating === 'Semua' ? 0 : Number.parseFloat(rating);

    return DEMO_VENDORS.filter((vendor) => vendor.distanceMeters <= radiusMetres)
      .filter((vendor) => category === 'Semua' || vendor.category === category)
      .filter((vendor) => !liveOnly || vendor.status === 'fresh')
      .filter((vendor) => vendor.rating >= minimumRating)
      .filter((vendor) => {
        if (!needle) return true;
        const haystack = [vendor.name, vendor.categoryLabel, ...vendor.menu.map((item) => item.name)]
          .join(' ')
          .toLowerCase();
        return haystack.includes(needle);
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'fresh' ? -1 : 1;
        if (a.distanceMeters !== b.distanceMeters) return a.distanceMeters - b.distanceMeters;
        return a.ageSeconds - b.ageSeconds;
      });
  }, [category, liveOnly, query, radiusMetres, rating]);

  async function handleLocate() {
    setLocating(true);
    setLocationError(null);
    try {
      const current = await getCurrentPosition();
      if (!isWithinIndonesia(current)) {
        throw new Error('Lokasi terdeteksi di luar Indonesia. Geser pin atau pilih kelurahan manual.');
      }
      setLocationLabel('Lokasi saya');
      setLocationOpen(false);
    } catch (error) {
      setLocationError(
        error instanceof Error ? error.message : 'Lokasi tidak tersedia saat ini.',
      );
    } finally {
      setLocating(false);
    }
  }

  function chooseKelurahan(name: string) {
    setLocationLabel(name);
    setLocationError(null);
    setLocationOpen(false);
  }

  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="border-border/60 bg-background/90 sticky top-0 z-30 border-b backdrop-blur">
        <div className={`${CONTAINER} flex h-16 items-center justify-between gap-4 sm:h-20`}>
          <Logo />

          <nav className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`text-sm transition-colors ${
                  link.active
                    ? 'font-semibold text-foreground'
                    : 'font-medium text-muted-foreground hover:text-foreground'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Button asChild variant="link" size="sm" className="hidden text-muted-foreground sm:inline-flex">
              <Link href="/register">Saya pedagang</Link>
            </Button>
            <Button asChild variant="default" size="pill">
              <Link href="/login">Masuk</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className={`${CONTAINER} flex-1 pb-16`}>
        <section className="pt-10 sm:pt-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-3 text-xs font-bold tracking-[0.2em] text-primary uppercase">
                Jelajah Pesongan
              </p>
              <h1 className="text-4xl leading-[1.1] font-bold tracking-tight text-foreground sm:text-5xl">
                Yang denk jagat, yang bikin pengin.
              </h1>
              <p className="mt-4 max-w-xl text-base text-muted-foreground">
                Temukan pedagang yang sedang berjualan di sekitarmu.
              </p>
            </div>

            <div className="relative shrink-0">
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
                <span className="bg-lime flex size-9 items-center justify-center rounded-full">
                  <MapPin className="text-lime-foreground size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    Lokasi pencarian
                  </p>
                  <p className="truncate text-sm font-semibold text-foreground">{locationLabel}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setLocationOpen((open) => !open)}
                >
                  Ubah
                </Button>
              </div>

              {locationOpen && (
                <div className="absolute top-full right-0 z-40 mt-2 w-64 rounded-xl border border-border bg-card p-2 shadow-lg">
                  <button
                    type="button"
                    onClick={() => void handleLocate()}
                    disabled={locating}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
                  >
                    {locating ? <Loader2 className="size-4 animate-spin" /> : <Crosshair className="size-4" />}
                    Lokasi saya
                  </button>
                  <div className="my-1 border-t border-divider" />
                  {KELURAHAN_OPTIONS.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => chooseKelurahan(name)}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <MapPin className="size-4" />
                      {name}
                    </button>
                  ))}
                </div>
              )}
              {locationError && (
                <p className="mt-2 max-w-xs text-xs text-destructive">{locationError}</p>
              )}
            </div>
          </div>

          <div className="relative mt-7 max-w-2xl">
            <Search className="text-muted-foreground absolute top-1/2 left-4 size-4 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama atau tau jajanan"
              aria-label="Cari nama atau tau jajanan"
              className="pl-11"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <SlidersHorizontal className="size-3.5" />
              Jarak
            </span>
            {RADIUS_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                className="rounded-full"
                variant={radiusMetres === option.value ? 'default' : 'outline'}
                onClick={() => setRadiusMetres(option.value)}
              >
                {option.label}
              </Button>
            ))}

            <span className="mx-2 hidden h-5 w-px bg-divider sm:block" />

            <span className="mr-1 text-xs font-semibold text-muted-foreground">Kategori</span>
            {CATEGORY_OPTIONS.map((option) => (
              <Button
                key={option}
                type="button"
                size="sm"
                className="rounded-full"
                variant={category === option ? 'default' : 'outline'}
                onClick={() => setCategory(option)}
              >
                {option === 'Makanan & Minuman' ? 'M & M' : option}
              </Button>
            ))}

            <span className="mx-2 hidden h-5 w-px bg-divider sm:block" />

            <Button
              type="button"
              size="sm"
              className="rounded-full"
              variant={liveOnly ? 'default' : 'outline'}
              onClick={() => setLiveOnly((value) => !value)}
            >
              <span className={`size-2 rounded-full ${liveOnly ? 'bg-lime' : 'bg-inactive'}`} />
              Hanya lokasi terkini
            </Button>

            <label className="ml-1 flex items-center gap-2 text-xs text-muted-foreground">
              Rating
              <select
                value={rating}
                onChange={(event) =>
                  setRating(event.target.value as (typeof RATING_OPTIONS)[number])
                }
                className="border-input bg-background text-foreground h-9 rounded-md border px-3 text-xs font-medium"
                aria-label="Filter rating minimum"
              >
                {RATING_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option === 'Semua' ? 'Semua' : `Rating: ${option}`}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            <VendorMap
              vendors={vendors}
              selectedId={selected?.id ?? null}
              radiusMetres={radiusMetres}
              locating={locating}
              onSelect={setSelected}
              onLocate={() => void handleLocate()}
            />
            <p className="mt-3 text-center text-[10px] text-muted-foreground">
              Peta ilustrasi · data pedagang contoh
            </p>
          </div>

          <aside className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  Pedagang terdekat
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {vendors.length} pedagang dalam radius {radiusLabel(radiusMetres)}
                </p>
              </div>
            </div>

            {vendors.length > 0 ? (
              <div className="space-y-3">
                {vendors.map((vendor) => (
                  <VendorCard key={vendor.id} vendor={vendor} onSelect={setSelected} />
                ))}
              </div>
            ) : (
              <Card className="p-6 text-center">
                <p className="text-sm font-semibold text-foreground">
                  Belum ada pedagang dalam radius {radiusLabel(radiusMetres)}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Coba jarak yang lebih jauh atau ubah filter kategori.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4 rounded-full"
                  onClick={() => setNotifyRequested(true)}
                >
                  <Bell />
                  Aktifkan notifikasi
                </Button>
                {notifyRequested && (
                  <p className="mt-3 text-[11px] text-muted-foreground">
                    Notifikasi akan aktif setelah akun terhubung.
                  </p>
                )}
              </Card>
            )}
          </aside>
        </section>
      </main>

      {selected && (
        <VendorDetail vendor={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
