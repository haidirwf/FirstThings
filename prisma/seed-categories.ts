import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIES = [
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
  {
    slug: "career-money",
    name: "Career & Money",
    sidebarLabel: "Career & Money",
    description: "Alat produktivitas, literasi finansial, dan sumber daya karier.",
    accentColor: "#3D4F6B",
    sortOrder: 5,
    isActive: true,
  },
  {
    slug: "places-experiences",
    name: "Places & Experiences",
    sidebarLabel: "Places & Experiences",
    description: "Kafe tenang, workshop akhir pekan, perjalanan singkat, dan aktivitas seru.",
    accentColor: "#8E4B3B",
    sortOrder: 6,
    isActive: true,
  },
  {
    slug: "home-living",
    name: "Home & Living",
    sidebarLabel: "Home & Living",
    description: "Dekorasi hangat, kebutuhan rumah rapi, dan solusi organisasi ruang.",
    accentColor: "#6B5B4B",
    sortOrder: 7,
    isActive: true,
  },
  {
    slug: "learn-grow",
    name: "Learn & Grow",
    sidebarLabel: "Read & Reflect",
    description: "Buku pilihan, kelas singkat, keterampilan baru, dan hobi kreatif.",
    accentColor: "#6E4A5C",
    sortOrder: 8,
    isActive: true,
  },
];

async function main() {
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log("8 kategori Persulungan siap (tanpa data mock).");
}

main()
  .catch((e) => {
    console.error("Gagal inisialisasi kategori:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
