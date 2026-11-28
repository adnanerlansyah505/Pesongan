# Setup

Panduan dari nol sampai bisa login di `http://localhost:3000`.

## 1. Prasyarat

- Node.js 20.9 atau lebih baru (disarankan 22 LTS)
- npm 10+
- Database PostgreSQL 14+ dengan ekstensi PostGIS

Tidak perlu Docker. Pilih salah satu opsi database di bawah.

## 2. Pilih database

### Opsi A — Neon (disarankan, cocok untuk produksi)

1. Buat project di [neon.tech](https://neon.tech). Pilih region **Singapore
   (ap-southeast-1)** agar latensi ke Indonesia wajar.
2. Buka **Connection Details** dan salin **Pooled connection** — hostname-nya
   mengandung `-pooler`.
3. Bentuk connection string:

   ```
   postgresql://USER:PASSWORD@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/pesongan?sslmode=require
   ```

4. Neon sudah menyediakan PostGIS. Migrasi pertama akan mengaktifkannya.

> Gunakan connection string **pooled**, bukan direct. Aplikasi sudah
> dikonfigurasi dengan `prepare: false` karena PgBouncer milik Neon tidak
> mendukung prepared statement pada mode transaction.

### Opsi B — PostgreSQL lokal

Jika PostgreSQL + PostGIS sudah terpasang:

```bash
createdb pesongan_dev
```

Lalu gunakan:

```
postgresql://postgres:postgres@127.0.0.1:5432/pesongan_dev
```

PostGIS dibutuhkan oleh fitur peta, bukan oleh autentikasi. Kalau ekstensi belum
tersedia di mesin Anda, pasang paket `postgis` untuk PostgreSQL tersebut —
migrasi akan gagal tanpanya.

## 3. Environment

```bash
cp .env.example .env.local
npm run gen:secrets
```

Tempel dua nilai dari `gen:secrets` ke `.env.local`, lalu isi `DATABASE_URL`.

| Variabel                     | Wajib | Default                 | Keterangan                                                            |
| ---------------------------- | :---: | ----------------------- | --------------------------------------------------------------------- |
| `DATABASE_URL`               |  ✅   | —                       | Connection string Postgres (pooled untuk Neon).                       |
| `APP_URL`                    |  ✅   | `http://localhost:3000` | Basis URL untuk tautan verifikasi dan reset password.                 |
| `JWT_ACCESS_SECRET`          |  ✅   | —                       | Minimal 32 karakter. Merotasi nilai ini = semua user logout.          |
| `JWT_REFRESH_PEPPER`         |  ✅   | —                       | Minimal 32 karakter. Dipakai untuk hash refresh & token email.        |
| `REQUIRE_EMAIL_VERIFICATION` |   —   | `false`                 | `true` = user tidak bisa login sebelum verifikasi email.              |
| `EMAIL_PROVIDER`             |   —   | `console`               | `console` atau `smtp`.                                                |
| `SMTP_URL`                   |   —   | —                       | Wajib jika `EMAIL_PROVIDER=smtp`. Format `smtp://user:pass@host:587`. |
| `EMAIL_FROM`                 |   —   | `Pesongan <no-reply@…>` | Alamat pengirim.                                                      |
| `ALLOW_DEV_EMAIL_PREVIEW`    |   —   | `false`                 | Hanya berlaku saat `NODE_ENV=development`. Menampilkan tautan di UI.  |
| `NEXT_PUBLIC_MAP_STYLE_URL`  |   —   | OpenFreeMap Liberty     | Gaya peta untuk fitur peta (belum dipakai di boilerplate).            |

## 4. Migrasi dan seed

```bash
npm run db:migrate   # membuat tabel + ekstensi PostGIS
npm run db:seed      # tiga akun uji
npm run db:check     # ringkasan koneksi dan tabel
```

Akun hasil seed (password sama untuk semuanya: `Password123`):

| Email                    | Peran    | Status email     |
| ------------------------ | -------- | ---------------- |
| `customer@pesongan.test` | customer | terverifikasi    |
| `vendor@pesongan.test`   | vendor   | belum verifikasi |
| `admin@pesongan.test`    | admin    | terverifikasi    |

Seed bersifat idempoten: menjalankannya ulang akan mengembalikan password ketiga
akun ke `Password123`.

## 5. Jalankan

```bash
npm run dev
```

Buka `http://localhost:3000`.

## 6. Menguji alur email tanpa inbox

Dengan `EMAIL_PROVIDER=console`, email tidak dikirim — isinya dicetak ke
terminal tempat `npm run dev` berjalan.

Selain itu, saat `ALLOW_DEV_EMAIL_PREVIEW=true` dan mode development, respons API
menyertakan tautan langsung:

- register → `devVerificationUrl`
- resend-verifikasi → `devUrl`
- lupa password → `devUrl`

UI menampilkan tautan tersebut di kotak "Mode pengembangan". Jangan aktifkan
opsi ini di produksi.

## 7. Menggunakan SMTP

```env
EMAIL_PROVIDER=smtp
SMTP_URL=smtp://username:password@smtp.example.com:587
EMAIL_FROM="Pesongan <no-reply@pesongan.id>"
```

Untuk Gmail, gunakan App Password, bukan password akun. Untuk produksi,
gunakan penyedia transaksional (Resend, Postmark, Mailgun) yang mendukung
domain verifikasi SPF/DKIM.

## 8. Troubleshooting

**`prepared statement "s0" already exists`**
Connection string mengarah ke pooler yang tidak mendukung prepared statement.
Pastikan `prepare: false` tetap ada di `src/server/db/client.ts` (sudah default).

**`self-signed certificate` / `SSL required`**
Tambahkan `?sslmode=require` pada `DATABASE_URL`.

**`type "user_role" does not exist`**
Migrasi belum dijalankan. Jalankan `npm run db:migrate`.

**`extension "postgis" is not available`**
Database tidak menyediakan PostGIS. Neon mendukungnya; untuk Postgres lokal,
pasang paket PostGIS.

**Login berhasil tapi langsung terlempar ke `/login`**
Cookie `Secure` hanya dikirim lewat HTTPS di produksi. Saat development di
`http://localhost` cookie tidak memakai `Secure`, jadi seharusnya aman. Periksa
apakah jam sistem Anda jauh dari waktu server — access token berumur 15 menit.

**Rate limit terasa aneh saat development**
Limiter in-memory di-reset setiap server restart dan tidak dibagi antar
instance. Untuk produksi multi-instance, ganti implementasi di
`src/server/rate-limit/index.ts` (interface-nya sudah disiapkan).

**Perubahan kode tidak muncul di browser**
Service worker hanya didaftarkan pada build produksi. Kalau Anda pernah membuka
`next start`, hapus service worker lewat DevTools → Application → Service
Workers → Unregister.

## 9. Deploy

1. Set semua variabel environment di platform hosting (Vercel: Project →
   Settings → Environment Variables). Jangan lupa `APP_URL` diisi URL produksi.
2. Jalankan migrasi dari mesin lokal atau CI dengan `DATABASE_URL` produksi:
   `npm run db:migrate`.
3. Build: `npm run build`, start: `npm run start`.
4. Pastikan domain produksi memakai HTTPS — cookie `Secure` bergantung padanya.
