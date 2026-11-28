'use client';

import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Crosshair, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getCurrentPosition } from '@/platform/location';
import { isWithinIndonesia, PILOT_CENTER, type MapPoint } from '@/platform/map';

const AreaMap = dynamic(() => import('./area-map').then((mod) => mod.AreaMap), {
  ssr: false,
  loading: () => (
    <div className="bg-map-bg border-map-border flex h-56 w-full items-center justify-center rounded-xl border text-sm text-muted-foreground">
      Memuat peta…
    </div>
  ),
});

export const MAX_AREAS = 3;
export const RADIUS_OPTIONS = [100, 250, 500] as const;

export interface SellingArea extends MapPoint {
  id: string;
  name: string;
  radiusMeters: (typeof RADIUS_OPTIONS)[number];
}

function createArea(id: number): SellingArea {
  return {
    id: `area-${id}`,
    name: '',
    latitude: PILOT_CENTER.latitude,
    longitude: PILOT_CENTER.longitude,
    radiusMeters: 250,
  };
}

export function AreaPicker() {
  const nextId = useRef(2);
  const [areas, setAreas] = useState<SellingArea[]>(() => [createArea(1)]);
  const [locationError, setLocationError] = useState<{ id: string; message: string } | null>(null);

  function updateArea(id: string, patch: Partial<SellingArea>) {
    setAreas((current) =>
      current.map((area) => (area.id === id ? { ...area, ...patch } : area)),
    );
  }

  function addArea() {
    setAreas((current) =>
      current.length >= MAX_AREAS ? current : [...current, createArea(nextId.current++)],
    );
  }

  function removeArea(id: string) {
    setAreas((current) => current.filter((area) => area.id !== id));
    if (locationError?.id === id) setLocationError(null);
  }

  async function requestDeviceLocation(id: string) {
    setLocationError(null);
    try {
      const current = await getCurrentPosition();
      if (!isWithinIndonesia(current)) {
        setLocationError({
          id,
          message: `Lokasi terdeteksi di ${current.latitude.toFixed(4)}, ${current.longitude.toFixed(4)} (di luar Indonesia). Aktifkan izin lokasi yang akurat atau geser pin manual di peta.`,
        });
        return;
      }
      updateArea(id, { latitude: current.latitude, longitude: current.longitude });
    } catch (error) {
      setLocationError({
        id,
        message: error instanceof Error ? error.message : 'Lokasi tidak tersedia saat ini.',
      });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm leading-none font-medium text-foreground">Area berjualan</p>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Pilih titik kebiasaan jualan di peta. Maksimal 3 area; area pertama jadi utama.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={areas.length >= MAX_AREAS}
          onClick={addArea}
        >
          <Plus /> Tambah area
        </Button>
      </div>

      {areas.map((area, index) => (
        <div key={area.id} className="border-border bg-card space-y-4 rounded-2xl border p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              Area {index + 1}
              {index === 0 ? ' · Utama' : ''}
              {area.name.trim() ? ` — ${area.name.trim()}` : ''}
            </p>
            {areas.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeArea(area.id)}
                aria-label={`Hapus area ${index + 1}`}
              >
                <Trash2 /> Hapus
              </Button>
            ) : null}
          </div>

          <AreaMap
            point={area}
            radiusMeters={area.radiusMeters}
            onChange={(point) => updateArea(area.id, point)}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-muted-foreground text-xs tabular-nums">
              Titik: {area.latitude.toFixed(5)}, {area.longitude.toFixed(5)}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => requestDeviceLocation(area.id)}
            >
              <Crosshair /> Gunakan lokasi saya
            </Button>
          </div>

          {locationError?.id === area.id ? (
            <p className="text-destructive text-xs">{locationError.message}</p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor={`nama-lokasi-${area.id}`}>Nama lokasi (patokan)</Label>
            <Input
              id={`nama-lokasi-${area.id}`}
              value={area.name}
              onChange={(event) => updateArea(area.id, { name: event.target.value })}
              placeholder="Contoh: Depan pabrik Cikarang Utara"
            />
            <p className="text-muted-foreground text-xs leading-relaxed">
              Nama ini membantu mengenali area saat pengajuan.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm leading-none font-medium">Radius jualan</p>
            <div className="flex flex-wrap gap-2">
              {RADIUS_OPTIONS.map((radius) => (
                <Button
                  key={radius}
                  type="button"
                  size="sm"
                  className="rounded-full"
                  variant={area.radiusMeters === radius ? 'default' : 'outline'}
                  aria-pressed={area.radiusMeters === radius}
                  onClick={() => updateArea(area.id, { radiusMeters: radius })}
                >
                  {radius} m
                </Button>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
