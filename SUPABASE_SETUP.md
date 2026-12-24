# Panduan Migrasi ke Supabase PostgreSQL

Project **FIRST THINGS. by Persulungan** saat ini menggunakan Prisma + SQLite (`file:./dev.db`) agar bisa langsung dijalankan secara lokal tanpa Docker/PostgreSQL aktif.

## Langkah Pindah ke Supabase PostgreSQL

1. Buat project baru di [Supabase](https://supabase.com) dan catat **Transaction Pooler URL** (`:6543`) serta **Direct Connection URL** (`:5432`) dari *Settings → Database*.
2. Perbarui `.env` (atau environment variables di Vercel/host produksi):
   ```env
   DATABASE_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres"
   ```
3. Ganti schema aktif ke versi PostgreSQL:
   ```bash
   cp prisma/schema.postgres.prisma prisma/schema.prisma
   ```
4. Sinkronkan schema dan jalankan seed awal:
   ```bash
   pnpm prisma generate
   pnpm prisma db push
   pnpm tsx prisma/seed.ts
   ```
5. *(Opsional lanjutan)*:
   - Aktifkan Row Level Security (RLS) pada tabel Supabase agar akses publik hanya melalui server Prisma.
   - Ganti helper upload file lokal di `src/lib/upload.ts` ke **Supabase Storage** bucket publik.
   - Ganti auth `.env` di `src/lib/auth.ts` ke **Supabase Auth** jika tim editor bertambah.
