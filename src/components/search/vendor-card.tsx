'use client';

import { ArrowRight, Coffee, Star, Utensils } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatAge, formatDistance, type Vendor } from '@/lib/demo-vendors';

interface VendorCardProps {
  vendor: Vendor;
  onSelect: (vendor: Vendor) => void;
}

export function VendorCard({ vendor, onSelect }: VendorCardProps) {
  return (
    <button type="button" onClick={() => onSelect(vendor)} className="w-full text-left">
      <Card className="hover:border-primary/40 p-4 transition-colors hover:shadow-md">
        <div className="flex gap-3">
          <div className="bg-map-block flex size-14 shrink-0 items-center justify-center rounded-xl">
            {vendor.icon === 'drink' ? (
              <Coffee className="text-primary size-6" />
            ) : (
              <Utensils className="text-primary size-6" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">{vendor.name}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {vendor.categoryLabel}
                </p>
              </div>
              <span className="bg-map-pin text-foreground flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold">
                {vendor.number}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="font-semibold text-foreground">
                {formatDistance(vendor.distanceMeters)}
              </span>
              <span className="flex items-center gap-1 text-muted-foreground">
                <Star className="size-3.5 fill-current text-primary" />
                {vendor.rating.toFixed(1)} ({vendor.reviewCount})
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-divider pt-3">
          <Badge variant={vendor.status === 'fresh' ? 'fresh' : 'stale'} className="gap-1.5">
            <span
              className={`size-1.5 rounded-full ${vendor.status === 'fresh' ? 'bg-primary' : 'bg-warning'}`}
            />
            {vendor.status === 'fresh' ? 'Terkini' : 'Terakhir'} • {formatAge(vendor.ageSeconds)}
          </Badge>
          <span className="flex items-center gap-1 text-xs font-semibold text-primary">
            Lihat <ArrowRight className="size-3.5" />
          </span>
        </div>
      </Card>
    </button>
  );
}
