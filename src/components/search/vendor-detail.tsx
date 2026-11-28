'use client';

import { useState } from 'react';
import { Clock, ExternalLink, Heart, MapPin, MessageCircle, Star, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatAge, formatDistance, type Vendor } from '@/lib/demo-vendors';
import { directionsUrl } from '@/platform/map';

interface VendorDetailProps {
  vendor: Vendor;
  onClose: () => void;
}

export function VendorDetail({ vendor, onClose }: VendorDetailProps) {
  const [following, setFollowing] = useState(false);
  const [chatNotice, setChatNotice] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/25 sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <Card
        className="w-full max-w-md rounded-t-2xl sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Detail ${vendor.name}`}
      >
        <div className="border-b border-divider p-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="bg-map-pin text-foreground flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold">
                {vendor.number}
              </span>
              <div>
                <h2 className="text-lg leading-tight font-bold tracking-tight text-foreground">
                  {vendor.name}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{vendor.categoryLabel}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={onClose}
              aria-label="Tutup detail"
            >
              <X />
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant={vendor.status === 'fresh' ? 'fresh' : 'stale'} className="gap-1.5">
              <span
                className={`size-1.5 rounded-full ${vendor.status === 'fresh' ? 'bg-primary' : 'bg-warning'}`}
              />
              {vendor.status === 'fresh' ? 'Terkini' : 'Terakhir'} • {formatAge(vendor.ageSeconds)}
            </Badge>
            <span className="flex items-center gap-1 text-xs font-semibold text-foreground">
              <Star className="size-3.5 fill-current text-primary" />
              {vendor.rating.toFixed(1)} ({vendor.reviewCount} ulasan)
            </span>
            <span className="text-xs font-semibold text-foreground">
              {formatDistance(vendor.distanceMeters)}
            </span>
          </div>
        </div>

        <div className="space-y-4 p-5">
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              {vendor.spot}
            </p>
            <p className="flex items-start gap-2">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
              Buka: perkiraan sampai {vendor.closesAt}
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
              Menu hari ini
            </p>
            <div className="divide-y divide-divider rounded-xl border border-divider bg-muted/40">
              {vendor.menu.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
                >
                  <span className="text-foreground">{item.name}</span>
                  <span className="font-semibold text-foreground">{item.price}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="default" className="flex-1">
              <a
                href={directionsUrl(vendor.coordinates)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink />
                Petunjuk arah
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setChatNotice(true)}
            >
              <MessageCircle />
              Chat
            </Button>
          </div>

          {chatNotice && (
            <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
              Chat tersedia setelah akun terhubung. Untuk sekarang, silakan temui pedagangnya
              langsung.
            </p>
          )}

          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => setFollowing((value) => !value)}
          >
            <Heart className={following ? 'fill-current' : undefined} />
            {following ? 'Mengikuti pedagang ini' : 'Ikuti pedagang'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
