# Pesongan

PWA untuk melacak posisi pedagang jajanan keliling (siomay, batagor, dan
sejenisnya) di sekitar pembeli. Gratis untuk pembeli maupun pedagang.

Repositori ini berisi **boilerplate**: fondasi Next.js + BFF dengan alur
autentikasi yang lengkap dan teruji. Fitur produk (peta, sesi jualan, ulasan)
belum dibangun — lihat [`PRD.md`](./PRD.md) untuk cakupan lengkapnya.

## Status

| Area                                                  | Status  |
| ----------------------------------------------------- | ------- |
| Registrasi, login, logout                             | ✅      |
| Verifikasi email + kirim ulang                        | ✅      |
| Lupa password + reset password                        | ✅      |
| Ubah password (mencabut sesi lain)                    | ✅      |
| Rotasi refresh token + refresh otomatis               | ✅      |
| Rate limiting, CSRF origin check, validasi Zod        | ✅      |
| PWA (manifest, ikon, service worker, halaman offline) | ✅      |
| Peta, pelacakan posisi, ulasan, chat, penjualan       | ⛔ stub |

## Stack

- **Next.js 15** (App Router) + React 19, TypeScript strict
- **Tailwind CSS v4** + komponen bergaya shadcn/ui (ditulis tangan, tanpa CLI)
- **PostgreSQL + PostGIS** via Drizzle ORM dan driver `postgres.js`
- **jose** untuk access token JWT, **bcryptjs** untuk hashing password
- **react-hook-form + Zod** — skema yang sama dipakai form dan BFF
- **Vitest** untuk unit test

Tanpa Docker, tanpa ORM berat, tanpa layanan berbayar di jalur kritis.

## Mulai cepat

```bash
npm install
cp .env.example .env.local
npm run gen:secrets          # tempel hasilnya ke .env.local
# isi DATABASE_URL di .env.local

npm run db:migrate
npm run db:seed
npm run dev
```

Buka `http://localhost:3000` dan masuk dengan `customer@pesongan.test` /
`Password123`.

Panduan lengkap (Neon, SMTP, troubleshooting): [`docs/setup.md`](./docs/setup.md).

## Alur autentikasi

Semua endpoint mengembalikan envelope konsisten:

```jsonc
// sukses
{ "data": { /* ... */ } }

// gagal
{ "error": { "code": "VALIDATION_ERROR", "message": "…", "details": { "fields": { "email": "…" } } } }
```

| Method | Endpoint                        | Auth | Keterangan                                           |
| ------ | ------------------------------- | ---- | ---------------------------------------------------- |
| POST   | `/api/auth/register`            | —    | 201. Email terverifikasi yang sudah ada → 409.       |
| POST   | `/api/auth/login`               | —    | Set cookie access + refresh.                         |
| POST   | `/api/auth/refresh`             | —    | Rotasi refresh token (dipakai api-client).           |
| GET    | `/api/auth/refresh?next=/path`  | —    | Rotasi + redirect (dipakai middleware).              |
| POST   | `/api/auth/logout`              | opt  | Cabut sesi, hapus cookie.                            |
| GET    | `/api/auth/me`                  | ✅   | Data user terbaru dari database.                     |
| POST   | `/api/auth/verify-email`        | —    | Token sekali pakai, berlaku 24 jam.                  |
| POST   | `/api/auth/resend-verification` | —    | Respons generik (anti-enumerasi), cooldown 60 detik. |
| POST   | `/api/auth/forgot-password`     | —    | Respons generik, cooldown 60 detik.                  |
| POST   | `/api/auth/reset-password`      | —    | Mencabut **semua** sesi user.                        |
| POST   | `/api/auth/change-password`     | ✅   | Mencabut sesi lain, menerbitkan sesi baru.           |
| GET    | `/api/health`                   | —    | Cek koneksi database.                                |

Halaman: `/`, `/login`, `/register`, `/verify-email`, `/verify-email/[token]`,
`/resend-verification`, `/forgot-password`, `/reset-password/[token]`,
`/dashboard`, `/settings`, `/offline`.

## Struktur proyek

```
src/
  app/
    (public)/          halaman publik (landing)
    (auth)/            login, register, verifikasi, reset password
    (app)/             area terautentikasi (dashboard, pengaturan)
    api/               BFF — satu route per endpoint
  components/          UI (shadcn-style) dan komponen domain
  lib/                 api-client, utils
  platform/            adapter browser: lokasi, wake lock, storage, push, peta
  server/
    auth/              JWT + helper sesi untuk server component
    db/                schema Drizzle + koneksi lazy
    email/             provider console/smtp + template
    http/              withRoute, error mapping, cookie, rate limit
    modules/           domain: auth, vendors, selling-sessions, geo, …
  shared/              konstanta, skema Zod, tipe — dipakai klien & server
  middleware.ts        proteksi rute kasar + refresh redirect
db/migrations/         SQL yang dijalankan berurutan oleh scripts/migrate.ts
docs/                  setup dan architecture decision record
scripts/               migrate, seed, db-check, gen-secrets, gen-icons
tests/unit/            unit test Vitest
```

Aturan penting: **UI tidak boleh menyentuh database.** Komponen React memanggil
`@/lib/api-client`; hanya route handler di `src/app/api/**` dan modul di
`src/server/**` yang boleh mengimpor Drizzle. Aturan ini ditegakkan lewat ESLint
(`no-restricted-imports`).

## Keputusan keamanan

- Password di-hash dengan bcrypt cost 12. Login memakai perbandingan dummy saat
  email tidak ditemukan agar timing tidak membocorkan keberadaan akun.
- Access token (JWT, 15 menit) dan refresh token (opaque, 30 hari) berada di
  cookie `httpOnly`; refresh token dirotasi setiap kali dipakai dan hanya
  hash-nya yang disimpan.
- Semua request non-GET diperiksa header `Origin`-nya (CSRF). Di produksi,
  request tanpa `Origin` ditolak.
- Rate limit per IP: login 5/15 menit, register 5/15 menit, kirim ulang 3/15
  menit.
- Respons lupa password dan kirim ulang verifikasi selalu generik agar tidak
  bisa dipakai menebak email terdaftar.
- Redirect setelah login hanya menerima path internal (`/...`), mencegah open
  redirect.
- Reset password dan ubah password mencabut seluruh sesi aktif.

Detail dan trade-off: [`docs/adr/0001-auth-cookie-strategy.md`](./docs/adr/0001-auth-cookie-strategy.md).

## Scripts

| Perintah              | Fungsi                                                |
| --------------------- | ----------------------------------------------------- |
| `npm run dev`         | Server development                                    |
| `npm run build`       | Build produksi                                        |
| `npm run start`       | Jalankan hasil build                                  |
| `npm run typecheck`   | `tsc --noEmit`                                        |
| `npm run lint`        | ESLint (termasuk batas UI ↔ server)                   |
| `npm run test`        | Unit test Vitest                                      |
| `npm run db:migrate`  | Jalankan migrasi SQL yang belum diterapkan            |
| `npm run db:seed`     | Tiga akun uji                                         |
| `npm run db:check`    | Cek koneksi, versi PostGIS, daftar tabel              |
| `npm run db:studio`   | Drizzle Studio                                        |
| `npm run gen:secrets` | Generate `JWT_ACCESS_SECRET` dan `JWT_REFRESH_PEPPER` |
| `npm run gen:icons`   | Regenerate ikon PWA (PNG dibuat tanpa dependensi)     |
| `npm run format`      | Prettier                                              |

## PWA

- `src/app/manifest.ts` menghasilkan `/manifest.webmanifest`.
- Ikon PNG di `public/icons/` dibuat oleh `scripts/gen-icons.ts` — ganti dengan
  artwork final saat brand siap.
- `public/sw.js` melakukan cache app shell dan aset statis, tidak pernah
  menyentuh `/api/*`. Halaman `/offline` menjadi fallback navigasi.
- Service worker hanya didaftarkan pada build produksi agar tidak mengganggu
  hot reload.

## Yang belum ada

Boilerplate ini sengaja berhenti di batas autentikasi. Folder
`src/server/modules/{vendors,selling-sessions,geo,notifications,chat,sales,reviews}`
berisi README yang menjelaskan tanggung jawab dan aturan dari PRD, tetapi belum
ada tabel maupun endpoint. `src/platform/*` menyediakan adapter browser
(lokasi foreground-only, wake lock, storage, peta) sebagai titik mulai.

Urutan pengerjaan berikutnya ada di `PRD.md` bagian milestones.
