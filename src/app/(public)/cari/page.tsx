import type { Metadata } from 'next';
import { VendorSearch } from '@/components/search/vendor-search';

export const metadata: Metadata = {
  title: 'Cari Pedagang',
  description:
    'Temukan pedagang jajanan yang sedang berjualan di sekitarmu. Lihat lokasi, menu, jarak, dan status pembaruan.',
};

export default function CariPedagangPage() {
  return <VendorSearch />;
}
