import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database FIRST THINGS. by Persulungan...");

  // 1. Kategori (4 aktif Phase 1 + 4 nonaktif siap Phase 2)
  const categoriesData = [
    {
      slug: "style",
      name: "Style",
      sidebarLabel: "Comfort Fits",
      description:
        "Pakaian harian, sepatu nyaman, tas kerja, dan aksesori yang bikin kamu tampil rapi tanpa ribet.",
      accentColor: "#D84040",
      sortOrder: 1,
      isActive: true,
    },
    {
      slug: "beauty-care",
      name: "Beauty & Care",
      sidebarLabel: "Beauty & Care",
      description:
        "Skincare esensial, parfum menenangkan, dan perawatan diri yang ringan untuk rutinitas sulung.",
      accentColor: "#B83B4A",
      sortOrder: 2,
      isActive: true,
    },
    {
      slug: "food-finds",
      name: "Food & Finds",
      sidebarLabel: "Comfort Bites",
      description:
        "Kopi nikmat, camilan rumahan, minuman segar, dan temuan kuliner lokal untuk menemani harimu.",
      accentColor: "#C85A32",
      sortOrder: 3,
      isActive: true,
    },
    {
      slug: "wellbeing",
      name: "Wellbeing",
      sidebarLabel: "Recharge & Heal",
      description:
        "Kebiasaan sehat, perlengkapan olahraga ringan, journaling, dan ruang rehat untuk menjaga energi.",
      accentColor: "#4D6B5A",
      sortOrder: 4,
      isActive: true,
    },
    // Phase 2, disiapkan namun nonaktif terlebih dahulu
    {
      slug: "career-money",
      name: "Career & Money",
      sidebarLabel: "Career & Money",
      description: "Alat produktivitas, literasi finansial, dan sumber daya karier.",
      accentColor: "#3D4F6B",
      sortOrder: 5,
      isActive: false,
    },
    {
      slug: "places-experiences",
      name: "Places & Experiences",
      sidebarLabel: "Places & Experiences",
      description: "Kafe tenang, workshop akhir pekan, perjalanan singkat, dan aktivitas seru.",
      accentColor: "#8E4B3B",
      sortOrder: 6,
      isActive: false,
    },
    {
      slug: "home-living",
      name: "Home & Living",
      sidebarLabel: "Home & Living",
      description: "Dekorasi hangat, kebutuhan rumah rapi, dan solusi organisasi ruang.",
      accentColor: "#6B5B4B",
      sortOrder: 7,
      isActive: false,
    },
    {
      slug: "learn-grow",
      name: "Learn & Grow",
      sidebarLabel: "Read & Reflect",
      description: "Buku pilihan, kelas singkat, keterampilan baru, dan hobi kreatif.",
      accentColor: "#6E4A5C",
      sortOrder: 8,
      isActive: false,
    },
  ];

  const categories = new Map<string, string>();
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories.set(cat.slug, record.id);
  }

  // 2. Brands / Providers
  const brandsData = [
    {
      slug: "kala-studio",
      name: "Kala Studio",
      description: "Label fesyen lokal dengan potongan rileks dan bahan katun bernapas.",
      websiteUrl: "https://example.com/kala-studio",
      instagramUrl: "https://instagram.com/persulungan",
    },
    {
      slug: "ruang-kulit",
      name: "Ruang Kulit",
      description: "Perawatan kulit harian lembut tanpa pewangi berlebih.",
      websiteUrl: "https://example.com/ruang-kulit",
      instagramUrl: "https://instagram.com/persulungan",
    },
    {
      slug: "roastery-teduh",
      name: "Roastery Teduh",
      description: "Kopi lokal sangrai segar untuk pagi yang lebih pelan.",
      websiteUrl: "https://example.com/roastery-teduh",
      instagramUrl: "https://instagram.com/persulungan",
    },
    {
      slug: "napas-baik",
      name: "Napas Baik",
      description: "Produk aromaterapi, jurnal, dan kelas relaksasi perkotaan.",
      websiteUrl: "https://example.com/napas-baik",
      instagramUrl: "https://instagram.com/persulungan",
    },
    {
      slug: "sederhana-goods",
      name: "Sederhana Goods",
      description: "Tas kanvas, dompet, dan aksesori harian minimalis.",
      websiteUrl: "https://example.com/sederhana-goods",
      instagramUrl: "https://instagram.com/persulungan",
    },
    {
      slug: "dapur-ibu-rini",
      name: "Dapur Rini",
      description: "Camilan rumahan artisan dan selai kecil buatan Jakarta Selatan.",
      websiteUrl: "https://example.com/dapur-rini",
      instagramUrl: "https://instagram.com/persulungan",
    },
    {
      slug: "sentuh-wangi",
      name: "Sentuh Wangi",
      description: "Parfum lokal beraroma bersih untuk aktivitas seharian.",
      websiteUrl: "https://example.com/sentuh-wangi",
      instagramUrl: "https://instagram.com/persulungan",
    },
    {
      slug: "jeda-pilates",
      name: "Jeda Pilates Studio",
      description: "Studio gerakan lembut dan stretching khusus pemula di Bandung & Jakarta.",
      websiteUrl: "https://example.com/jeda-pilates",
      instagramUrl: "https://instagram.com/persulungan",
    },
  ];

  const brands = new Map<string, string>();
  for (const b of brandsData) {
    const record = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: b,
      create: b,
    });
    brands.set(b.slug, record.id);
  }

  // 3. Tags
  const tagsData = [
    { slug: "sulung-picks", name: "Sulung Picks" },
    { slug: "lokal", name: "Brand Lokal" },
    { slug: "ramah-kantong", name: "Ramah Kantong" },
    { slug: "nyaman-seharian", name: "Nyaman Seharian" },
    { slug: "self-care", name: "Self-Care" },
    { slug: "weekend-reset", name: "Weekend Reset" },
    { slug: "read-reflect", name: "Read & Reflect" },
    { slug: "hadiah-sulung", name: "Hadiah untuk Diri" },
    { slug: "minimalis", name: "Minimalis" },
    { slug: "kantor-rapi", name: "Kantor Rapi" },
    { slug: "wangi-bersih", name: "Wangi Bersih" },
    { slug: "kopi-santai", name: "Kopi Santai" },
  ];

  const tags = new Map<string, string>();
  for (const t of tagsData) {
    const record = await prisma.tag.upsert({
      where: { slug: t.slug },
      update: t,
      create: t,
    });
    tags.set(t.slug, record.id);
  }

  // 4. Listings (16 item beragam lintas tipe)
  const listingsData = [
    // STYLE (Comfort Fits)
    {
      slug: "kemeja-linen-rileks-kala",
      title: "Kemeja Linen Rileks, Warna Batu",
      excerpt: "Kemeja linen ringan yang tetap rapi untuk rapat pagi hingga ngopi sore tanpa terasa gerah.",
      description:
        "Kadang anak sulung ingin tampil rapi tanpa harus terasa kaku sepanjang hari. Kemeja linen potongan longgar dari Kala Studio ini memakai campuran katun-linen breathable yang cepat menyerap keringat.\n\nCocok dipadukan dengan celana bahan maupun denim favoritmu. Tersedia dalam ukuran S hingga XL dengan kancing matte senada.",
      imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: true,
      priceLabel: "Rp289.000",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/kemeja-linen-kala",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-style-01",
      categorySlug: "style",
      brandSlug: "kala-studio",
      tagSlugs: ["sulung-picks", "lokal", "nyaman-seharian", "kantor-rapi"],
    },
    {
      slug: "tote-bag-kanvas-laptop-sederhana",
      title: "Tote Bag Kanvas Anti-Air 14 Inci",
      excerpt: "Muat laptop, botol minum, dan catatan harian dalam satu tas ringan berjahitan kuat.",
      description:
        "Dirancang untuk mobilitas harian yang padat tanpa membuat bahu pegal. Kompartemen dalam berlapis busa tipis melindungi laptop hingga 14 inci, sementara saku luar memudahkan akses kartu dan kunci.\n\nBahannya mudah dibersihkan dengan lap basah sehingga aman dipakai di musim hujan.",
      imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: false,
      priceLabel: "Rp219.000",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/tote-bag-sederhana",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-style-02",
      categorySlug: "style",
      brandSlug: "sederhana-goods",
      tagSlugs: ["lokal", "minimalis", "kantor-rapi"],
    },
    {
      slug: "sepatu-loafers-empuk-harian",
      title: "Loafers Kulit Sintetis Sol Empuk",
      excerpt: "Sol dalam memory foam yang nyaman dipakai jalan kaki dari stasiun ke kantor.",
      description:
        "Sepatu rapi tidak harus menyiksa kaki. Model loafers klasik ini hadir dengan bantalan tumit anti-lecet dan sol karet fleksibel yang tidak licin di lantai kantor.\n\nPilihan warna hitam dan cokelat tua membuatnya gampang dicocokkan dengan isi lemari kapsulmu.",
      imageUrl: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: true,
      priceLabel: "Rp349.000",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/loafers-empuk",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-style-03",
      categorySlug: "style",
      brandSlug: "kala-studio",
      tagSlugs: ["sulung-picks", "nyaman-seharian", "minimalis"],
    },
    {
      slug: "panduan-capsule-wardrobe-mingguan",
      title: "Panduan Lemari Kapsul: 10 Item untuk 2 Minggu",
      excerpt: "Catatan ringan merapikan pilihan pakaian supaya pagi tidak lagi habis memilih baju.",
      description:
        "Sebagai seseorang yang sering memikirkan banyak keputusan sejak pagi, menyederhanakan pilihan outfit bisa menghemat banyak energi mental.\n\nDalam panduan ini, kami merangkum kombinasi 3 atasan netral, 2 bawahan nyaman, 1 outerwear, dan 2 pasang sepatu yang saling cocok untuk berbagai suasana.",
      imageUrl: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80",
      type: "CONTENT",
      status: "PUBLISHED",
      isFeatured: false,
      priceLabel: "Gratis Dibaca",
      locationLabel: null,
      destinationUrl: "https://example.com/editorial/capsule-wardrobe",
      destinationType: "WEBSITE",
      affiliateTag: null,
      categorySlug: "style",
      brandSlug: "kala-studio",
      tagSlugs: ["read-reflect", "minimalis", "kantor-rapi"],
    },

    // BEAUTY & CARE
    {
      slug: "sunscreen-gel-ringan-ruang-kulit",
      title: "Sunscreen Gel SPF 50 PA++++ Tanpa Whitecast",
      excerpt: "Tekstur cepat meresap, tidak lengket di kulit berminyak, dan aman di bawah makeup.",
      description:
        "Langkah perawatan kulit paling konsisten biasanya adalah yang paling nyaman dipakai. Sunscreen gel dari Ruang Kulit terasa sejuk saat diaplikasikan ulang dan tidak meninggalkan kesan abu-abu di kulit sawo matang.\n\nDiformulasikan tanpa alkohol dan parfum menyengat sehingga ramah untuk kulit sensitif.",
      imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: true,
      priceLabel: "Rp98.000",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/sunscreen-ruang-kulit",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-beauty-01",
      categorySlug: "beauty-care",
      brandSlug: "ruang-kulit",
      tagSlugs: ["sulung-picks", "ramah-kantong", "self-care", "lokal"],
    },
    {
      slug: "edp-wangi-linen-dan-teh-putih",
      title: "Eau de Parfum, Linen & White Tea (30ml)",
      excerpt: "Aroma bersih seperti seprai baru dijemur pagi hari; lembut dan tidak menusuk.",
      description:
        "Cocok untuk kamu yang ingin tetap wangi segar tanpa aroma yang terlalu mendominasi ruangan. Perpaduan note white tea, sedikit bergamot, dan musk lembut bertahan 5-6 jam di kulit.\n\nUkuran 30ml pas diselipkan di pouch harian.",
      imageUrl: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: true,
      priceLabel: "Rp175.000",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/edp-linen-white-tea",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-beauty-02",
      categorySlug: "beauty-care",
      brandSlug: "sentuh-wangi",
      tagSlugs: ["sulung-picks", "wangi-bersih", "hadiah-sulung", "lokal"],
    },
    {
      slug: "pembersih-wajah-lembut-ph-seimbang",
      title: "Gentle Gel Cleanser pH 5.5",
      excerpt: "Membersihkan sisa debu dan sunscreen tanpa sensasi kulit ketarik setelah dibilas.",
      description:
        "Setelah seharian beraktivitas, mencuci muka seharusnya terasa menenangkan. Pembersih berbahan lembut ini menjaga skin barrier tetap lembap sekaligus membersihkan minyak berlebih.",
      imageUrl: "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: false,
      priceLabel: "Rp79.000",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/gentle-cleanser",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-beauty-03",
      categorySlug: "beauty-care",
      brandSlug: "ruang-kulit",
      tagSlugs: ["ramah-kantong", "self-care"],
    },
    {
      slug: "perawatan-rambut-kulit-kepala-spa",
      title: "Head Spa & Relaksasi Kulit Kepala (60 Menit)",
      excerpt: "Sesi pijat lembut dan uap herbal untuk melepas penat bahu dan kepala.",
      description:
        "Bukan sekadar cuci rambut, layanan head spa ini menggabungkan pembersihan mendalam kulit kepala, pijat titik leher, dan aromaterapi hangat selama satu jam penuh.\n\nCocok sebagai hadiah akhir bulan untuk diri sendiri setelah melewati minggu yang padat.",
      imageUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=80",
      type: "SERVICE",
      status: "PUBLISHED",
      isFeatured: false,
      priceLabel: "Rp220.000",
      locationLabel: "Jakarta Selatan",
      destinationUrl: "https://example.com/booking/head-spa-relaksasi",
      destinationType: "BOOKING",
      affiliateTag: "ft-beauty-04",
      categorySlug: "beauty-care",
      brandSlug: "napas-baik",
      tagSlugs: ["self-care", "weekend-reset", "hadiah-sulung"],
    },

    // FOOD & FINDS (Comfort Bites)
    {
      slug: "biji-kopi-house-blend-teduh",
      title: "Biji Kopi House Blend, Cokelat & Karamel",
      excerpt: "Sangrai medium yang ramah di lambung, enak diseduh tubruk maupun es kopi susu.",
      description:
        "Campuran 70% Arabika Jawa Barat dan 30% Robusta Temanggung menghasilkan rasa manis cokelat yang seimbang dengan keasaman rendah.\n\nTersedia pilihan biji utuh maupun giling halus sesuai alat seduh di rumah.",
      imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: true,
      priceLabel: "Rp85.000 / 250g",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/kopi-teduh-blend",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-food-01",
      categorySlug: "food-finds",
      brandSlug: "roastery-teduh",
      tagSlugs: ["sulung-picks", "kopi-santai", "lokal", "ramah-kantong"],
    },
    {
      slug: "kedai-kopi-sudut-teduh-cipete",
      title: "Kedai Kopi Sudut Teduh, Cipete",
      excerpt: "Sudut kafe tenang dengan banyak stopkontak, cahaya matahari pagi, dan matcha hangat.",
      description:
        "Kalau kamu butuh tempat kerja fokus atau sekadar membaca buku sendirian di akhir pekan, Sudut Teduh menawarkan suasana yang tidak bising dengan playlist akustik pelan.\n\nMenu andalan: Es Kopi Teduh Aren dan Banana Bread hangat.",
      imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=80",
      type: "PLACE",
      status: "PUBLISHED",
      isFeatured: false,
      priceLabel: "Rp30.000 - Rp65.000",
      locationLabel: "Cipete, Jakarta Selatan",
      destinationUrl: "https://example.com/places/sudut-teduh-cipete",
      destinationType: "WEBSITE",
      affiliateTag: null,
      categorySlug: "food-finds",
      brandSlug: "roastery-teduh",
      tagSlugs: ["kopi-santai", "weekend-reset"],
    },
    {
      slug: "granola-panggang-madu-kayu-manis",
      title: "Granola Panggang Madu & Kayu Manis",
      excerpt: "Camilan renyah rendah gula untuk sarapan kilat atau teman lembur sore.",
      description:
        "Dibuat dalam batch kecil dari rolled oats utuh, kacang almond panggang, biji labu, dan madu hutan lokal. Enak dimakan langsung atau ditabur di atas yogurt dingin.",
      imageUrl: "https://images.unsplash.com/photo-1517093728432-a0440f8d45af?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: false,
      priceLabel: "Rp68.000",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/granola-dapur-rini",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-food-02",
      categorySlug: "food-finds",
      brandSlug: "dapur-ibu-rini",
      tagSlugs: ["lokal", "ramah-kantong", "nyaman-seharian"],
    },
    {
      slug: "workshop-seduh-kopi-rumahan",
      title: "Kelas Santai Seduh Kopi V60 di Rumah",
      excerpt: "Pengalaman 2 jam belajar rasio, suhu air, dan menikmati 3 origin kopi lokal.",
      description:
        "Cocok untuk pemula yang ingin membuat kopi enak sendiri setiap pagi. Semua alat sudah disediakan dan peserta membawa pulang 100g biji kopi pilihan.",
      imageUrl: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=80",
      type: "EXPERIENCE",
      status: "PUBLISHED",
      isFeatured: false,
      priceLabel: "Rp195.000 / sesi",
      locationLabel: "Bandung & Jakarta",
      destinationUrl: "https://example.com/booking/workshop-v60",
      destinationType: "BOOKING",
      affiliateTag: "ft-food-03",
      categorySlug: "food-finds",
      brandSlug: "roastery-teduh",
      tagSlugs: ["weekend-reset", "kopi-santai", "hadiah-sulung"],
    },

    // WELLBEING (Recharge & Heal)
    {
      slug: "jurnal-refleksi-90-hari-untuk-diri",
      title: "Jurnal Refleksi 90 Hari, Ruang Untuk Diri",
      excerpt: "Halaman panduan terstruktur tanpa tuntutan berlebih untuk menata pikiran malam hari.",
      description:
        "Berisi pertanyaan refleksi ringan, pelacak energi harian, dan halaman kosong untuk menulis bebas. Kertas ivory 100gsm tidak tembus tinta sehingga nyaman dipakai dengan pulpen favoritmu.\n\nCocok sebagai teman sebelum tidur untuk meletakkan beban pikiran seharian.",
      imageUrl: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: true,
      priceLabel: "Rp129.000",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/jurnal-refleksi-90",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-well-01",
      categorySlug: "wellbeing",
      brandSlug: "napas-baik",
      tagSlugs: ["sulung-picks", "read-reflect", "self-care", "hadiah-sulung"],
    },
    {
      slug: "kelas-pilates-stretching-pemula",
      title: "Kelas Mat Pilates & Gentle Stretching",
      excerpt: "Sesi 50 menit kelompok kecil untuk merilekskan punggung kaku akibat duduk lama.",
      description:
        "Dipandu instruktur sabar yang ramah pemula. Fokus pada pernapasan teratur, postur bahu, dan penguatan inti ringan tanpa tekanan mengejar target ekstrem.",
      imageUrl: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1000&q=80",
      type: "EXPERIENCE",
      status: "PUBLISHED",
      isFeatured: false,
      priceLabel: "Rp160.000 / kelas",
      locationLabel: "Senopati, Jakarta",
      destinationUrl: "https://example.com/booking/jeda-pilates",
      destinationType: "BOOKING",
      affiliateTag: "ft-well-02",
      categorySlug: "wellbeing",
      brandSlug: "jeda-pilates",
      tagSlugs: ["weekend-reset", "self-care"],
    },
    {
      slug: "lilin-aromaterapi-kayu-cedar",
      title: "Lilin Aromaterapi Soy Wax, Cedar & Chamomile",
      excerpt: "Wangi hangat yang membantu mengubah suasana kamar menjadi lebih tenang saat malam.",
      description:
        "Menggunakan 100% soy wax dengan sumbu katun yang bersih tanpa asap hitam. Waktu bakar hingga 40 jam untuk menemani sesi membaca atau istirahat akhir pekan.",
      imageUrl: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=1000&q=80",
      type: "PRODUCT",
      status: "PUBLISHED",
      isFeatured: false,
      priceLabel: "Rp115.000",
      locationLabel: null,
      destinationUrl: "https://example.com/affiliate/lilin-cedar",
      destinationType: "AFFILIATE",
      affiliateTag: "ft-well-03",
      categorySlug: "wellbeing",
      brandSlug: "napas-baik",
      tagSlugs: ["self-care", "wangi-bersih", "hadiah-sulung", "lokal"],
    },
    {
      slug: "membaca-diri-sendiri-ritual-minggu-sore",
      title: "Ritual Minggu Sore: 5 Cara Reset Tanpa Rasa Bersalah",
      excerpt: "Refleksi singkat untuk anak sulung yang sering merasa harus selalu produktif.",
      description:
        "Istirahat bukan hadiah yang harus selalu ditebus dengan kelelahan. Artikel pendek ini membagikan 5 langkah sederhana untuk menyambut hari Senin dengan kepala lebih jernih.",
      imageUrl: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80",
      type: "CONTENT",
      status: "PUBLISHED",
      isFeatured: true,
      priceLabel: "Gratis Dibaca",
      locationLabel: null,
      destinationUrl: "https://example.com/editorial/ritual-minggu-sore",
      destinationType: "WEBSITE",
      affiliateTag: null,
      categorySlug: "wellbeing",
      brandSlug: "napas-baik",
      tagSlugs: ["sulung-picks", "read-reflect", "weekend-reset"],
    },
  ];

  const listingIds: string[] = [];
  for (let i = 0; i < listingsData.length; i++) {
    const item = listingsData[i];
    const categoryId = categories.get(item.categorySlug)!;
    const brandId = brands.get(item.brandSlug) ?? null;

    const record = await prisma.listing.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        excerpt: item.excerpt,
        description: item.description,
        imageUrl: item.imageUrl,
        type: item.type,
        status: item.status,
        isFeatured: item.isFeatured,
        priceLabel: item.priceLabel,
        locationLabel: item.locationLabel,
        destinationUrl: item.destinationUrl,
        destinationType: item.destinationType,
        affiliateTag: item.affiliateTag,
        categoryId,
        brandId,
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
        priceLabel: item.priceLabel,
        locationLabel: item.locationLabel,
        destinationUrl: item.destinationUrl,
        destinationType: item.destinationType,
        affiliateTag: item.affiliateTag,
        categoryId,
        brandId,
        publishedAt: new Date(Date.now() - i * 36 * 60 * 60 * 1000),
      },
    });

    listingIds.push(record.id);

    // Sync tags
    await prisma.listingTag.deleteMany({ where: { listingId: record.id } });
    for (const tagSlug of item.tagSlugs) {
      const tagId = tags.get(tagSlug);
      if (tagId) {
        await prisma.listingTag.create({
          data: { listingId: record.id, tagId },
        });
      }
    }
  }

  // 5. Koleksi awal (siap Phase 2)
  const starterCollection = await prisma.collection.upsert({
    where: { slug: "sulung-picks-bulan-ini" },
    update: {},
    create: {
      slug: "sulung-picks-bulan-ini",
      title: "Sulung Picks Bulan Ini",
      description: "Pilihan barang, bacaan, dan pengalaman paling menenangkan versi tim Persulungan.",
      isFeatured: true,
      status: "PUBLISHED",
    },
  });

  await prisma.collectionListing.deleteMany({
    where: { collectionId: starterCollection.id },
  });
  for (let i = 0; i < Math.min(5, listingIds.length); i++) {
    await prisma.collectionListing.create({
      data: {
        collectionId: starterCollection.id,
        listingId: listingIds[i],
        sortOrder: i,
      },
    });
  }

  // 6. Seed dummy AnalyticsEvent & SearchLog hanya jika masih kosong
  const existingEvents = await prisma.analyticsEvent.count();
  if (existingEvents === 0) {
    const sources = ["homepage", "discover", "category", "detail", "instagram"];
    const eventsToCreate: {
      listingId: string;
      eventType: string;
      source: string;
      campaign: string | null;
      createdAt: Date;
    }[] = [];

    for (let i = 0; i < listingIds.length; i++) {
      const lid = listingIds[i];
      const viewCount = 18 + ((i * 7) % 35);
      const clickCount = 3 + ((i * 3) % 12);

      for (let v = 0; v < viewCount; v++) {
        const daysAgo = (v + i) % 28;
        eventsToCreate.push({
          listingId: lid,
          eventType: "VIEW",
          source: sources[(v + i) % sources.length],
          campaign: daysAgo % 4 === 0 ? "sulung-launch" : null,
          createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
        });
      }

      for (let c = 0; c < clickCount; c++) {
        const daysAgo = (c * 2 + i) % 28;
        eventsToCreate.push({
          listingId: lid,
          eventType: "CLICK",
          source: c % 2 === 0 ? "detail" : "homepage",
          campaign: daysAgo % 3 === 0 ? "sulung-launch" : null,
          createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
        });
      }
    }

    await prisma.analyticsEvent.createMany({ data: eventsToCreate });
  }

  const existingSearches = await prisma.searchLog.count();
  if (existingSearches === 0) {
    const sampleSearches = [
      { query: "kemeja linen", resultsCount: 2 },
      { query: "sunscreen", resultsCount: 1 },
      { query: "kopi", resultsCount: 3 },
      { query: "jurnal", resultsCount: 1 },
      { query: "parfum", resultsCount: 1 },
      { query: "pilates", resultsCount: 1 },
      { query: "kopi", resultsCount: 3 },
      { query: "kemeja linen", resultsCount: 2 },
      { query: "self-care", resultsCount: 5 },
      { query: "loafers", resultsCount: 1 },
    ];
    await prisma.searchLog.createMany({ data: sampleSearches });
  }

  console.log("Seed selesai!");
}

main()
  .catch((e) => {
    console.error("Gagal menjalankan seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
