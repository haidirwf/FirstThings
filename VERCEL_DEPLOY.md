# Panduan Deploy ke Vercel + Supabase PostgreSQL (Produksi, Tanpa Mock)

Project ini sudah menggunakan **Prisma + PostgreSQL** secara penuh, tanpa data mock maupun fallback SQLite.

## 1. Siapkan Supabase
1. Buka dashboard Supabase project kamu > **Settings > Database** dan salin:
   - **Connection string (Transaction Pooler, port `6543`)** untuk `DATABASE_URL` (pastikan diakhiri `?pgbouncer=true`).
   - **Direct connection (port `5432`)** untuk `DIRECT_URL`.
2. Buka **Storage > New Bucket**, buat bucket publik bernama `listings` (centang **Public bucket**).
3. Buka **Settings > API**, salin **Project URL** (`SUPABASE_URL`) dan **`service_role` secret key** (`SUPABASE_SERVICE_ROLE_KEY`).

## 2. Isi Environment Variables di Vercel
Buka project kamu di [vercel.com](https://vercel.com) > **Settings > Environment Variables**, lalu tambahkan:
- `DATABASE_URL` = Transaction Pooler URL Supabase (`postgresql://...6543/postgres?pgbouncer=true`)
- `DIRECT_URL` = Direct URL Supabase (`postgresql://...5432/postgres`)
- `SUPABASE_URL` = `https://<project-ref>.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` = service role key Supabase
- `SUPABASE_STORAGE_BUCKET` = `listings`
- `NEXT_PUBLIC_SITE_URL` = `https://<domain-vercel-kamu>.vercel.app`
- `ADMIN_EMAIL` = email admin CMS kamu (mis. `admin@persulungan.id`)
- `ADMIN_PASSWORD_HASH` = generate dengan:
  ```bash
  node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');const k=c.scryptSync('PASSWORD_KUAT_KAMU',s,64).toString('hex');console.log('scrypt:'+s+':'+k)"
  ```
- `AUTH_SECRET` = generate dengan:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

## 3. Deploy
Saat deploy, `pnpm run vercel-build` akan otomatis:
1. Menjalankan `prisma generate`
2. Menjalankan `prisma db push` ke Supabase PostgreSQL
3. Menyiapkan 8 kategori resmi Persulungan (tanpa produk/data mock apa pun)
4. Menjalankan `next build`

Setelah live, langsung buka `https://<domain-kamu>/admin/login` untuk mulai mengunggah produk nyata.
