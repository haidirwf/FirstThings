# DESIGN.md — FIRST THINGS. by Persulungan

Spesifikasi sistem desain resmi untuk **FIRST THINGS.** (*For the firstborn in you*), platform *lifestyle discovery* oleh **Persulungan**.

---

## 1. Arah Visual & Karakter Brand

- **Konsep**: Editorial hangat, bersih, lega, dan mudah dipindai (terinspirasi dari ritme galeri produk `nyarioutfits.com` yang dipadukan dengan nuansa jurnal gaya hidup yang personal).
- **Bahasa**: Bahasa Indonesia alami dengan aksen penamaan program khas Persulungan (*Sulung Picks*, *Comfort Fits*, *Comfort Bites*, *Recharge & Heal*, *Read & Reflect*).
- **Aset Logo Resmi**:
  - Logo utama platform: `/images/first-things-logo.png` (wordmark `FIRST THINGS` transparan, isian `#F1F1F1`, outline & blok merah `#D84040`).
  - Logo induk brand: `/images/persulungan-logo.png`.
  - Favicon / PWA icon: `src/app/icon.svg` (monogram `FT` `#F1F1F1` di atas `#D84040`, `rx="14"`).

---

## 2. Token Warna Resmi (`src/app/globals.css`)

Dilarang menggunakan palet warna acak di luar token berikut untuk elemen brand/layout.

| Token Tailwind / CSS | Hex | Penggunaan |
|---|---|---|
| `brand` (`--color-brand`) | `#D84040` | Warna merah utama logo Persulungan (hero banner, CTA utama, indikator navigasi aktif, badge Promo, checkbox aktif, focus ring) |
| `brand-dark` (`--color-brand-dark`) | `#B52F2F` | State hover/active tombol merah & teks aksen kontras di atas `brand-soft` |
| `brand-soft` (`--color-brand-soft`) | `#FBEBEB` | Latar lembut untuk state aktif menu mobile, badge lembut, tombol sekunder merah, dan fallback gambar |
| `brand-border` (`--color-brand-border`) | `#EBC5C5` | Border tipis untuk komponen beraksen merah lembut |
| `canvas` (`--color-canvas`) | `#F8F7F7` | Latar sekunder (input form, bar filter, footer, shell CMS, placeholder gambar) |
| `surface` (`--color-surface`) | `#FFFFFF` | Latar utama halaman publik, header sticky, kartu kategori, panel CMS, dan modal/drawer |
| `ink` (`--color-ink`) | `#1D1818` | Teks utama, judul, harga katalog (kontras tinggi di atas putih) |
| `muted` (`--color-muted`) | `#6C6060` | Teks sekunder, label meta, kategori/tipe di kartu, caption |
| `line` (`--color-line`) | `#ECE7E7` | Garis pemisah tipis (`1px`), border kartu, border header/footer |
| `line-strong` (`--color-line-strong`) | `#D6CECE` | Border hover netral & thumb scrollbar |

### Warna Semantik Status (Khusus Badge Status CMS)
- **Tayang (`PUBLISHED`)**: `bg-emerald-50 text-emerald-700 border-emerald-200`
- **Terjadwal (`SCHEDULED`)**: `bg-sky-50 text-sky-700 border-sky-200`
- **Draf (`DRAFT`)**: `bg-amber-50 text-amber-700 border-amber-200`
- **Arsip (`ARCHIVED`)**: `bg-canvas text-muted border-line`

---

## 3. Tipografi (`src/app/layout.tsx`)

- **Font UI & Body (`font-sans`)**: `Plus Jakarta Sans` (weight `400`, `500`, `600`, `700`, `800`).
- **Font Aksen Editorial (`font-serif`)**: `Instrument Serif` (normal & italic, dipakai khusus untuk subjudul seksi dan aksen kata hero seperti *"Pilihanmu."*).
- **Skala & Aturan Tipografi**:
  - **Hindari ALL CAPS (`uppercase`)**: Gunakan *Title Case* atau *Sentence Case* untuk navigasi, judul seksi, tombol, dan header tabel.
  - **Hindari tanda dekoratif panjang**: Dilarang memakai em-dash (`—`), en-dash (`–`), maupun middle dot (`•`, `·`) sebagai pemisah teks UI; gunakan koma (`,`), garis miring (`/`), atau spasi bersih.
  - **Angka Tabular**: Seluruh harga katalog, metrik KPI, tabel analitik, dan pagination wajib memakai `tabular-nums`.
  - **Input Mobile (Anti Auto-Zoom Safari iOS)**: Semua `<input>`, `<select>`, `<textarea>` wajib berukuran `text-base sm:text-sm` (`16px` di mobile).

---

## 4. Layout & Struktur Wadah

### Website Publik (`src/components/site-shell.tsx`)
- **Lebar Maksimal**: `max-w-[1360px]` dengan padding `px-4 sm:px-8`.
- **Header Sticky Dua Baris (Putih Bersih)**:
  - Baris 1 (`h-16`): Logo `Persulungan` (kiri, desktop) / tombol menu drawer (mobile) + Logo `FIRST THINGS` (tengah) + `Masuk` / `Tersimpan` & `Tentang` (kanan). **Dilarang menaruh tautan `CMS Admin` di header/footer publik.**
  - Baris 2 (`h-11`, desktop): Navigasi utama horizontal rata tengah (`Beranda`, `Jelajahi`, `Koleksi`, `Promo`, `Usulkan`) dengan garis indikator aktif `h-0.5 bg-brand` di bawah tautan aktif.
- **Hero Beranda**: Banner merah penuh `rounded-3xl bg-brand` dengan konten terpusat (`max-w-2xl`), eyebrow teks polos (bukan pil), headline `text-3xl sm:text-5xl font-extrabold`, deskripsi singkat, dan satu CTA utama putih (`Jelajahi Kurasi`).
- **Grid Katalog**: `grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7`.
- **Seksi Kolaborasi**: Ditempatkan tepat di bagian paling bawah Beranda (di atas footer), bukan diduplikasi di `/about`.
- **Footer**: Latar `bg-canvas/70` dengan logo ganda, tagline *Hidupmu. Awalmu. Pilihanmu.*, tautan Instagram `@per.sulung.an`, website `persulungan.vercel.app`, dan tautan navigasi publik.

### CMS Admin (`src/components/admin/admin-shell.tsx`)
- **Wadah Utama**: `flex min-h-screen bg-canvas overflow-x-clip` (wajib `overflow-x-clip`, bukan `overflow-x-hidden`, agar sidebar `sticky top-0 h-dvh` tidak terpotong saat scroll).
- **Lebar Konten**: `max-w-[1200px]` dengan spacing vertikal konsisten `space-y-6`.
- **Sidebar Desktop (`w-64`)**: Menu inti singkat 1-banding-1 dengan judul halaman (`Dashboard`, `Listing`, `Koleksi`, `Kategori`, `Kiriman`, `Analitik`).
- **Header Standar (`AdminPageHeader`)**: Setiap halaman CMS wajib memakai `src/components/admin/admin-page-header.tsx` (`text-2xl font-extrabold`, meta singkat opsional, `border-b border-line pb-5`, tombol aksi `h-10 rounded-xl`).
- **Responsivitas Mobile CMS**: Daftar listing dan laporan analitik memakai tampilan kartu khusus mobile (`md:hidden`) dan tabel penuh di tablet/desktop (`hidden md:block`).

---

## 5. Spesifikasi Komponen Utama

- **Kartu Etalase (`src/components/listing-card.tsx`)**:
  - Rasio foto `aspect-[4/5] rounded-2xl bg-canvas ring-1 ring-inset ring-black/5` menggunakan `SafeImage` (fallback otomatis jika URL eksternal gagal).
  - Sudut kiri atas: badge `Promo` (`bg-brand text-white`) atau `Sulung Picks` (`bg-surface/95 text-brand backdrop-blur-xs`).
  - Sudut kanan atas: tombol `SaveButton` (ikon bookmark bulat).
  - Teks rata kiri (*left-aligned*):
    1. Baris meta (`text-[11px] font-medium text-muted`): Kategori di kiri, Tipe item di kanan.
    2. Judul (`text-sm font-semibold leading-snug text-ink line-clamp-2 min-h-[2.5rem]`).
    3. Harga (`text-[15px] font-bold tracking-tight tabular-nums text-ink`) menggunakan formatter `formatPriceLabel()` (`Rp 289.000`, rentang `Rp 30.000 - 65.000`). **Warna harga wajib konsisten `text-ink` untuk semua item.**
- **FilterBar (`src/components/filter-bar.tsx`)**:
  - Satu search bar utama di tengah halaman (jangan duplikasi ikon search di header).
  - Semua `<select>` memakai `appearance-none` dengan ikon `ChevronDown` agar seragam di Safari iOS dan desktop.
  - Tidak menampilkan daftar `#hashtag`.
- **Drawer Mobile (Publik & CMS)**:
  - Overlay fade `transition-opacity duration-300 ease-out`.
  - Panel slide dari kiri `transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`.
  - Mengunci scroll `document.body` saat terbuka dan menutup dengan tombol `Escape`.

---

## 6. Radius, Border & Elevation

- **Radius**:
  - Hero / panel besar / koleksi: `rounded-3xl`
  - Kartu standar / tabel / section: `rounded-2xl`
  - Tombol, input, select, dropdown: `rounded-xl`
  - Badge status / label kecil: `rounded-full` atau `rounded-lg`
- **Border & Shadow**: Utamakan `1px` border `border-line` dibanding bayangan tebal; shadow hanya dipakai ringan (`shadow-xs`/`shadow-sm`) pada state hover atau drawer.
- **Focus State**: `:focus-visible` memakai outline `2px solid var(--color-brand)` dengan `outline-offset: 2px`.

---

## 7. Larangan Desain (Anti-Patterns)

- Dilarang membuat **dot pill** (badge titik berkedip dekoratif tanpa makna data).
- Dilarang membuat **sparkle / AI pill badge** di atas hero atau judul seksi.
- Dilarang menampilkan **hashtag (`#...`)** di halaman publik.
- Dilarang menulis **penjelasan teknis/internal** (seperti catatan cookie, rate-limit, atau label *Phase 1/2/3*) di UI pengguna maupun halaman login CMS.
- Dilarang menempatkan **tautan login CMS Admin** di header atau footer publik.
- Dilarang menggunakan **warna harga berbeda-beda** antar item promo dan reguler.
