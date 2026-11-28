# Module: reviews

Rating dan ulasan dengan verifikasi kedekatan.

## Tanggung jawab

- Menyimpan rating (1–5) dan ulasan teks.
- Menghitung skor peringkat dengan Bayesian average.
- Menentukan kelayakan menulis ulasan.

## Aturan dari PRD (F9)

- Hanya pembeli yang pernah berada dalam radius tertentu dari vendor pada sesi
  jualan yang sama yang boleh menulis ulasan.
- Satu ulasan per pembeli per vendor per 30 hari.
- Tanpa foto di V1.
- Ulasan bisa dilaporkan; admin dapat menyembunyikan ulasan yang melanggar.
- Skor yang ditampilkan memakai Bayesian average agar vendor dengan satu ulasan
  bintang lima tidak mengalahkan vendor dengan ratusan ulasan bagus.

## Status

Placeholder. Butuh modul `selling-sessions` dan `geo` lebih dulu, karena bukti
kedekatan bergantung pada data sesi jualan.
