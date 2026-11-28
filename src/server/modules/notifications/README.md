# Module: notifications

Notifikasi "pedagang langganan mendekat".

## Tanggung jawab

- Menyimpan preferensi langganan pembeli → pedagang.
- Menentukan kapan notifikasi dikirim (masuk radius, frekuensi maksimum, jam
  tenang).
- Memilih kanal: push web (V1.5) atau in-app.

## Aturan dari PRD

- Notifikasi tidak pernah dikirim di luar jam yang wajar (default 07.00–21.00).
- Maksimal satu notifikasi per pedagang per hari.
- Pembeli bisa mematikan notifikasi per pedagang, bukan hanya global.

## Status

Belum diimplementasikan. `src/platform/push.ts` menyiapkan sisi browser;
keputusan VAPID dan penjadwalan menunggu data pemakaian nyata.
