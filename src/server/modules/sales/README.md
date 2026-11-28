# Module: sales

Pencatatan transaksi sederhana milik pedagang.

## Tanggung jawab

- Mencatat penjualan harian (manual, tanpa payment gateway).
- Ringkasan pendapatan harian/mingguan untuk pedagang.

## Aturan dari PRD

- Pesongan tidak memproses pembayaran. Uang berpindah langsung antara pembeli
  dan pedagang; aplikasi hanya mencatat.
- Tidak ada data pelanggan yang dikumpulkan pada transaksi manual.
- Angka penjualan bersifat privat milik pedagang.

## Status

Placeholder. Skema dan endpoint dibangun setelah alur inti (peta + sesi jualan)
stabil.
