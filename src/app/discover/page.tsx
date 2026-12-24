import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { FilterBar } from "@/components/filter-bar";
import { ListingCard } from "@/components/listing-card";
import { Pagination } from "@/components/pagination";
import { prisma } from "@/lib/prisma";
import {
  getActiveCategories,
  getUserSavedIds,
  searchPublishedListings,
} from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jelajahi Semua",
  description: "Temukan produk, tempat, layanan, pengalaman, dan bacaan terkurasi dari Persulungan.",
};

interface DiscoverPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    type?: string;
    featured?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const pageNum = Math.max(1, Number(sp.page ?? "1") || 1);

  const user = await getUserSession();

  const [categories, savedIds, result] = await Promise.all([
    getActiveCategories(),
    getUserSavedIds(user?.uid),
    searchPublishedListings({
      q,
      category: typeof sp.category === "string" ? sp.category : undefined,
      type: typeof sp.type === "string" ? sp.type : undefined,
      featured: sp.featured === "true",
      sort: typeof sp.sort === "string" ? sp.sort : undefined,
      page: pageNum,
      pageSize: 16,
    }),
  ]);
  const savedSet = new Set(savedIds);
  const listings = result.items;

  if (q.length >= 2 && pageNum === 1) {
    prisma.searchLog
      .create({
        data: { query: q.toLowerCase(), resultsCount: result.total },
      })
      .catch(() => {});
  }

  return (
    <SiteShell categories={categories} user={user}>
      <div className="space-y-8">
        <div className="mx-auto max-w-2xl text-center space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {q
              ? `Pencarian “${q}”`
              : sp.featured === "true"
              ? "Sulung Picks"
              : "Jelajahi Semua"}
          </h1>
          <p className="font-serif italic text-lg text-muted">
            {result.total} item
          </p>
        </div>

        <Suspense fallback={<div className="h-16 rounded-2xl bg-canvas animate-pulse" />}>
          <FilterBar categories={categories} />
        </Suspense>

        {listings.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isSaved={savedSet.has(listing.id)}
                />
              ))}
            </div>
            <Pagination
              basePath="/discover"
              page={result.page}
              totalPages={result.totalPages}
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
      </div>
    </SiteShell>
  );
}
