'use client';

import { useState } from 'react';
import { Crosshair, Loader2, MapPin, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { radiusLabel, type Vendor } from '@/lib/demo-vendors';

interface VendorMapProps {
  vendors: Vendor[];
  selectedId: string | null;
  radiusMetres: number;
  locating: boolean;
  onSelect: (vendor: Vendor) => void;
  onLocate: () => void;
}

const MIN_ZOOM = 0.85;
const MAX_ZOOM = 1.45;

export function VendorMap({
  vendors,
  selectedId,
  radiusMetres,
  locating,
  onSelect,
  onLocate,
}: VendorMapProps) {
  const [zoom, setZoom] = useState(1);

  return (
    <div className="bg-map-bg relative h-[24rem] overflow-hidden rounded-[32px] border border-map-border shadow-sm sm:h-[28rem] lg:h-[32rem]">
      <div
        className="absolute inset-0 transition-transform duration-200 ease-out"
        style={{ transform: `scale(${zoom})` }}
      >
        {/* Flat illustrated base map, built from the same tokens as the landing mockup. */}
        <div className="absolute top-8 left-0 h-3 w-full bg-map-road" />
        <div className="absolute top-36 left-0 h-5 w-full bg-map-block" />
        <div className="absolute top-[19rem] left-0 h-2.5 w-full bg-map-road" />
        <div className="absolute top-0 left-[18%] h-full w-3 bg-map-road" />
        <div className="absolute top-0 right-[12%] h-full w-4 bg-map-block" />
        <div className="absolute top-16 left-[38%] h-20 w-24 rounded-xl bg-map-block" />
        <div className="absolute right-[22%] bottom-12 h-24 w-32 rounded-xl bg-map-block" />

        <span className="bg-map-block/80 text-muted-foreground absolute top-12 left-6 rounded-full px-3 py-1 text-[10px] font-semibold">
          Area perumahan
        </span>
        <span className="bg-map-block/80 text-muted-foreground absolute top-24 right-8 rounded-full px-3 py-1 text-[10px] font-semibold">
          Lapangan
        </span>

        {/* User position. */}
        <div className="vendor-map-user absolute top-[52%] left-[54%] -translate-x-1/2 -translate-y-1/2 gap-1.5 px-3 py-1.5 text-xs font-semibold shadow-md">
          <MapPin className="size-3.5" />
          Kamu
        </div>

        {/* Vendor markers with an uncertainty halo that grows for older pings. */}
        {vendors.map((vendor) => {
          const halo = vendor.status === 'fresh' ? 44 : 68;
          return (
            <div
              key={vendor.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${vendor.position.x}%`, top: `${vendor.position.y}%` }}
            >
              <span
                className={`border-map-pin bg-map-pin/15 absolute top-1/2 left-1/2 rounded-full border -translate-x-1/2 -translate-y-1/2`}
                style={{ width: halo, height: halo }}
                aria-hidden
              />
              <button
                type="button"
                onClick={() => onSelect(vendor)}
                data-active={selectedId === vendor.id}
                aria-label={`Lihat detail ${vendor.name}`}
                className="vendor-map-pin relative"
              >
                {vendor.number}
              </button>
            </div>
          );
        })}
      </div>

      {/* Top-left radius badge. */}
      <span className="absolute top-4 left-4 rounded-full border border-map-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm">
        Radius {radiusLabel(radiusMetres)}
      </span>

      {/* Map controls. */}
      <div className="absolute right-4 bottom-16 flex flex-col gap-2">
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label="Perbesar peta"
          onClick={() => setZoom((value) => Math.min(MAX_ZOOM, value + 0.15))}
        >
          <Plus />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label="Perkecil peta"
          onClick={() => setZoom((value) => Math.max(MIN_ZOOM, value - 0.15))}
        >
          <Minus />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="rounded-full"
          onClick={onLocate}
          disabled={locating}
        >
          {locating ? <Loader2 className="animate-spin" /> : <Crosshair />}
          Lokasi saya
        </Button>
      </div>

      {/* Legend + freshness reminder. */}
      <div className="absolute bottom-4 left-4 max-w-[15rem] rounded-xl border border-border bg-card/95 p-3 shadow-sm">
        <div className="flex items-center gap-2 text-[11px] font-medium text-foreground">
          <span className="bg-lime size-2 rounded-full" /> Lokasi terkini
        </div>
        <div className="mt-1.5 flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
          <span className="bg-stale size-2 rounded-full" /> Lokasi terakhir
        </div>
        <p className="mt-2 border-t border-divider pt-2 text-[10px] leading-snug text-muted-foreground">
          Lokasi bisa berubah. Cek waktu pembaruan sebelum berangkat.
        </p>
      </div>
    </div>
  );
}
