# Panduan Deploy ke Vercel (Pre-Supabase Preview)

Project ini sudah dikonfigurasi agar langsung jalan di **Vercel** (region `sin1` / Singapura) bahkan sebelum dihubungkan ke Supabase PostgreSQL.

## Langkah Deploy

1. **Push ke GitHub:**
   ```bash
   git remote add origin https://github.com/<username>/<repo>.git
   git branch -M main
   git push -u origin main
   ```
2. **Import di Vercel:**
   - Buka [vercel.com/new](https://vercel.com/new) dan pilih repository tersebut.
   - Framework (`Next.js`), Install (`pnpm install`), dan Build (`pnpm run vercel-build`) akan otomatis terbaca dari `vercel.json`.
3. **Isi Environment Variables di Vercel (Settings > Environment Variables):**
   - `DATABASE_URL`: `file:./dev.db`
   - `NEXT_PUBLIC_SITE_URL`: `https://<nama-project>.vercel.app`
   - `ADMIN_EMAIL`: `admin@persulungan.id`
   - `ADMIN_PASSWORD_HASH`: generate hash baru yang kuat dengan perintah:
     ```bash
     node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');const k=c.scryptSync('GANTI_PASSWORD_BARU',s,64).toString('hex');console.log('scrypt:'+s+':'+k)"
     ```
   - `AUTH_SECRET`: generate secret acak 32-byte dengan perintah:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
4. Klik **Deploy**.

## Catatan Penting Sebelum Supabase Terhubung
- Selama memakai `DATABASE_URL=file:./dev.db` di Vercel, database SQLite disalin otomatis ke `/tmp/firstthings.db` saat runtime sehingga seluruh halaman publik, daftar akun, simpan item, dan CMS tetap berfungsi untuk preview.
- Karena `/tmp` di Vercel bersifat sementara (*ephemeral*), perubahan data baru di CMS akan kembali ke data seed saat serverless instance restart.
- Begitu kamu siap memakai data permanen, ikuti [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) lalu ganti `DATABASE_URL`, `DIRECT_URL`, dan variabel `SUPABASE_*` di Vercel.
