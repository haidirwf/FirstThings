import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const OUTFIT_PRODUCTS = [
  {
    slug: "kemeja-linen-rileks-putih-tulang",
    title: "Kemeja Linen Rileks Putih Tulang",
    excerpt: "Kemeja linen ringan potongan longgar yang rapi untuk kerja maupun santai sore.",
    description:
      "Terbuat dari campuran katun dan linen yang adem dipakai seharian. Potongan rileks memudahkan gerak dan mudah dipadukan dengan celana bahan maupun denim favorit.",
    imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 249.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: true,
    isDeal: true,
    dealLabel: "Diskon 15%",
  },
  {
    slug: "blouse-katun-kerah-peter-pan-krem",
    title: "Blouse Katun Kerah Rapi Krem",
    excerpt: "Atasan katun lembut berwarna krem hangat untuk tampilan bersih dan effortless.",
    description:
      "Cocok untuk rapat pagi hingga ngopi akhir pekan. Bahan tidak menerawang dan tidak mudah kusut saat dipakai beraktivitas.",
    imageUrl: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 189.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: true,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "kaos-basic-heavyweight-hitam",
    title: "Kaos Basic Heavyweight Hitam",
    excerpt: "Kaos katun tebal 240gsm dengan kerah kokoh yang tidak mudah melar.",
    description:
      "Pondasi lemari harian yang tahan lama. Bisa dipakai sendiri atau dijadikan inner di balik blazer dan kemeja terbuka.",
    imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 119.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "cardigan-rajut-tipis-oatmeal",
    title: "Cardigan Rajut Tipis Warna Oat",
    excerpt: "Outer rajut ringan yang pas untuk ruang ber-AC kantor tanpa terasa gerah.",
    description:
      "Kancing senada dengan rajutan halus yang tidak gatal di kulit. Mudah dilipat dan disimpan di dalam tas kerja.",
    imageUrl: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 199.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: true,
    isDeal: true,
    dealLabel: "Promo Spesial",
  },
  {
    slug: "blazer-oversized-abu-hangat",
    title: "Blazer Oversized Abu Hangat",
    excerpt: "Blazer potongan santai berlapis furing halus untuk langsung menaikkan kerapian outfit.",
    description:
      "Bahu terstruktur ringan tanpa terasa kaku. Padukan dengan kaos polos dan sneakers putih untuk gaya smart casual.",
    imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 389.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: true,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "jaket-denim-klasik-biru-muda",
    title: "Jaket Denim Klasik Biru Muda",
    excerpt: "Outer denim ketebalan sedang dengan warna wash netral untuk gaya kasual.",
    description:
      "Dilengkapi dua saku dada dan saku samping fungsional. Semakin sering dipakai, teksturnya terasa semakin nyaman.",
    imageUrl: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 329.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "sweater-rajut-garis-navy",
    title: "Sweater Rajut Motif Garis Navy",
    excerpt: "Sweater motif garis klasik yang memberi aksen santai ala akhir pekan.",
    description:
      "Nyaman dipakai saat cuaca sejuk atau perjalanan jauh. Potongan regular yang jatuh rapi di pinggul.",
    imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 239.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: true,
    dealLabel: "Hemat 20%",
  },
  {
    slug: "kemeja-flanel-kotak-cokelat",
    title: "Kemeja Flanel Kotak Cokelat Hangat",
    excerpt: "Flanel lembut brushed cotton untuk layering santai atau hangout malam.",
    description:
      "Motif kotak bernuansa earth tone yang gampang dicocokkan dengan celana hitam, khaki, maupun jeans.",
    imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 219.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "celana-bahan-wide-leg-hitam",
    title: "Celana Bahan Wide Leg Hitam",
    excerpt: "Celana high-waist jatuh rapi dengan pinggang belakang karet tersembunyi.",
    description:
      "Memberikan siluet jenjang tanpa terasa sempit saat duduk lama di kantor. Bahan semi-wool ringan dan tidak mudah lecek.",
    imageUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 229.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: true,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "celana-chino-slim-relaxed-khaki",
    title: "Celana Chino Slim Relaxed Khaki",
    excerpt: "Chino katun twill elastis yang rapi untuk ngantor sekaligus nyaman di perjalanan.",
    description:
      "Potongan tidak terlalu ketat di betis dengan jahitan rapi dan kantong dalam yang aman untuk dompet serta ponsel.",
    imageUrl: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 259.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "jeans-straight-cut-medium-blue",
    title: "Jeans Straight Cut Medium Blue",
    excerpt: "Denim non-stretch ringan dengan potongan lurus klasik yang tak lekang waktu.",
    description:
      "Cocok dipadukan dengan kemeja linen, sweater rajut, maupun kaos basic putih untuk tampilan kasual rapi.",
    imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 299.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: true,
    dealLabel: "Diskon 25%",
  },
  {
    slug: "rok-midi-linen-olive",
    title: "Rok Midi Linen Warna Olive",
    excerpt: "Rok potongan A-line berbahan linen adem dengan saku samping tersembunyi.",
    description:
      "Panjang midi yang sopan dan leluasa untuk melangkah. Warna olive netral cocok dipadukan dengan atasan putih atau krem.",
    imageUrl: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 209.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "dress-midi-katun-stripe-biru",
    title: "Dress Midi Katun Stripe Biru",
    excerpt: "Dress lengan pendek dengan tali pinggang lepas-pasang untuk akhir pekan santai.",
    description:
      "Bahannya ringan menyerap keringat untuk cuaca tropis. Bisa dipakai tanpa ikat pinggang untuk gaya lebih rileks.",
    imageUrl: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 279.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: true,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "set-pajama-loungewear-katun-sage",
    title: "Set Loungewear Katun Warna Sage",
    excerpt: "Setelan atasan dan celana panjang lembut untuk rehat nyaman di rumah.",
    description:
      "Warna sage yang menenangkan dengan potongan longgar agar sirkulasi udara tetap nyaman saat tidur atau bersantai.",
    imageUrl: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 215.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "sneakers-kanvas-putih-minimalis",
    title: "Sneakers Kanvas Putih Minimalis",
    excerpt: "Sepatu harian sol karet empuk yang cocok untuk hampir semua kombinasi outfit.",
    description:
      "Insole lembut menjaga kaki tetap nyaman meski dipakai berjalan kaki cukup lama. Mudah dibersihkan dengan lap lembap.",
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 319.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: true,
    isDeal: true,
    dealLabel: "Hemat Rp 40rb",
  },
  {
    slug: "loafers-kulit-sintetis-cokelat-tua",
    title: "Loafers Sol Empuk Cokelat Tua",
    excerpt: "Sepatu kerja klasik dengan bantalan tumit anti-lecet dan sol anti-slip.",
    description:
      "Memberikan kesan rapi tanpa terasa berat di kaki. Cocok dipadukan dengan celana bahan maupun rok midi.",
    imageUrl: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 349.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "tote-bag-kanvas-laptop-hitam",
    title: "Tote Bag Kanvas Anti Air 14 Inci",
    excerpt: "Tas bahu ringan dengan kompartemen laptop berlapis busa tipis.",
    description:
      "Muat botol minum, catatan harian, dan charger tanpa terlihat menggembung. Tali bahu lebar agar tidak mudah pegal.",
    imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 189.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "tas-selempang-kulit-cokelat-karamel",
    title: "Tas Selempang Minimalis Cokelat",
    excerpt: "Shoulder bag ringkas untuk dompet, ponsel, dan kunci saat jalan akhir pekan.",
    description:
      "Tali dapat diatur panjang pendeknya sesuai kebutuhan. Warna cokelat hangat memberi aksen manis pada outfit netral.",
    imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 229.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: true,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "kemeja-oxford-lengan-panjang-biru",
    title: "Kemeja Oxford Biru Langit",
    excerpt: "Kemeja katun bertekstur rapi yang tetap nyaman tanpa perlu disetrika lama.",
    description:
      "Siluet modern yang cocok untuk kerja di kantor maupun acara semi-formal. Kancing kerah menjaga bentuk tetap tegak.",
    imageUrl: "https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 239.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: false,
    dealLabel: null,
  },
  {
    slug: "topi-baseball-katun-navy",
    title: "Topi Baseball Katun Washed Navy",
    excerpt: "Topi polos berbahan katun adem untuk pelindung matahari saat akhir pekan.",
    description:
      "Bagian belakang memakai gesper logam yang dapat disesuaikan dengan nyaman. Cocok untuk melengkapi outfit kasual sporty.",
    imageUrl: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1000&q=80",
    priceLabel: "Rp 89.000",
    destinationUrl: "https://shopee.co.id",
    isFeatured: false,
    isDeal: true,
    dealLabel: "Harga Spesial",
  },
];

async function main() {
  const styleCategory = await prisma.category.findUnique({
    where: { slug: "style" },
    select: { id: true, name: true },
  });

  if (!styleCategory) {
    throw new Error("Kategori 'style' tidak ditemukan di database.");
  }

  const thirtyDaysAhead = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  for (let i = 0; i < OUTFIT_PRODUCTS.length; i++) {
    const item = OUTFIT_PRODUCTS[i];
    await prisma.listing.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        excerpt: item.excerpt,
        description: item.description,
        imageUrl: item.imageUrl,
        type: "PRODUCT",
        status: "PUBLISHED",
        isFeatured: item.isFeatured,
        isDeal: item.isDeal,
        dealLabel: item.dealLabel,
        dealExpiry: item.isDeal ? thirtyDaysAhead : null,
        priceLabel: item.priceLabel,
        destinationUrl: item.destinationUrl,
        destinationType: "AFFILIATE",
        categoryId: styleCategory.id,
      },
      create: {
        slug: item.slug,
        title: item.title,
        excerpt: item.excerpt,
        description: item.description,
        imageUrl: item.imageUrl,
        type: "PRODUCT",
        status: "PUBLISHED",
        isFeatured: item.isFeatured,
        isDeal: item.isDeal,
        dealLabel: item.dealLabel,
        dealExpiry: item.isDeal ? thirtyDaysAhead : null,
        priceLabel: item.priceLabel,
        destinationUrl: item.destinationUrl,
        destinationType: "AFFILIATE",
        categoryId: styleCategory.id,
        publishedAt: new Date(Date.now() - i * 6 * 60 * 60 * 1000),
      },
    });
  }

  const total = await prisma.listing.count({
    where: { categoryId: styleCategory.id },
  });
  console.log(`Berhasil menambahkan 20 produk outfit dummy. Total di kategori Style: ${total}`);
}

main()
  .catch((e) => {
    console.error("Gagal seed outfit:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
