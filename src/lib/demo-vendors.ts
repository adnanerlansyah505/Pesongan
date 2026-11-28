import type { MapPoint } from '@/platform/map';

/** Presentational data only — no API or database is touched by the search screen. */
export type VendorStatus = 'fresh' | 'stale';
export type VendorCategory = 'Makanan' | 'Minuman' | 'Makanan & Minuman';

export interface VendorMenuItem {
  name: string;
  price: string;
}

export interface Vendor {
  id: string;
  number: number;
  name: string;
  category: VendorCategory;
  categoryLabel: string;
  distanceMeters: number;
  rating: number;
  reviewCount: number;
  status: VendorStatus;
  ageSeconds: number;
  spot: string;
  closesAt: string;
  menu: VendorMenuItem[];
  /** Percentage position on the stylised search map. */
  position: { x: number; y: number };
  /** Real coordinates used only for the Google Maps directions deep link. */
  coordinates: MapPoint;
  icon: 'food' | 'drink';
}

export const RADIUS_OPTIONS = [
  { label: '500 m', value: 500 },
  { label: '1 km', value: 1000 },
  { label: '2 km', value: 2000 },
  { label: '5 km', value: 5000 },
] as const;

export const CATEGORY_OPTIONS = [
  'Semua',
  'Makanan',
  'Minuman',
  'Makanan & Minuman',
] as const;

export const RATING_OPTIONS = ['Semua', '4.0+', '4.5+'] as const;

export const KELURAHAN_OPTIONS = [
  'Cikarang Utara',
  'Cikarang Barat',
  'Cikarang Pusat',
] as const;

export const DEMO_VENDORS: Vendor[] = [
  {
    id: 'siomay-pak-asep',
    number: 1,
    name: 'Siomay Pak Asep',
    category: 'Makanan',
    categoryLabel: 'Siomay & batagor',
    distanceMeters: 250,
    rating: 4.8,
    reviewCount: 23,
    status: 'fresh',
    ageSeconds: 30,
    spot: 'Di depan gerbang perumahan',
    closesAt: '17:00',
    menu: [
      { name: 'Siomay campur', price: 'Rp10.000' },
      { name: 'Batagor', price: 'Rp8.000' },
      { name: 'Es jeruk', price: 'Rp4.000' },
    ],
    position: { x: 28, y: 62 },
    coordinates: { latitude: -6.2568, longitude: 107.1542 },
    icon: 'food',
  },
  {
    id: 'es-teh-bu-sari',
    number: 2,
    name: 'Es Teh Bu Sari',
    category: 'Minuman',
    categoryLabel: 'Es teh & kopi',
    distanceMeters: 420,
    rating: 4.6,
    reviewCount: 18,
    status: 'stale',
    ageSeconds: 240,
    spot: 'Di sudut lapangan',
    closesAt: '16:30',
    menu: [
      { name: 'Es teh manis', price: 'Rp5.000' },
      { name: 'Kopi susu', price: 'Rp8.000' },
    ],
    position: { x: 68, y: 30 },
    coordinates: { latitude: -6.2551, longitude: 107.1498 },
    icon: 'drink',
  },
  {
    id: 'bakso-mang-ujang',
    number: 3,
    name: 'Bakso Mang Ujang',
    category: 'Makanan & Minuman',
    categoryLabel: 'Bakso & mie ayam',
    distanceMeters: 680,
    rating: 4.7,
    reviewCount: 31,
    status: 'fresh',
    ageSeconds: 45,
    spot: 'Depan mini market',
    closesAt: '18:00',
    menu: [
      { name: 'Bakso campur', price: 'Rp12.000' },
      { name: 'Mie ayam', price: 'Rp11.000' },
      { name: 'Es teh', price: 'Rp4.000' },
    ],
    position: { x: 48, y: 24 },
    coordinates: { latitude: -6.2594, longitude: 107.1512 },
    icon: 'food',
  },
];

export function formatDistance(metres: number): string {
  if (metres < 1000) return `+${metres} m`;
  return `+${(metres / 1000).toFixed(1).replace(/\.0$/, '')} km`;
}

export function formatAge(seconds: number): string {
  if (seconds < 60) return `${seconds} dtk lalu`;
  return `${Math.round(seconds / 60)} mnt lalu`;
}

export function radiusLabel(metres: number): string {
  return RADIUS_OPTIONS.find((option) => option.value === metres)?.label ?? `${metres} m`;
}
