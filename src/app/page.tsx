import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, HeartHandshake } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { FilterBar } from "@/components/filter-bar";
import { ListingCard } from "@/components/listing-card";
import { Pagination } from "@/components/pagination";
import {
  getActiveCategories,
  getDealsListings,
  getFeaturedListings,
  getLatestListings,
  getPersonalizedListings,
  getPublishedCollections,
  getUserSavedIds,
  searchPublishedListings,
} from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    type?: string;
    featured?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const type = typeof sp.type === "string" ? sp.type : undefined;
  const featuredOnly = sp.featured === "true";
  const sort = typeof sp.sort === "string" ? sp.sort : undefined;
  const pageNum = Math.max(1, Number(sp.page ?? "1") || 1);

  const isFiltering = Boolean(
    q || category || type || featuredOnly || (sort && sort !== "latest")
  );

  const user = await getUserSession();

  const [
    categories,
    savedIds,
    personalized,
    featured,
    deals,
    collections,
    latest,
    filteredResult,
  ] = await Promise.all([
    getActiveCategories(),
    getUserSavedIds(user?.uid),
    !isFiltering && user ? getPersonalizedListings(user.uid, 4) : Promise.resolve([]),
    isFiltering ? Promise.resolve([]) : getFeaturedListings(8),
    isFiltering ? Promise.resolve([]) : getDealsListings(4),
    isFiltering ? Promise.resolve([]) : getPublishedCollections(2),
    isFiltering ? Promise.resolve([]) : getLatestListings(24),
    isFiltering
      ? searchPublishedListings({
          q,
          category,
          type,
          featured: featuredOnly,
          sort,
          page: pageNum,
          pageSize: 16,
        })
      : Promise.resolve({ items: [], total: 0, page: 1, pageSize: 16, totalPages: 1 }),
  ]);

  const filtered = filteredResult.items;

  const savedSet = new Set(savedIds);
  const shownIds = new Set([
    ...featured.map((item) => item.id),
    ...deals.map((item) => item.id),
  ]);
  const latestUnique = latest
    .filter((item) => !shownIds.has(item.id))
    .slice(0, 8);

  if (isFiltering && q.length >= 2) {
    prisma.searchLog
      .create({
        data: { query: q.toLowerCase(), resultsCount: filtered.length },
      })
      .catch(() => {});
  }

  return (
    <SiteShell categories={categories} user={user}>
      <div className="space-y-12 sm:space-y-14">
        {/* Hero Merah Besar Persulungan */}
        <section className="relative overflow-hidden rounded-3xl bg-brand px-6 py-12 text-center text-white shadow-sm sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-black/10 blur-3xl" />

          <div className="relative mx-auto max-w-2xl space-y-4">
            <p className="text-xs font-semibold text-white/80 sm:text-sm">
              For the firstborn in you, by Persulungan
            </p>
            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl">
              Hidupmu. Awalmu.{" "}
              <span className="font-serif italic font-normal text-white/95">
                Pilihanmu.
              </span>
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
              Anak sulung sering sibuk memenuhi ekspektasi dan membereskan banyak hal.
              FIRST THINGS. hadir sebagai satu ruang tenang untuk menemukan produk, tempat,
              layanan, dan bacaan yang benar-benar kamu nikmati sendiri.
            </p>

            <div className="pt-2">
              <Link
                href="/discover"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-brand shadow-xs hover:bg-brand-soft transition-colors"
              >
                Jelajahi Kurasi
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Bar Pencarian & Filter */}
        <Suspense fallback={<div className="h-16 rounded-2xl bg-canvas animate-pulse" />}>
          <FilterBar categories={categories} />
        </Suspense>

        {isFiltering ? (
          <section className="space-y-8">
            <div className="mx-auto max-w-2xl text-center space-y-1.5">
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {q ? `Hasil untuk “${q}”` : "Hasil Filter"}
              </h2>
              <p className="font-serif italic text-lg text-muted">
                {filteredResult.total} item
              </p>
            </div>

            {filtered.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
                  {filtered.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isSaved={savedSet.has(listing.id)}
                    />
                  ))}
                </div>
                <Pagination
                  basePath="/"
                  page={filteredResult.page}
                  totalPages={filteredResult.totalPages}
                  searchParams={sp}
                />
              </>
            ) : (
              <div className="rounded-3xl border border-line bg-canvas p-14 text-center space-y-2">
                <p className="text-base font-bold text-ink">
                  Belum ada temuan yang cocok
                </p>
                <p className="text-sm text-muted">
                  Coba ganti kata kunci atau klik Reset.
                </p>
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Rekomendasi Personal (Phase 3) jika user sudah login & menyimpan item */}
            {personalized.length > 0 && (
              <section className="space-y-8">
                <div className="mx-auto max-w-2xl text-center space-y-1.5">
                  <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    Untuk Kamu
                  </h2>
                  <p className="font-serif italic text-lg text-muted">
                    Berdasarkan kategori yang kamu simpan
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
                  {personalized.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isSaved={savedSet.has(listing.id)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Sulung Picks */}
            <section className="space-y-8">
              <div className="mx-auto max-w-2xl text-center space-y-1.5">
                <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  Sulung Picks
                </h2>
                <p className="font-serif italic text-lg text-muted">
                  Pilihan editor Persulungan
                </p>
              </div>

              {featured.length > 0 ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
                  {featured.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isSaved={savedSet.has(listing.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-line bg-canvas p-10 text-center text-sm text-muted">
                  Belum ada kurasi Sulung Picks.
                </div>
              )}

              <div className="flex justify-center pt-1">
                <Link
                  href="/discover?featured=true"
                  className="inline-flex items-center gap-2 rounded-xl border border-brand px-6 py-2.5 text-sm font-bold text-brand hover:bg-brand hover:text-white transition-colors"
                >
                  Lihat Semua Picks
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>

            {/* Koleksi Kurasi (Phase 2) */}
            {collections.length > 0 && (
              <section className="space-y-8">
                <div className="mx-auto max-w-2xl text-center space-y-1.5">
                  <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    Koleksi Kurasi
                  </h2>
                  <p className="font-serif italic text-lg text-muted">
                    Panduan tematik pilihan editor
                  </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {collections.map((col) => (
                    <Link
                      key={col.id}
                      href={`/curated/${col.slug}`}
                      className="group overflow-hidden rounded-3xl border border-line bg-surface transition-all hover:-translate-y-0.5 hover:border-brand-border hover:shadow-md"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-canvas">
                        {col.coverImage && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={col.coverImage}
                            alt={col.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                      </div>
                      <div className="p-5 sm:p-6 space-y-1.5">
                        <p className="text-xs font-semibold text-brand">
                          {col._count.listings} item
                        </p>
                        <h3 className="text-lg font-extrabold text-ink group-hover:text-brand-dark transition-colors">
                          {col.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-muted line-clamp-2">
                          {col.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="flex justify-center">
                  <Link
                    href="/curated"
                    className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-6 py-2.5 text-sm font-bold text-ink hover:border-brand hover:text-brand transition-colors"
                  >
                    Semua Koleksi
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </section>
            )}

            {/* Promo Pilihan (Phase 2) */}
            {deals.length > 0 && (
              <section className="space-y-8">
                <div className="mx-auto max-w-2xl text-center space-y-1.5">
                  <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    Promo Pilihan
                  </h2>
                  <p className="font-serif italic text-lg text-muted">
                    Penawaran spesial minggu ini
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
                  {deals.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isSaved={savedSet.has(listing.id)}
                    />
                  ))}
                </div>

                <div className="flex justify-center">
                  <Link
                    href="/deals"
                    className="inline-flex items-center gap-2 rounded-xl border border-brand px-6 py-2.5 text-sm font-bold text-brand hover:bg-brand hover:text-white transition-colors"
                  >
                    Lihat Semua Promo
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </section>
            )}

            {/* Temuan Terbaru */}
            {latestUnique.length > 0 && (
              <section className="space-y-8">
                <div className="mx-auto max-w-2xl text-center space-y-1.5">
                  <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    Temuan Terbaru
                  </h2>
                  <p className="font-serif italic text-lg text-muted">
                    Baru ditambahkan
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
                  {latestUnique.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isSaved={savedSet.has(listing.id)}
                    />
                  ))}
                </div>

                <div className="flex justify-center pt-1">
                  <Link
                    href="/discover"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-7 py-3 text-sm font-bold text-white hover:bg-brand-dark transition-colors"
                  >
                    Jelajahi Semua Temuan
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </section>
            )}

            {/* Semua 8 Kategori */}
            <section className="border-y border-line py-12">
              <div className="mx-auto max-w-xl text-center space-y-1 mb-8">
                <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                  Kategori
                </h2>
                <p className="font-serif italic text-base text-muted sm:text-lg">
                  Mulai dari yang paling kamu butuhkan hari ini
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="group flex flex-col items-center justify-between rounded-2xl border border-line bg-surface px-4 py-5 sm:px-6 sm:py-6 text-center transition-all hover:-translate-y-0.5 hover:border-brand-border hover:bg-brand-soft/40 hover:shadow-sm"
                  >
                    <span className="text-xs font-semibold text-brand">
                      {cat._count.listings} item
                    </span>
                    <h3 className="mt-1.5 text-base sm:text-lg font-bold text-ink group-hover:text-brand-dark transition-colors">
                      {cat.sidebarLabel}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                      {cat.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* Seksi Kolaborasi & Usulan Rekomendasi (tepat di atas footer) */}
            <section className="rounded-3xl border border-line bg-canvas/70 p-6 sm:p-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-brand">
                  <HeartHandshake className="h-4 w-4" />
                  Kolaborasi &amp; Partner
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink">
                  Punya brand lokal, tempat nyaman, atau rekomendasi menarik?
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  Kami selalu terbuka untuk berkolaborasi dengan brand, kreator, dan penyedia layanan
                  yang punya nilai serupa. Kirimkan perkenalan produk atau ide kurasi kepada tim Persulungan.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/rekomendasi"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark transition-colors"
                >
                  Usulkan Rekomendasi
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="mailto:halo@persulungan.id?subject=Kolaborasi%20FIRST%20THINGS"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-surface px-5 text-sm font-semibold text-ink hover:border-brand hover:text-brand transition-colors"
                >
                  Hubungi Tim
                </a>
              </div>
            </section>
          </>
        )}
      </div>
    </SiteShell>
  );
}
