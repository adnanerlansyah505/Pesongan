'use client';

import { Store, UserRound } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AccountRole = 'pelanggan' | 'pedagang';

interface RoleSelectProps {
  value?: AccountRole;
  onChange?: (role: AccountRole) => void;
}

const ROLES = [
  {
    id: 'pelanggan' as const,
    title: 'Pelanggan',
    description: 'Cari dan ikuti pedagang jajanan di sekitarmu.',
    Icon: UserRound,
  },
  {
    id: 'pedagang' as const,
    title: 'Pedagang',
    description: 'Daftarkan usahamu dan mulai jualan lebih mudah.',
    Icon: Store,
  },
];

export function RoleSelect({ value, onChange }: RoleSelectProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {ROLES.map(({ id, title, description, Icon }) => {
        const selected = value === id;

        return (
          <button
            key={id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange?.(id)}
            className={cn(
              'border-border bg-card hover:bg-muted/50 flex flex-col items-start gap-3 rounded-2xl border p-5 text-left transition-colors focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
              selected && 'border-primary ring-primary/20 ring-2',
            )}
          >
            <span
              className={cn(
                'bg-muted text-foreground flex size-10 items-center justify-center rounded-xl',
                selected && 'bg-primary text-primary-foreground',
              )}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="space-y-1">
              <span className="text-foreground block text-base font-semibold">{title}</span>
              <span className="text-muted-foreground block text-xs leading-relaxed">
                {description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
