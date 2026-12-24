import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Menjalankan seed Phase 2 & 3 (8 Kategori, Deals, Koleksi, Kiriman)...");

  // 1. Aktifkan semua 8 kategori
  const allCategorySlugs = [
    "style",
    "beauty-care",
    "food-finds",
    "wellbeing",
    "career-money",
    "places-experiences",
    "home-living",
    "learn-grow",
  ];

  await prisma.category.updateMany({
    where: { slug: { in: allCategorySlugs } },
    data: { isActive: true },
  });

  const categories = await prisma.category.findMany();
  const catMap = new Map(categories.map((c) => [c.slug, c.id]));

  // 2. Tambah 12 listing baru untuk 4 kategori Phase 2
  const newListings = [
    // CAREER & MONEY
    {
      slug: "template-budget-bulanan-sulung",
      title: "Template Budget Bulanan & Dana Darurat",
      excerpt: "Spreadsheet rapi untuk memisahkan pos pribadi, keluarga, dan tabungan tanpa pusing.",
      description:
        "Dirancang khusus untuk kebutuhan finansial anak sulung yang sering membantu keluarga sekaligus membangun tabungan pribadi. Dilengkapi ringkasan arus kas otomatis dan target dana darurat.",
      imageUrl: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=80",
      type: "CONTENT",
      status: "PUBLISHED",
      isFeatured: true,
      isDeal: true,
      dealLabel: "Diskon 30%",
      priceLabel: "Rp49.000",
      destinationUrl: "https://example.com/career/template-budget-sulung",
      categorySlug: "career-money",
    },
    {
      slug: "stand-laptop-aluminium-lipat",
      title: "Stand Laptop Aluminium Lipat Ergonomis",
      excerpt: "Menjaga posisi layar sejajar mata agar leher tidak cepat pegal saat kerja lama.",
      description:
        "Ringan, kokoh, dan bisa dilipat masuk ke dalam pouch laptop. Tersedia 6 tingkat kemiringan yang nyaman untuk kerja di rumah maupun kafe.",
      imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: false,
      isDeal: true,
      dealLabel: "Hemat Rp35rb",
      priceLabel: "Rp115.000",
      destinationUrl: "https://example.com/career/stand-laptop-lipat",
      categorySlug: "career-money",
    },
    {
      slug: "buku-keuangan-santai-gaji-pertama",
      title: "Buku Panduan Atur Gaji Tanpa Stres",
      excerpt: "Bacaan praktis mengatur pemasukan, investasi pemula, dan batas sehat bantu keluarga.",
      description:
        "Ditulis dengan bahasa sehari-hari yang mudah dipahami tanpa istilah rumit. Cocok dibaca di akhir pekan untuk merapikan rencana keuangan tahun ini.",
      imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80",
      type: "CONTENT",
      status: "PUBLISHED",
      isFeatured: false,
      isDeal: false,
      dealLabel: null,
      priceLabel: "Rp89.000",
      destinationUrl: "https://example.com/career/buku-atur-gaji",
      categorySlug: "career-money",
    },

    // PLACES & EXPERIENCES
    {
      slug: "workshop-keramik-akhir-pekan-kemang",
      title: "Workshop Keramik Hand-Building Pemula",
      excerpt: "Sesi 2,5 jam membuat cangkir keramik sendiri yang menenangkan pikiran.",
      description:
        "Aktivitas akhir pekan tanpa layar yang cocok dilakukan sendiri maupun bersama teman dekat. Semua bahan tanah liat, pembakaran, dan glasir sudah termasuk.",
      imageUrl: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80",
      type: "EXPERIENCE",
      status: "PUBLISHED",
      isFeatured: true,
      isDeal: true,
      dealLabel: "Promo Akhir Pekan",
      priceLabel: "Rp275.000",
      destinationUrl: "https://example.com/places/workshop-keramik",
      categorySlug: "places-experiences",
    },
    {
      slug: "perpustakaan-ruang-baca-taman-ismail",
      title: "Ruang Baca Tenang & Kafe Buku Pusat Kota",
      excerpt: "Tempat duduk nyaman, pencahayaan hangat, dan koleksi buku desain hingga fiksi.",
      description:
        "Pilihan tempat untuk menyendiri dengan tenang di hari Sabtu pagi. Tersedia area kerja sunyi dan rak buku kurasi lokal.",
      imageUrl: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1000&q=80",
      type: "PLACE",
      status: "PUBLISHED",
      isFeatured: false,
      isDeal: false,
      dealLabel: null,
      priceLabel: "Gratis Masuk",
      destinationUrl: "https://example.com/places/ruang-baca-tenang",
      categorySlug: "places-experiences",
    },
    {
      slug: "staycation-kabin-kayu-lembang",
      title: "Kabin Kayu Tenang Pemandangan Pinus",
      excerpt: "Pelarian singkat 2 hari 1 malam jauh dari bising kota dengan udara sejuk pagi.",
      description:
        "Kabin minimalis berkapasitas 2 orang lengkap dengan balkon menghadap hutan pinus, seduh kopi manual, dan pemanas air.",
      imageUrl: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1000&q=80",
      type: "PLACE",
      status: "PUBLISHED",
      isFeatured: false,
      isDeal: true,
      dealLabel: "Weekday 20% Off",
      priceLabel: "Rp650.000 / malam",
      destinationUrl: "https://example.com/places/kabin-pinus",
      categorySlug: "places-experiences",
    },

    // HOME & LIVING
    {
      slug: "lampu-meja-hangat-dimmer-kayu",
      title: "Lampu Meja Cahaya Hangat dengan Dimmer",
      excerpt: "Cahaya kuning lembut yang bikin kamar langsung terasa nyaman saat malam.",
      description:
        "Lampu tidur dan baca minimalis dengan pengatur kecerahan putar. Kaki kayu solid dan kap kain linen memberi nuansa hangat di sudut ruangan.",
      imageUrl: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: true,
      isDeal: false,
      dealLabel: null,
      priceLabel: "Rp189.000",
      destinationUrl: "https://example.com/home/lampu-meja-hangat",
      categorySlug: "home-living",
    },
    {
      slug: "organizer-meja-kayu-modular",
      title: "Organizer Meja Kerja Kayu Modular",
      excerpt: "Merapikan kabel, pulpen, dan catatan harian supaya meja kerja selalu lega.",
      description:
        "Terdiri dari 3 kompartemen lepas-pasang berbahan kayu sungkai ringan. Membantu menjaga fokus karena meja bebas barang berserakan.",
      imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: false,
      isDeal: true,
      dealLabel: "Flash Deal",
      priceLabel: "Rp135.000",
      destinationUrl: "https://example.com/home/organizer-meja-kayu",
      categorySlug: "home-living",
    },
    {
      slug: "seprai-katun-organik-warna-gading",
      title: "Seprai Katun Organik 300TC Warna Gading",
      excerpt: "Bahan adem, lembut di kulit, dan tidak berbulu meski sering dicuci.",
      description:
        "Tidur berkualitas dimulai dari seprai yang nyaman. Katun organik breathable ini cocok untuk iklim tropis Indonesia.",
      imageUrl: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: false,
      isDeal: false,
      dealLabel: null,
      priceLabel: "Rp325.000",
      destinationUrl: "https://example.com/home/seprai-katun-organik",
      categorySlug: "home-living",
    },

    // LEARN & GROW (Read & Reflect)
    {
      slug: "buku-seni-mengenal-batas-diri",
      title: "Buku Seni Mengenal Batas Diri",
      excerpt: "Bacaan reflektif tentang berkata cukup tanpa kehilangan rasa peduli.",
      description:
        "Salah satu buku paling banyak direkomendasikan di komunitas Persulungan. Bahasannya hangat, realistis, dan dekat dengan keseharian anak sulung.",
      imageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=80",
      type: "CONTENT",
      status: "PUBLISHED",
      isFeatured: true,
      isDeal: false,
      dealLabel: null,
      priceLabel: "Rp99.000",
      destinationUrl: "https://example.com/learn/buku-batas-diri",
      categorySlug: "learn-grow",
    },
    {
      slug: "kelas-online-menulis-reflektif",
      title: "Kelas Singkat Menulis Reflektif & Jurnal",
      excerpt: "4 modul video santai untuk mulai menuangkan isi kepala dengan terstruktur.",
      description:
        "Bisa ditonton kapan saja sesuai ritmemu. Dilengkapi 30 halaman latihan menulis yang bisa dicetak atau diisi di tablet.",
      imageUrl: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80",
      type: "SERVICE",
      status: "PUBLISHED",
      isFeatured: false,
      isDeal: true,
      dealLabel: "Early Bird",
      priceLabel: "Rp149.000",
      destinationUrl: "https://example.com/learn/kelas-menulis-reflektif",
      categorySlug: "learn-grow",
    },
    {
      slug: "kit-cat-air-pemula-saku",
      title: "Kit Cat Air Saku 12 Warna & Kuas Air",
      excerpt: "Hobi kreatif ringan yang bisa dibawa ke kafe atau taman akhir pekan.",
      description:
        "Paket lengkap cat air pigmen lembut, kuas isi air, dan buku sketsa tebal 300gsm untuk melatih ketenangan tanpa target hasil sempurna.",
      imageUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: false,
      isDeal: false,
      dealLabel: null,
      priceLabel: "Rp125.000",
      destinationUrl: "https://example.com/learn/kit-cat-air-saku",
      categorySlug: "learn-grow",
    },
  ];

  const thirtyDaysAhead = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  for (let i = 0; i < newListings.length; i++) {
    const item = newListings[i];
    const categoryId = catMap.get(item.categorySlug);
    if (!categoryId) continue;

    await prisma.listing.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        excerpt: item.excerpt,
        description: item.description,
        imageUrl: item.imageUrl,
        type: item.type,
        status: item.status,
        isFeatured: item.isFeatured,
        isDeal: item.isDeal,
        dealLabel: item.dealLabel,
        dealExpiry: item.isDeal ? thirtyDaysAhead : null,
        priceLabel: item.priceLabel,
        destinationUrl: item.destinationUrl,
        categoryId,
      },
      create: {
        slug: item.slug,
        title: item.title,
        excerpt: item.excerpt,
        description: item.description,
        imageUrl: item.imageUrl,
        type: item.type,
        status: item.status,
        isFeatured: item.isFeatured,
        isDeal: item.isDeal,
        dealLabel: item.dealLabel,
        dealExpiry: item.isDeal ? thirtyDaysAhead : null,
        priceLabel: item.priceLabel,
        destinationUrl: item.destinationUrl,
        destinationType: "AFFILIATE",
        categoryId,
        publishedAt: new Date(Date.now() - (i + 1) * 18 * 60 * 60 * 1000),
      },
    });
  }

  // Tandai 2 item Phase 1 juga punya deal promo
  await prisma.listing.updateMany({
    where: { slug: { in: ["kemeja-linen-rileks-kala", "sunscreen-gel-ringan-ruang-kulit"] } },
    data: {
      isDeal: true,
      dealLabel: "Promo Spesial",
      dealExpiry: thirtyDaysAhead,
    },
  });

  // 3. Buat 4 Koleksi Kurasi (Curated)
  const allListings = await prisma.listing.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true, slug: true },
  });
  const slugToId = new Map(allListings.map((l) => [l.slug, l.id]));

  const collectionsData = [
    {
      slug: "sulung-picks-bulan-ini",
      title: "Sulung Picks Bulan Ini",
      description: "Pilihan produk, bacaan, dan aktivitas favorit tim Persulungan bulan ini.",
      coverImage: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80",
      isFeatured: true,
      itemSlugs: [
        "kemeja-linen-rileks-kala",
        "sunscreen-gel-ringan-ruang-kulit",
        "biji-kopi-house-blend-teduh",
        "jurnal-refleksi-90-hari-untuk-diri",
        "buku-seni-mengenal-batas-diri",
      ],
    },
    {
      slug: "weekend-reset-tanpa-rasa-bersalah",
      title: "Weekend Reset Tanpa Rasa Bersalah",
      description: "Ide kegiatan santai, wewangian, dan tempat tenang untuk mengisi ulang energi.",
      coverImage: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80",
      isFeatured: true,
      itemSlugs: [
        "workshop-keramik-akhir-pekan-kemang",
        "staycation-kabin-kayu-lembang",
        "lilin-aromaterapi-kayu-cedar",
        "kelas-pilates-stretching-pemula",
      ],
    },
    {
      slug: "meja-kerja-dan-kamar-nyaman",
      title: "Meja Kerja & Kamar Lebih Nyaman",
      description: "Perintilan sederhana yang bikin ruang kerja dan istirahat terasa lebih rapi.",
      coverImage: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80",
      isFeatured: true,
      itemSlugs: [
        "stand-laptop-aluminium-lipat",
        "lampu-meja-hangat-dimmer-kayu",
        "organizer-meja-kayu-modular",
        "seprai-katun-organik-warna-gading",
      ],
    },
    {
      slug: "bacaan-dan-hobi-baru",
      title: "Bacaan & Hobi Baru",
      description: "Buku, kelas singkat, dan hobi kreatif untuk melatih diri di luar rutinitas kerja.",
      coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=80",
      isFeatured: false,
      itemSlugs: [
        "buku-seni-mengenal-batas-diri",
        "buku-keuangan-santai-gaji-pertama",
        "kelas-online-menulis-reflektif",
        "kit-cat-air-pemula-saku",
      ],
    },
  ];

  for (const col of collectionsData) {
    const record = await prisma.collection.upsert({
      where: { slug: col.slug },
      update: {
        title: col.title,
        description: col.description,
        coverImage: col.coverImage,
        isFeatured: col.isFeatured,
        status: "PUBLISHED",
      },
      create: {
        slug: col.slug,
        title: col.title,
        description: col.description,
        coverImage: col.coverImage,
        isFeatured: col.isFeatured,
        status: "PUBLISHED",
      },
    });

    await prisma.collectionListing.deleteMany({
      where: { collectionId: record.id },
    });

    for (let i = 0; i < col.itemSlugs.length; i++) {
      const lid = slugToId.get(col.itemSlugs[i]);
      if (lid) {
        await prisma.collectionListing.create({
          data: { collectionId: record.id, listingId: lid, sortOrder: i },
        });
      }
    }
  }

  // 4. Contoh 2 kiriman rekomendasi komunitas (PENDING untuk moderasi CMS)
  const existingSubmissions = await prisma.submission.count();
  if (existingSubmissions === 0) {
    const styleId = catMap.get("style");
    const foodId = catMap.get("food-finds");
    if (styleId && foodId) {
      await prisma.submission.createMany({
        data: [
          {
            title: "Cardigan Rajut Tipis Warna Oat",
            description: "Nyaman dipakai di ruang ber-AC kantor, tidak gerah saat jalan siang, dan warnanya gampang dipadukan.",
            destinationUrl: "https://shopee.co.id/example-cardigan-oat",
            imageUrl: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80",
            priceLabel: "Rp169.000",
            type: "PRODUCT",
            categoryId: styleId,
            submitterName: "Nadia Putri",
            submitterContact: "@nadiaputri",
            status: "PENDING",
          },
          {
            title: "Matcha Latte Bubuk Ceremonial Lokal",
            description: "Rasanya umami tidak terlalu pahit, enak diseduh pakai susu oat dingin pagi-pagi.",
            destinationUrl: "https://shopee.co.id/example-matcha-lokal",
            imageUrl: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1000&q=80",
            priceLabel: "Rp95.000",
            type: "PRODUCT",
            categoryId: foodId,
            submitterName: "Raka Pratama",
            submitterContact: "raka@example.com",
            status: "PENDING",
          },
        ],
      });
    }
  }

  console.log("Seed Phase 2 & 3 selesai!");
}

main()
  .catch((e) => {
    console.error("Gagal seed Phase 2 & 3:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
